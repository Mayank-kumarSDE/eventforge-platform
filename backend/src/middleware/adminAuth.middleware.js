import { ForbiddenError, UnauthorizedError } from '../utils/errors/app.error.js';
import { verifyAuthToken } from '../utils/helper/jwt.helper.js';

const extractAdminToken = (req) => {
  if (req.cookies?.admin_token) {
    return req.cookies.admin_token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

export const authenticateAdmin = (req, res, next) => {
  const token = extractAdminToken(req);
  if (!token) {
    throw new UnauthorizedError('Admin authentication required.');
  }

  let decoded;
  try {
    decoded = verifyAuthToken(token);
  } catch {
    throw new UnauthorizedError('Invalid or expired admin token.');
  }

  if (decoded.role !== 'admin') {
    throw new ForbiddenError('Admin access required.');
  }

  req.admin = { email: decoded.email, role: 'admin' };
  next();
};
