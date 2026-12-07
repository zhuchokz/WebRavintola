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

// Defined with '/categories' checkpoint
menuRouter.get('/categories', getCategories);

// Menu router: default checkpoint with 'GET all menu', 'POST a new menu item' endpoints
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

// Menu router: 'by id' checkpoint with 'GET an item by id', 'PUT into an item', 'DELETE a menu item' endpoints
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
