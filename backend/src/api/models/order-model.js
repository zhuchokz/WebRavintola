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

/**
 * Pick the highest applicable discount percent for a cart subtotal.
 * Base 10% when subtotal >= 30 €; Wednesday 15%; holiday 20–25%.
 * @param {number} subtotal
 * @param {Date} [now=new Date()]
 * @returns {number} Discount percent (0–25)
 */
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
 * Fetch a single order with its `order_items` lines.
 * @param {number} orderId
 * @returns {Promise<object|null>} Order plus `items` array, or null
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
 * Fetch all orders newest-first, each with line items.
 * @returns {Promise<object[]>}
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
 * Fetch order history for a logged-in user.
 * @param {number} userId
 * @returns {Promise<object[]>}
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
 * Create an order in a MariaDB transaction:
 * looks up real prices, applies discounts, adds guest delivery fee, inserts rows.
 * @param {object} payload
 * @param {number|null} [payload.user_id=null] Linked user when logged in
 * @param {string} payload.customer_name
 * @param {string} payload.phone
 * @param {string} payload.address
 * @param {string} payload.city
 * @param {string|null} [payload.comment=null]
 * @param {Array<Object>} payload.items Each item has a quantity and either `menu_item_id` or `id`
 * @returns {Promise<object>} Created order with pricing breakdown fields
 * @throws {Error} Rolls back on failure; may set `error.status` (e.g. 400 unavailable item)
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

    const discountPercent = getAppliedDiscountPercent(subtotal);
    const discount =
      discountPercent > 0
        ? Number(((subtotal * discountPercent) / 100).toFixed(2))
        : 0;

    const deliveryFee = user_id ? 0 : 3.5;

    const total = Number((subtotal - discount + deliveryFee).toFixed(2));

    const [orderResult] = await connection.query(
      `INSERT INTO orders (user_id, customer_name, phone, address, city, comment, status, total)
       VALUES (?, ?, ?, ?, ?, ?, 'new', ?)`,
      [user_id, customer_name, phone, address, city, comment || null, total]
    );
    const orderId = orderResult.insertId;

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
 * Update order status (`new` → `preparing` → `ready` → `picked_up` / `cancelled`).
 * @param {number} orderId
 * @param {string} status
 * @returns {Promise<object|null>} Updated order, or null if missing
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
