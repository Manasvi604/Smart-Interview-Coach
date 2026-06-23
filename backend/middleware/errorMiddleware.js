class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode    = statusCode;
    this.status        = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';
    this.isOperational = true;
    this.errors        = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

const normaliseError = (err) => {
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const value = err.keyValue?.[field];
    return new AppError(
      `${field} "${value}" is already taken. Please use a different one.`,
      409
    );
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => ({
      field:   e.path,
      message: e.message,
    }));
    return new AppError('Validation failed. Please check the highlighted fields.', 400, errors);
  }

  if (err.name === 'CastError') {
    return new AppError(`Invalid ${err.path}: "${err.value}" is not a valid ID.`, 400);
  }

  if (err.name === 'TokenExpiredError') {
    return new AppError('Your session has expired. Please sign in again.', 401);
  }

  if (err.name === 'JsonWebTokenError') {
    return new AppError('Invalid authentication token. Please sign in again.', 401);
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    const mb = (parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 10);
    return new AppError(`File is too large. Maximum allowed size is ${mb} MB.`, 413);
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return new AppError('Unexpected file field. Please use the correct upload field name.', 400);
  }

  return err;
};

const devResponse = (res, err) => res.status(err.statusCode).json({
  success: false,
  status:  err.status,
  message: err.message,
  errors:  err.errors || null,
  stack:   err.stack,
});

const prodResponse = (res, err) => {
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      status:  err.status,
      message: err.message,
      errors:  err.errors || null,
    });
  }

  console.error('UNHANDLED ERROR:', err);
  return res.status(500).json({
    success: false,
    status:  'error',
    message: 'Something went wrong on our end. Please try again shortly.',
  });
};

const errorHandler = (err, req, res, next) => {       // eslint-disable-line no-unused-vars
  err.statusCode = err.statusCode || 500;
  err.status     = err.status     || 'error';

  const normalisedErr = normaliseError(err);

  if (process.env.NODE_ENV === 'development') {
    console.error(
      `\n[ERROR] ${req.method} ${req.originalUrl}\n` +
      `Status : ${normalisedErr.statusCode}\n` +
      `Message: ${normalisedErr.message}\n`
    );
    return devResponse(res, normalisedErr);
  }

  return prodResponse(res, normalisedErr);
};

const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

module.exports = { errorHandler, notFound, AppError };