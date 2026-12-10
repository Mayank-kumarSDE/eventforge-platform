import bcrypt from 'bcryptjs';
import {
  createOrganization,
  findOrganizationByEmail,
  findOrganizationById,
} from '../repositories/organization.repo.js';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../utils/errors/app.error.js';
import { signAuthToken } from '../utils/helper/jwt.helper.js';

const sanitizeOrganization = (org) => {
  const plain = org.get({ plain: true });
  delete plain.password_hash;
  return plain;
};

export async function signupOrganizationService(payload, logoFile) {
  const existing = await findOrganizationByEmail(payload.email);
  if (existing) {
    throw new ConflictError('An organization with this email already exists.');
  }

  const password_hash = await bcrypt.hash(payload.password, 10);
  const logo_url = logoFile ? `/uploads/logos/${logoFile.filename}` : null;

  const organization = await createOrganization({
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    password_hash,
    logo_url,
    description: payload.description,
  });

  const token = signAuthToken({
    organizationId: organization.id,
    email: organization.email,
  });

  return {
    organization: sanitizeOrganization(organization),
    token,
  };
}

export async function loginOrganizationService({ email, password }) {
  const organization = await findOrganizationByEmail(email);
  if (!organization) {
    throw new UnauthorizedError('Invalid email or password.');
  }

  if (!organization.is_active) {
    throw new ForbiddenError('This organization account has been deactivated.');
  }

  const isPasswordValid = await bcrypt.compare(password, organization.password_hash);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid email or password.');
  }

  const token = signAuthToken({
    organizationId: organization.id,
    email: organization.email,
  });

  return {
    organization: sanitizeOrganization(organization),
    token,
  };
}

export async function getOrganizationProfileService(organizationId) {
  const organization = await findOrganizationById(organizationId);
  if (!organization) {
    throw new NotFoundError('Organization not found.');
  }
  return organization;
}
