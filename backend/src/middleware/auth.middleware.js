import { Organization } from '../db/models/index.js';
import { ForbiddenError, UnauthorizedError } from '../utils/errors/app.error.js';
import { verifyAuthToken } from '../utils/helper/jwt.helper.js';

const extractToken = (req) => {
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

export const authenticateOrganization = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new UnauthorizedError('Authentication required. Please log in.');
  }

  let decoded;
  try {
    decoded = verifyAuthToken(token);
  } catch {
    throw new UnauthorizedError('Invalid or expired authentication token.');
  }

  const organization = await Organization.findByPk(decoded.organizationId, {
    attributes: { exclude: ['password_hash'] },
  });

  if (!organization) {
    throw new UnauthorizedError('Organization account not found.');
  }

  if (!organization.is_active) {
    throw new ForbiddenError('This organization account has been deactivated.');
  }

  req.organization = organization;
  next();
};
