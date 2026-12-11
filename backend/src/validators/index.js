import { ZodError } from 'zod';
import logger from '../config/logger.config.js';

const formatZodIssues = (err) => {
  const issues = err.issues || err.errors || [];
  return issues.map((e) => ({
    field: e.path.join('.'),
    message: e.message,
  }));
};

const createValidator = (source) => (schema) => {
  return async (req, res, next) => {
    try {
      const parsed = await schema.parseAsync(req[source]);
      if (source !== 'query') {
        req[source] = parsed;
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const errors = formatZodIssues(err);
        logger.warn(`Validation failed on ${source}`, { errors });
        return res.status(400).json({
          status: 'fail',
          message: 'Validation failed',
          errors,
        });
      }

      logger.error('Unexpected validation error', { message: err.message });
      return res.status(500).json({
        status: 'error',
        message: 'Internal server error',
      });
    }
  };
};

export const validateRequestBody = createValidator('body');
export const validateRequestParams = createValidator('params');
export const validateRequestQuery = createValidator('query');
