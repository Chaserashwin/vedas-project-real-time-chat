import env from '../config/env.js';

const getStatusCode = (error) => {
  if (error.statusCode) {
    return error.statusCode;
  }

  if (error.name === 'ValidationError') {
    return 400;
  }

  if (error.name === 'CastError') {
    return 400;
  }

  return 500;
};

const getErrorDetails = (error) => {
  if (error.details?.length) {
    return error.details;
  }

  if (error.name === 'ValidationError') {
    return Object.values(error.errors).map((fieldError) => ({
      field: fieldError.path,
      message: fieldError.message
    }));
  }

  return [];
};

const errorHandler = (error, req, res, next) => {
  const statusCode = getStatusCode(error);
  const isOperational = statusCode < 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    message: isOperational ? error.message : 'Internal server error',
    errors: getErrorDetails(error),
    ...(env.nodeEnv !== 'production' && { stack: error.stack })
  });
};

export default errorHandler;

