// YET TO UPDATE USER ROUTER

import express from 'express';
import {body, param} from 'express-validator';
import {
  deleteUser,
  getAllUsers,
  getUserById,
  postUser,
  putUser,
} from '../controllers/user-controller.js';
import {authenticateToken, isAdmin} from '../../middlewares/authentication.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

const userRouter = express.Router();
// userRouter.get('/users', getCategories);

const forceCustomerRole = (req, res, next) => {
  req.body = {...(req.body || {}), role: 'customer'};
  next();
};

const authorizeSelfOrAdmin = (req, res, next) => {
  const user = res.locals.user;
  if (user.role === 'admin' || String(user.id) === req.params.id) {
    return next();
  }

  const error = new Error('You can only access your own user profile');
  error.status = 403;
  next(error);
};

const authorizeUserUpdate = (req, res, next) => {
  const user = res.locals.user;
  if (user.role === 'admin') return next();

  if (String(user.id) !== req.params.id) {
    const error = new Error('You can only update your own user profile');
    error.status = 403;
    return next(error);
  }

  const customerFields = new Set(['name', 'email', 'password']);
  if (Object.keys(req.body || {}).some((field) => !customerFields.has(field))) {
    const error = new Error(
      'Customers can only update their name, email, and password'
    );
    error.status = 403;
    return next(error);
  }

  next();
};

userRouter
  .route('/')
  .get(authenticateToken, isAdmin, getAllUsers)
  .post(
    body('name').isString().trim().notEmpty().isLength({max: 100}),
    body('email').isString().trim().isEmail(),
    body('password').isString().isLength({min: 8}),
    body('phone')
      .optional({nullable: true})
      .isString()
      .trim()
      .isLength({max: 30}),
    validationErrors,
    postUser
  );

userRouter
  .route('/:id')
  .get(
    authenticateToken,
    param('id').isInt({min: 1}),
    validationErrors,
    authorizeSelfOrAdmin,
    getUserById
  )
  .put(
    authenticateToken,
    param('id').isInt({min: 1}),
    validationErrors,
    authorizeUserUpdate,
    body('name').optional().isString().trim().notEmpty().isLength({max: 100}),
    body('email').optional().isString().trim().isEmail(),
    body('password').optional().isString().isLength({min: 8}),
    body('phone')
      .optional({nullable: true})
      .isString()
      .trim()
      .isLength({max: 30}),
    body('role').optional().isIn(['customer', 'moderator', 'admin']),
    validationErrors,
    putUser
  )
  .delete(
    authenticateToken,
    isAdmin,
    param('id').isInt({min: 1}),
    validationErrors,
    deleteUser
  );

export default userRouter;
