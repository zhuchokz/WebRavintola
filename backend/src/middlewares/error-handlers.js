import {validationResult} from 'express-validator';

/**
 * Forward unmatched routes as a 404 error.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.status = 404;
  next(error);
};

/**
 * Convert Multer upload errors into JSON responses (413 for oversized files).
 * @param {Error} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
const multerErrorHandler = (err, req, res, next) => {
  if (err.name !== 'MulterError') return next(err);

  const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
  return res.status(status).json({
    error: {
      message: err.message || 'Image upload failed.',
      status,
    },
  });
};

/**
 * Central JSON error responder. Uses `err.status` when set, otherwise 500.
 * @param {Error & {status?: number}} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
const errorHandler = (err, req, res, next) => {
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500,
    },
  });
};

/**
 * Fail the request with 400 when express-validator reported errors.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
const validationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors
      .array()
      .map((err) => `${err.path}: ${err.msg}`)
      .join(', ');
    const error = new Error(messages);
    error.status = 400;
    return next(error);
  }
  next();
};

export {multerErrorHandler, notFoundHandler, errorHandler, validationErrors};
