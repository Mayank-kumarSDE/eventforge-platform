import AppError from '../utils/errors/app.error.js';
import logger from '../config/logger.config.js';

const errorMiddleware = (err, req, res, next) => {
  if (err?.name === 'MulterError') {
    return res.status(400).json({
      status: 'fail',
      message: err.message || 'File upload failed',
    });
  }

  const statusCode = err instanceof AppError ? err.statusCode : 500;

  if (statusCode >= 500) {
    logger.error('Unhandled error', { message: err.message, stack: err.stack });
  }

  res.status(statusCode).json({
    status: statusCode >= 500 ? 'error' : 'fail',
    message: err.message || 'Something went wrong!',
  });
};

export default errorMiddleware;
