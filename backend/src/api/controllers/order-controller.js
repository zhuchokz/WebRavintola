import {
  getOrderById,
  getAllOrders,
  getOrdersByUserId,
  createOrder,
  updateOrderStatus,
} from '../models/order-model.js';

// POST /api/orders — Submit checkout from Cart.jsx (works for both guests and logged-in users)
const postOrder = async (req, res, next) => {
  try {
    // optionalAuth attaches res.locals.user if a valid JWT was provided; otherwise null (guest order)
    const userId = res.locals.user?.id ?? null;
    const {customer_name, phone, address, city, comment, items} = req.body;

    const created = await createOrder({
      user_id: userId,
      customer_name,
      phone,
      address,
      city,
      comment,
      items,
    });

    res.status(201).json({
      message: 'Order placed successfully',
      order: created,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders — Moderator or admin: List all customer orders
const getOrders = async (req, res, next) => {
  try {
    const orders = await getAllOrders();
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/my — Logged-in user: View own past orders
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await getOrdersByUserId(res.locals.user.id);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id — View a single order confirmation and its items
const getSingleOrder = async (req, res, next) => {
  try {
    const order = await getOrderById(Number(req.params.id));
    if (!order) {
      const error = new Error('Order not found');
      error.status = 404;
      return next(error);
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/orders/:id/status — Moderator or admin: Update order status
const patchOrderStatus = async (req, res, next) => {
  try {
    const updated = await updateOrderStatus(
      Number(req.params.id),
      req.body.status
    );
    if (!updated) {
      const error = new Error('Order not found');
      error.status = 404;
      return next(error);
    }
    res.json({
      message: 'Order status updated',
      order: updated,
    });
  } catch (error) {
    next(error);
  }
};

export {postOrder, getOrders, getMyOrders, getSingleOrder, patchOrderStatus};
