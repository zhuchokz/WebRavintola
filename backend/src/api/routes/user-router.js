import express from 'express';
import {body, param} from 'express-validator';
import {
  deleteUser,
  getAllUsers,
  getUserById,
  postUser,
  putUser,
} from '../controllers/user-controller.js';
import {
  authenticateToken,
  isAdmin,
  authorizeSelfOrAdmin,
  authorizeUserUpdate,
} from '../../middlewares/authentication.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

const userRouter = express.Router();

// User router: default checkpoint with 'GET all users', 'POST a new user' endpoints
userRouter
  .route('/')
  .get(authenticateToken, isAdmin, getAllUsers)
  .post(
    authenticateToken,
    isAdmin,
    body('name').isString().trim().notEmpty().isLength({max: 100}),
    body('email').isString().trim().isEmail(),
    body('password').isString().isLength({min: 8}),
    body('phone')
      .optional({nullable: true})
      .isString()
      .trim()
      .isLength({max: 30}),
    body('role').optional().isIn(['customer', 'moderator', 'admin']),
    validationErrors,
    postUser
  );

// User router: 'by id' checkpoint with 'GET by id', 'PUT into user by id', 'DELETE a user by id endpoints'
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
