import express from 'express';
import {body} from 'express-validator';
import {login, register} from '../controllers/auth-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

const authRouter = express.Router();

/**
 * @api {post} /api/auth/register Register a customer
 * @apiName PostAuthRegister
 * @apiGroup Auth
 * @apiBody {String{1..100}} name Display name
 * @apiBody {String} email Valid email address
 * @apiBody {String{8..}} password Plain password (min 8 chars)
 * @apiBody {String{..30}} [phone] Optional phone number
 * @apiSuccess (201) {Object} user Created user (no password)
 * @apiSuccess (201) {Number} user.id
 * @apiSuccess (201) {String} user.name
 * @apiSuccess (201) {String} user.email
 * @apiSuccess (201) {String} [user.phone]
 * @apiSuccess (201) {String="customer"} user.role Always customer for self-register
 * @apiSuccessExample {json} Success:
 *     HTTP/1.1 201 Created
 *     {
 *       "user": {
 *         "id": 3,
 *         "name": "Matti",
 *         "email": "matti@example.fi",
 *         "phone": null,
 *         "role": "customer"
 *       }
 *     }
 * @apiUse ValidationError
 * @apiError (409) {Object} Conflict Email already registered
 * @apiErrorExample {json} Conflict:
 *     HTTP/1.1 409 Conflict
 *     {
 *       "error": "Email is already registered"
 *     }
 */
authRouter.post(
  '/register',
  body('name').isString().trim().notEmpty().isLength({max: 100}),
  body('email').isString().trim().isEmail(),
  body('password').isString().isLength({min: 8}),
  body('phone')
    .optional({nullable: true})
    .isString()
    .trim()
    .isLength({max: 30}),
  validationErrors,
  register
);

/**
 * @api {post} /api/auth/login Login
 * @apiName PostAuthLogin
 * @apiGroup Auth
 * @apiBody {String} email Valid email address
 * @apiBody {String} password Plain password
 * @apiSuccess {Object} user Safe user fields (no password hash)
 * @apiSuccess {Number} user.id
 * @apiSuccess {String} user.name
 * @apiSuccess {String} user.email
 * @apiSuccess {String} [user.phone]
 * @apiSuccess {String="customer","moderator","admin"} user.role
 * @apiSuccess {String} token JWT (expires in 1 hour)
 * @apiSuccessExample {json} Success:
 *     HTTP/1.1 200 OK
 *     {
 *       "user": {
 *         "id": 1,
 *         "name": "Admin",
 *         "email": "admin@sushimania.fi",
 *         "phone": null,
 *         "role": "admin"
 *       },
 *       "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     }
 * @apiUse ValidationError
 * @apiError (401) {Object} Unauthorized Invalid email or password
 * @apiErrorExample {json} Unauthorized:
 *     HTTP/1.1 401 Unauthorized
 *     {
 *       "error": "Invalid email or password"
 *     }
 */
authRouter.post(
  '/login',
  body('email').isString().trim().isEmail(),
  body('password').isString().notEmpty(),
  validationErrors,
  login
);

export default authRouter;
