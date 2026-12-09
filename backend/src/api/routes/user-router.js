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

/**
 * @api {get} /api/users List users
 * @apiName GetUsers
 * @apiGroup Users
 * @apiUse BearerAuth
 * @apiPermission admin
 * @apiSuccess {Object[]} users All users (no password hashes)
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 */
/**
 * @api {post} /api/users Create user
 * @apiName PostUser
 * @apiGroup Users
 * @apiUse BearerAuth
 * @apiPermission admin
 * @apiBody {String{1..100}} name Display name
 * @apiBody {String} email Valid email
 * @apiBody {String{8..}} password Plain password (min 8 chars)
 * @apiBody {String{..30}} [phone] Optional phone
 * @apiBody {String="customer","moderator","admin"} [role=customer] Role
 * @apiSuccess (201) {Object} user Created user
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiError (409) {Object} Conflict Email already registered
 */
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

/**
 * @api {get} /api/users/:id Get user by id
 * @apiName GetUser
 * @apiGroup Users
 * @apiUse BearerAuth
 * @apiPermission selfOrAdmin
 * @apiParam {Number} id Positive user id
 * @apiSuccess {Object} user User profile (no password hash)
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiUse NotFoundError
 */
/**
 * @api {put} /api/users/:id Update user
 * @apiName PutUser
 * @apiGroup Users
 * @apiUse BearerAuth
 * @apiPermission selfOrAdmin
 * @apiDescription Self can update name, email, password, and phone.
 * Only an admin can change `role`.
 * @apiParam {Number} id Positive user id
 * @apiBody {String{1..100}} [name] Display name
 * @apiBody {String} [email] Valid email
 * @apiBody {String{8..}} [password] New password (min 8 chars)
 * @apiBody {String{..30}} [phone] Phone (or null)
 * @apiBody {String="customer","moderator","admin"} [role] Admin only
 * @apiSuccess {Object} user Updated user
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiUse NotFoundError
 * @apiError (409) {Object} Conflict Email already registered
 */
/**
 * @api {delete} /api/users/:id Delete user
 * @apiName DeleteUser
 * @apiGroup Users
 * @apiUse BearerAuth
 * @apiPermission admin
 * @apiParam {Number} id Positive user id
 * @apiSuccess {String} message Confirmation
 * @apiSuccessExample {json} Success:
 *     HTTP/1.1 200 OK
 *     {
 *       "message": "User deleted"
 *     }
 * @apiUse ValidationError
 * @apiUse UnauthorizedError
 * @apiUse ForbiddenError
 * @apiUse NotFoundError
 */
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
