import { Op } from 'sequelize';
import { Event, Registration, TicketCategory } from '../db/models/index.js';
import logger from '../config/logger.config.js';

export async function createRegistration(data, transaction) {
  const registration = await Registration.create(data, { transaction });
  logger.info(`Registration ${registration.registration_code} created for event ${registration.event_id}`);
  return registration;
}

export async function countRegistrationsByEventId(eventId, transaction) {
  return Registration.count({
    where: { event_id: eventId },
    transaction,
  });
}

export async function countRegistrationsByOrganization(organizationId) {
  return Registration.count({
    include: [
      {
        model: Event,
        as: 'event',
        attributes: [],
        where: { organization_id: organizationId },
        required: true,
      },
    ],
  });
}

export async function findRecentRegistrationsByOrganization(organizationId, limit = 5) {
  return Registration.findAll({
    limit,
    order: [['created_at', 'DESC']],
    include: [
      {
        model: Event,
        as: 'event',
        attributes: ['id', 'title', 'slug'],
        where: { organization_id: organizationId },
        required: true,
      },
      {
        model: TicketCategory,
        as: 'ticketCategory',
        attributes: ['id', 'name'],
      },
    ],
  });
}

export async function findEventRegistrations(eventId, filters = {}) {
  const where = { event_id: eventId };

  if (filters.ticket_category_id) {
    where.ticket_category_id = filters.ticket_category_id;
  }

  if (filters.search) {
    where[Op.or] = [
      { participant_name: { [Op.like]: `%${filters.search}%` } },
      { participant_email: { [Op.like]: `%${filters.search}%` } },
      { participant_phone: { [Op.like]: `%${filters.search}%` } },
      { registration_code: { [Op.like]: `%${filters.search}%` } },
    ];
  }

  if (filters.start_date || filters.end_date) {
    where.created_at = {};
    if (filters.start_date) {
      where.created_at[Op.gte] = new Date(`${filters.start_date}T00:00:00.000Z`);
    }
    if (filters.end_date) {
      where.created_at[Op.lte] = new Date(`${filters.end_date}T23:59:59.999Z`);
    }
  }

  return Registration.findAll({
    where,
    include: [
      {
        model: TicketCategory,
        as: 'ticketCategory',
        attributes: ['id', 'name'],
      },
    ],
    order: [['created_at', 'DESC']],
  });
}
