import {
  getOrderById,
  getAllOrders,
  getOrdersByUserId,
  createOrder,
  updateOrderStatus,
} from '../models/order-model.js';

/**
 * Place an order (guest or logged-in). Prices come from the DB via `createOrder`.
 * When `optionalAuth` ran, `res.locals.user` may hold the JWT payload.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const postOrder = async (req, res, next) => {
  try {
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

/**
 * List all orders (moderator/admin).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const getOrders = async (req, res, next) => {
  try {
    const orders = await getAllOrders();
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

/**
 * List orders for the authenticated user (`res.locals.user.id`).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await getOrdersByUserId(res.locals.user.id);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

/**
 * Get one order by id with line items.
 * @param {import('express').Request} req Params: `id`
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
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

/**
 * Update order status (moderator/admin).
 * @param {import('express').Request} req Params: `id`; body: `status`
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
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
