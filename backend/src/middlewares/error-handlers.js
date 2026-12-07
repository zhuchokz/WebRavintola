import {validationResult} from 'express-validator';

// Error handler: Not Found 404
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.status = 404;
  next(error);
};

// Multer Error handler: if the picture size is too big, failed or other error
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

// Error handler: whatever status or ISE 500
const errorHandler = (err, req, res, next) => {
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500,
    },
  });
};

// Validation error handler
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
