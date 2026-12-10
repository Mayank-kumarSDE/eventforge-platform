import { Organization } from '../db/models/index.js';
import logger from '../config/logger.config.js';

export async function createOrganization(data) {
  const organization = await Organization.create({
    name: data.name,
    email: data.email,
    phone: data.phone,
    password_hash: data.password_hash,
    logo_url: data.logo_url || null,
    description: data.description || null,
  });
  logger.info(`Organization created with id ${organization.id}`);
  return organization;
}

export async function findOrganizationByEmail(email) {
  return Organization.findOne({ where: { email } });
}

export async function findOrganizationById(id) {
  return Organization.findByPk(id, {
    attributes: { exclude: ['password_hash'] },
  });
}
