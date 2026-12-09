import express from 'express';
import authRouter from './routes/auth-router.js';
import menuRouter from './routes/menu-router.js';
import orderRouter from './routes/order-router.js';
import userRouter from './routes/user-router.js';
import geoRouter from './routes/geo-router.js';

/**
 * @apiDefine BearerAuth
 * @apiHeader {String} Authorization Bearer access token (`Bearer {token}`).
 * JWT is issued by `POST /api/auth/login` and expires after 1 hour.
 */

/**
 * @apiDefine ValidationError
 * @apiError (400) {Object} ValidationError Request body or params failed validation.
 * @apiErrorExample {json} ValidationError:
 *     HTTP/1.1 400 Bad Request
 *     {
 *       "errors": [
 *         { "msg": "Invalid value", "path": "email" }
 *       ]
 *     }
 */

/**
 * @apiDefine UnauthorizedError
 * @apiError (401) {Object} Unauthorized Missing or invalid JWT.
 * @apiErrorExample {json} Unauthorized:
 *     HTTP/1.1 401 Unauthorized
 *     {
 *       "error": "Unauthorized"
 *     }
 */

/**
 * @apiDefine ForbiddenError
 * @apiError (403) {Object} Forbidden Authenticated but missing required role.
 * @apiErrorExample {json} Forbidden:
 *     HTTP/1.1 403 Forbidden
 *     {
 *       "error": "Forbidden"
 *     }
 */

/**
 * @apiDefine NotFoundError
 * @apiError (404) {Object} NotFound Resource was not found.
 * @apiErrorExample {json} NotFound:
 *     HTTP/1.1 404 Not Found
 *     {
 *       "error": "Not found"
 *     }
 */

const router = express.Router();

/**
 * @api {get} /api Health check
 * @apiName GetApiHealth
 * @apiGroup Health
 * @apiSuccess {String} message Status message
 * @apiSuccessExample {json} Success:
 *     HTTP/1.1 200 OK
 *     {
 *       "message": "SushiMania API ready"
 *     }
 */
router.get('/', (req, res) => {
  res.json({message: 'SushiMania API ready'});
});

// Feature routers
router.use('/menu', menuRouter);
router.use('/orders', orderRouter);
router.use('/auth', authRouter);
router.use('/users', userRouter);
router.use('/delivery', geoRouter);

export default router;
