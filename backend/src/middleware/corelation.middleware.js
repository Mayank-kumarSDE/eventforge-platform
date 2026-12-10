import { v4 as uuidV4 } from 'uuid';
import logger from '../config/logger.config.js';
import { asyncLocalStorage } from '../utils/helper/requests.helper.js';

export const attachCorrelationIdMiddleware = (req, res, next) => {
  const correlationId = req.headers['x-correlation-id'] || uuidV4();
  req.headers['x-correlation-id'] = correlationId;
  res.setHeader('X-Correlation-ID', correlationId);

  asyncLocalStorage.run({ correlationId }, () => {
    logger.info('Request received', {
      method: req.method,
      path: req.originalUrl,
      correlationId,
    });
    next();
  });
};
