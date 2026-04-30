class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const handleDatabaseError = (err) => {
  if (!err || !err.code) {
    return null;
  }

  if (err.code === '23505') {
    let message = 'Data already exists';
    if (err.constraint === 'users_email_key') {
      message = 'Email already exists';
    } else if (err.constraint === 'users_username_key') {
      message = 'Username already exists';
    }
    return new AppError(message, 400);
  }

  if (err.code === '23502') {
    return new AppError('Required field is missing', 400);
  }

  return null;
};

const errorHandler = (err, req, res, next) => {
  const dbError = handleDatabaseError(err);
  if (dbError) {
    err = dbError;
  }

  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: err,
      stack: err.stack,
    });
  } else {
    // Production: don't leak error details
    if (err.isOperational) {
      res.status(err.statusCode).json({
        success: false,
        message: err.message,
        payload: null,
      });
    } else {
      // Programming or unknown errors
      console.error('ERROR 💥', err);
      res.status(500).json({
        success: false,
        message: 'Something went wrong',
        payload: null,
      });
    }
  }
};

module.exports = { AppError, errorHandler };