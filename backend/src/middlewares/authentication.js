import jwt from 'jsonwebtoken';
import 'dotenv/config';

/**
 * Require a valid Bearer JWT. Sets `res.locals.user` to the token payload (`id`, `role`).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    const error = new Error('Access token missing');
    error.status = 401;
    return next(error);
  }

  try {
    res.locals.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    const error = new Error('Invalid or expired token');
    error.status = 403;
    next(error);
  }
};

/**
 * Optionally attach `res.locals.user` when a valid JWT is present; otherwise leave null/undefined.
 * Never fails the request for a missing or invalid token.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    try {
      res.locals.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      res.locals.user = null;
    }
  }
  next();
};

/**
 * Require `res.locals.user.role === 'admin'`.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
const isAdmin = (req, res, next) => {
  if (!res.locals.user || res.locals.user.role !== 'admin') {
    const error = new Error('Admin privileges required');
    error.status = 403;
    return next(error);
  }
  next();
};

/**
 * Require moderator or admin role on `res.locals.user`.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
const isMod = (req, res, next) => {
  const role = res.locals.user?.role;
  if (role !== 'moderator' && role !== 'admin') {
    const error = new Error('Moderator privileges required');
    error.status = 403;
    return next(error);
  }
  next();
};

/**
 * Allow access when the caller is admin or the `:id` param matches their user id.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
const authorizeSelfOrAdmin = (req, res, next) => {
  const user = res.locals.user;
  if (user.role === 'admin' || String(user.id) === req.params.id) {
    return next();
  }

  const error = new Error('You can only access your own user profile');
  error.status = 403;
  next(error);
};

/**
 * Authorize a user update: admin can change any fields; self may only change
 * `name`, `email`, `password`, and `phone`.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
const authorizeUserUpdate = (req, res, next) => {
  const user = res.locals.user;
  if (user.role === 'admin') return next();

  if (String(user.id) !== req.params.id) {
    const error = new Error('You can only update your own user profile');
    error.status = 403;
    return next(error);
  }

  const customerFields = new Set(['name', 'email', 'password', 'phone']);
  if (Object.keys(req.body || {}).some((field) => !customerFields.has(field))) {
    const error = new Error(
      'Customers can only update their name, email, password, and phone'
    );
    error.status = 403;
    return next(error);
  }

  next();
};

export {
  authenticateToken,
  optionalAuth,
  isAdmin,
  isMod,
  authorizeSelfOrAdmin,
  authorizeUserUpdate,
};
