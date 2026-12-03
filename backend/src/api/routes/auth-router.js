import express from 'express';
import {body} from 'express-validator';
import {login, register} from '../controllers/auth-controller.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

const authRouter = express.Router();

// Auth router: 'register' endpoint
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

// Auth router: 'login' endpoint
authRouter.post(
  '/login',
  body('email').isString().trim().isEmail(),
  body('password').isString().notEmpty(),
  validationErrors,
  login
);

export default authRouter;
