import promisePool from '../../utils/db-connection.js';

const HOLIDAY_DISCOUNTS = {
  '02-14': 20, // Valentine's Day
  '05-01': 20, // Vappu
  '10-31': 25, // Halloween
  '12-06': 20, // Finland Independence Day
  '12-24': 25, // Christmas Eve
  '12-25': 25, // Christmas Day
  '12-31': 20, // New Year's Eve
};

const getAppliedDiscountPercent = (subtotal, now = new Date()) => {
  const basePercent = subtotal >= 30 ? 10 : 0;

  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const holidayKey = `${month}-${day}`;

  const holidayPercent = HOLIDAY_DISCOUNTS[holidayKey] || 0;
  const wednesdayPercent = now.getDay() === 3 ? 15 : 0;
  const dealPercent = holidayPercent || wednesdayPercent;

  return Math.max(basePercent, dealPercent);
};

/**
 * Fetch a single order along with all its ordered line items (order_items).
 */
const getOrderById = async (orderId) => {
  const [orders] = await promisePool.query(
    `SELECT id, user_id, customer_name, phone, address, city, comment, status, total, created_at
     FROM orders WHERE id = ?`,
    [orderId]
  );
  if (orders.length === 0) return null;

  const [items] = await promisePool.query(
    `SELECT id, menu_item_id, name_snapshot, price, quantity
     FROM order_items WHERE order_id = ?`,
    [orderId]
  );

  return {...orders[0], items};
};

/**
 * Fetch all orders newest-first for moderators and admins.
 */
const getAllOrders = async () => {
  const [rows] = await promisePool.query(
    `SELECT id, user_id, customer_name, phone, address, city, comment, status, total, created_at
     FROM orders
     ORDER BY created_at DESC, id DESC`
  );

  if (rows.length === 0) return rows;

  const orderIds = rows.map((order) => order.id);
  const [items] = await promisePool.query(
    `SELECT id, order_id, menu_item_id, name_snapshot, price, quantity
     FROM order_items
     WHERE order_id IN (?)
     ORDER BY order_id, id`,
    [orderIds]
  );
  const itemsByOrder = new Map();
  for (const item of items) {
    const orderItems = itemsByOrder.get(item.order_id) || [];
    orderItems.push(item);
    itemsByOrder.set(item.order_id, orderItems);
  }

  for (const order of rows) {
    order.items = itemsByOrder.get(order.id) || [];
  }

  return rows;
};

/**
 * Customer: Fetch order history for a logged-in user (used by Profile.jsx).
 */
const getOrdersByUserId = async (userId) => {
  const [orders] = await promisePool.query(
    `SELECT id, customer_name, phone, address, city, comment, status, total, created_at
     FROM orders
     WHERE user_id = ?
     ORDER BY created_at DESC, id DESC`,
    [userId]
  );

  for (const order of orders) {
    const [items] = await promisePool.query(
      'SELECT id, menu_item_id, name_snapshot, price, quantity FROM order_items WHERE order_id = ?',
      [order.id]
    );
    order.items = items;
  }

  return orders;
};

/**
 * Create a new order inside a MariaDB transaction:
 * 1. Looks up real dish prices from menu_items (prevents client-side price tampering).
 * 2. Applies the highest applicable discount: 10% (>= 30 €), 15% (Wednesday), or 20-25% (Holidays).
 * 3. Adds 3.50 € delivery fee for guests (free for logged-in users).
 * 4. Inserts into both `orders` and `order_items` atomically (rolls back if any item fails).
 */
const createOrder = async ({
  user_id = null,
  customer_name,
  phone,
  address,
  city,
  comment = null,
  items,
}) => {
  const connection = await promisePool.getConnection();
  try {
    await connection.beginTransaction();

    let subtotal = 0;
    const validatedLines = [];

    for (const line of items) {
      // Support both { id, quantity } and { menu_item_id, quantity } from Cart.jsx
      const menuItemId = Number(line.menu_item_id ?? line.id);
      const quantity = Number(line.quantity);
      const [rows] = await connection.query(
        'SELECT id, name, price, is_available FROM menu_items WHERE id = ?',
        [menuItemId]
      );
      const dbItem = rows[0];

      if (!dbItem || dbItem.is_available !== 1) {
        const err = new Error(
          `Menu item #${menuItemId} is unavailable or does not exist`
        );
        err.status = 400;
        throw err;
      }

      subtotal += Number(dbItem.price) * quantity;
      validatedLines.push({
        menu_item_id: dbItem.id,
        name_snapshot: dbItem.name,
        price: Number(dbItem.price),
        quantity,
      });
    }

    // Apply the best available discount (10% >= 30€, 15% on Wednesdays, 20-25% on holidays)
    const discountPercent = getAppliedDiscountPercent(subtotal);
    const discount =
      discountPercent > 0
        ? Number(((subtotal * discountPercent) / 100).toFixed(2))
        : 0;

    // Free delivery for any logged-in account (user_id !== null), 3.50 € for guests
    const deliveryFee = user_id ? 0 : 3.5;

    const total = Number((subtotal - discount + deliveryFee).toFixed(2));

    const [orderResult] = await connection.query(
      `INSERT INTO orders (user_id, customer_name, phone, address, city, comment, status, total)
       VALUES (?, ?, ?, ?, ?, ?, 'new', ?)`,
      [user_id, customer_name, phone, address, city, comment || null, total]
    );
    const orderId = orderResult.insertId;

    // Save snapshot of each dish's name and price at order time
    for (const line of validatedLines) {
      await connection.query(
        `INSERT INTO order_items (order_id, menu_item_id, name_snapshot, price, quantity)
         VALUES (?, ?, ?, ?, ?)`,
        [
          orderId,
          line.menu_item_id,
          line.name_snapshot,
          line.price,
          line.quantity,
        ]
      );
    }

    await connection.commit();
    const created = await getOrderById(orderId);
    return {
      ...created,
      subtotal: Number(subtotal.toFixed(2)),
      discount,
      discount_percent: discountPercent,
      delivery_fee: deliveryFee,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

/**
 * Update order status ('new' -> 'preparing' -> 'ready' -> 'picked_up' / 'cancelled').
 */
const updateOrderStatus = async (orderId, status) => {
  const [result] = await promisePool.query(
    'UPDATE orders SET status = ? WHERE id = ?',
    [status, orderId]
  );
  if (result.affectedRows === 0) return null;
  return getOrderById(orderId);
};

export {
  getOrderById,
  getAllOrders,
  getOrdersByUserId,
  createOrder,
  updateOrderStatus,
};
