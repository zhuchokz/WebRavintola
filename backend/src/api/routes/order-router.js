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

/**
 * @api {get} /api/orders/my List my orders
 * @apiName GetMyOrders
 * @apiGroup Orders
 * @apiUse BearerAuth
 * @apiSuccess {Object[]} orders Orders belonging to the authenticated user
 * @apiUse UnauthorizedError
 */
orderRouter.get('/my', authenticateToken, getMyOrders);

/**
 * @api {get} /api/orders List all orders
 * @apiName GetOrders
 * @apiGroup Orders
 * @apiUse BearerAuth
 * @apiPermission moderator
 * @apiSuccess {Object[]} orders All customer orders with line items
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 */
/**
 * @api {post} /api/orders Place an order
 * @apiName PostOrder
 * @apiGroup Orders
 * @apiDescription Guest or logged-in. Send `Authorization` optionally; when present,
 * the order is linked to the user. Prices are taken from the database in a transaction.
 * Delivery cities: Helsinki, Vantaa, Espoo, Kauniainen.
 * @apiHeader {String} [Authorization] Optional Bearer JWT (`Bearer {token}`)
 * @apiBody {String{2..100}} customer_name Customer name
 * @apiBody {String{5..30}} phone Phone number
 * @apiBody {String{5..255}} address Delivery address
 * @apiBody {String="Helsinki","Vantaa","Espoo","Kauniainen"} city Delivery city
 * @apiBody {String} [comment] Optional note for the kitchen
 * @apiBody {Object[]} items At least one line item
 * @apiBody {Number} items.menu_item_id Menu item id
 * @apiBody {Number{1..}} items.quantity Quantity
 * @apiSuccess (201) {String} message Confirmation
 * @apiSuccess (201) {Object} order Created order with priced line items
 * @apiSuccessExample {json} Success:
 *     HTTP/1.1 201 Created
 *     {
 *       "message": "Order placed successfully",
 *       "order": { "id": 10, "status": "new", "total": 24.5 }
 *     }
 * @apiUse ValidationError
 */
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

/**
 * @api {get} /api/orders/:id Get order by id
 * @apiName GetOrder
 * @apiGroup Orders
 * @apiUse BearerAuth
 * @apiPermission moderator
 * @apiParam {Number} id Positive order id
 * @apiSuccess {Object} order Order with line items
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiUse NotFoundError
 */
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

/**
 * @api {patch} /api/orders/:id/status Update order status
 * @apiName PatchOrderStatus
 * @apiGroup Orders
 * @apiUse BearerAuth
 * @apiPermission moderator
 * @apiParam {Number} id Positive order id
 * @apiBody {String="new","preparing","ready","picked_up","cancelled"} status New status
 * @apiSuccess {String} message Confirmation
 * @apiSuccess {Object} order Updated order
 * @apiSuccessExample {json} Success:
 *     HTTP/1.1 200 OK
 *     {
 *       "message": "Order status updated",
 *       "order": { "id": 10, "status": "preparing" }
 *     }
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiUse NotFoundError
 */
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
