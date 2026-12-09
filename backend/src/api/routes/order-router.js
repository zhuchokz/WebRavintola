import express from 'express';
import {body, param} from 'express-validator';
import {
  postOrder,
  getOrders,
  getMyOrders,
  getSingleOrder,
  patchOrderStatus,
} from '../controllers/order-controller.js';
import {
  authenticateToken,
  optionalAuth,
  isMod,
} from '../../middlewares/authentication.js';
import {validationErrors} from '../../middlewares/error-handlers.js';
import {ALLOWED_CITIES} from '../../utils/delivery-service.js';

const orderRouter = express.Router();

// Must be defined before '/:id' so 'my' is not treated as an order ID
orderRouter.get('/my', authenticateToken, getMyOrders);

// Order router: default checkpoint with 'GET all orders', 'POST a new order' endpoints
orderRouter
  .route('/')
  .get(authenticateToken, isMod, getOrders)
  .post(
    optionalAuth,
    body('customer_name')
      .trim()
      .isLength({min: 2, max: 100})
      .withMessage('Customer name is required (2–100 chars)')
      .escape(),
    body('phone')
      .trim()
      .isLength({min: 5, max: 30})
      .withMessage('Phone number is required')
      .escape(),
    body('address')
      .trim()
      .isLength({min: 5, max: 255})
      .withMessage('Delivery address is required')
      .escape(),
    body('city')
      .isString()
      .trim()
      .isIn([...ALLOWED_CITIES])
      .withMessage('Delivery city is not supported'),
    body('comment').optional().trim().escape(),
    body('items')
      .isArray({min: 1})
      .withMessage('Order must contain at least one item'),
    body('items.*.quantity')
      .isInt({min: 1})
      .withMessage('Each item must have a quantity of at least 1'),
    validationErrors,
    postOrder
  );

// Order router: 'by id' checkpoint with 'GET order by id' endpoint
orderRouter
  .route('/:id')
  .get(
    authenticateToken,
    isMod,
    param('id')
      .isInt({min: 1})
      .withMessage('Order ID must be a positive integer'),
    validationErrors,
    getSingleOrder
  );

// Order router: 'PATCH an order with a new status' with 'id/status' endpoint
orderRouter.patch(
  '/:id/status',
  authenticateToken,
  isMod,
  param('id')
    .isInt({min: 1})
    .withMessage('Order ID must be a positive integer'),
  body('status')
    .isIn(['new', 'preparing', 'ready', 'picked_up', 'cancelled'])
    .withMessage(
      'Status must be new, preparing, ready, picked_up, or cancelled'
    ),
  validationErrors,
  patchOrderStatus
);

export default orderRouter;
