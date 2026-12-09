import express from 'express';
import {body, param} from 'express-validator';
import {
  getMenu,
  getCategories,
  getSingleMenuItem,
  postMenuItem,
  putMenuItem,
  removeMenuItem,
} from '../controllers/menu-controller.js';
import {
  authenticateToken,
  isMod,
} from '../../middlewares/authentication.js';
import {
  blobUpload,
  optimizeBlobImage,
  uploadImageToBlob,
} from '../../middlewares/upload.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

const menuRouter = express.Router();

/**
 * @api {get} /api/menu/categories List menu categories
 * @apiName GetMenuCategories
 * @apiGroup Menu
 * @apiSuccess {String[]} categories Distinct category names from the database
 * @apiSuccessExample {json} Success:
 *     HTTP/1.1 200 OK
 *     ["nigiri", "maki", "rolls", "sets", "drinks"]
 */
menuRouter.get('/categories', getCategories);

/**
 * @api {get} /api/menu List menu items
 * @apiName GetMenu
 * @apiGroup Menu
 * @apiQuery {String="nigiri","maki","rolls","sets","drinks"} [category] Filter by category
 * @apiQuery {String="true","false","1","0"} [lactose_free] Diet filter
 * @apiQuery {String="true","false","1","0"} [gluten_free] Diet filter
 * @apiQuery {String="true","false","1","0"} [vegan] Diet filter
 * @apiQuery {String="true","false","1","0"} [spicy] Diet filter
 * @apiQuery {String} [sort] Sort key (e.g. price, name — see menu model)
 * @apiQuery {String="true"} [all] Include unavailable items (admin panel)
 * @apiSuccess {Object[]} items Menu rows from MariaDB
 * @apiSuccessExample {json} Success:
 *     HTTP/1.1 200 OK
 *     [
 *       {
 *         "id": 1,
 *         "name": "Salmon Nigiri",
 *         "name_fi": "Lohi nigiri",
 *         "category": "nigiri",
 *         "price": 3.5,
 *         "available": 1
 *       }
 *     ]
 */
/**
 * @api {post} /api/menu Create menu item
 * @apiName PostMenu
 * @apiGroup Menu
 * @apiUse BearerAuth
 * @apiPermission moderator
 * @apiHeader {String} Content-Type multipart/form-data
 * @apiBody {String} name English name (required)
 * @apiBody {String} [name_fi] Finnish name
 * @apiBody {String} [description] English description
 * @apiBody {String} [description_fi] Finnish description
 * @apiBody {String="nigiri","maki","rolls","sets","drinks"} category
 * @apiBody {Number} price Price >= 0
 * @apiBody {File} [image] Optional image file (uploaded to Vercel Blob)
 * @apiSuccess (201) {String} message Confirmation
 * @apiSuccess (201) {Object} item Created menu row
 * @apiSuccessExample {json} Success:
 *     HTTP/1.1 201 Created
 *     {
 *       "message": "Menu item added",
 *       "item": { "id": 33, "name": "New Roll", "price": 12.5 }
 *     }
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 */
menuRouter
  .route('/')
  .get(getMenu)
  .post(
    authenticateToken,
    isMod,
    blobUpload.single('image'),
    body('name')
      .trim()
      .notEmpty()
      .withMessage('English name is required')
      .escape(),
    body('name_fi').optional().trim().escape(),
    body('description').optional().trim().escape(),
    body('description_fi').optional().trim().escape(),
    body('category')
      .trim()
      .isIn(['nigiri', 'maki', 'rolls', 'sets', 'drinks'])
      .withMessage('Category must be nigiri, maki, rolls, sets, or drinks'),
    body('price').isFloat({min: 0}).withMessage('Price must be 0 or greater'),
    validationErrors,
    optimizeBlobImage,
    uploadImageToBlob,
    postMenuItem
  );

/**
 * @api {get} /api/menu/:id Get menu item by id
 * @apiName GetMenuItem
 * @apiGroup Menu
 * @apiParam {Number} id Positive menu item id
 * @apiSuccess {Object} item Single menu row
 * @apiUse ValidationError
 * @apiUse NotFoundError
 */
/**
 * @api {put} /api/menu/:id Update menu item
 * @apiName PutMenuItem
 * @apiGroup Menu
 * @apiUse BearerAuth
 * @apiPermission moderator
 * @apiHeader {String} Content-Type multipart/form-data
 * @apiParam {Number} id Positive menu item id
 * @apiBody {String} [name] English name
 * @apiBody {String="nigiri","maki","rolls","sets","drinks"} [category]
 * @apiBody {Number} [price] Price >= 0
 * @apiBody {File} [image] Optional replacement image (Vercel Blob)
 * @apiSuccess {String} message Confirmation
 * @apiSuccess {Object} item Updated menu row
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiUse NotFoundError
 */
/**
 * @api {delete} /api/menu/:id Delete menu item
 * @apiName DeleteMenuItem
 * @apiGroup Menu
 * @apiUse BearerAuth
 * @apiPermission moderator
 * @apiParam {Number} id Positive menu item id
 * @apiSuccess {String} message Confirmation
 * @apiSuccessExample {json} Success:
 *     HTTP/1.1 200 OK
 *     {
 *       "message": "Menu item deleted"
 *     }
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiUse NotFoundError
 */
menuRouter
  .route('/:id')
  .get(
    param('id')
      .isInt({min: 1})
      .withMessage('Menu item ID must be a positive integer'),
    validationErrors,
    getSingleMenuItem
  )
  .put(
    authenticateToken,
    isMod,
    blobUpload.single('image'),
    param('id')
      .isInt({min: 1})
      .withMessage('Menu item ID must be a positive integer'),
    body('name').optional().trim().notEmpty().escape(),
    body('category')
      .optional()
      .isIn(['nigiri', 'maki', 'rolls', 'sets', 'drinks']),
    body('price').optional().isFloat({min: 0}),
    validationErrors,
    optimizeBlobImage,
    uploadImageToBlob,
    putMenuItem
  )
  .delete(
    authenticateToken,
    isMod,
    param('id')
      .isInt({min: 1})
      .withMessage('Menu item ID must be a positive integer'),
    validationErrors,
    removeMenuItem
  );

export default menuRouter;
