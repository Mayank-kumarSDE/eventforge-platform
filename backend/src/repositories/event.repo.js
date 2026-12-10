import { Op } from 'sequelize';
import {
  Event,
  FormField,
  Organization,
  TicketCategory,
} from '../db/models/index.js';
import logger from '../config/logger.config.js';

export async function createEvent(data) {
  const event = await Event.create(data);
  logger.info(`Event created with id ${event.id} for org ${event.organization_id}`);
  return event;
}

export async function findEventsByOrganization(organizationId, filters = {}) {
  const where = { organization_id: organizationId };

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${filters.search}%` } },
      { category: { [Op.like]: `%${filters.search}%` } },
      { venue: { [Op.like]: `%${filters.search}%` } },
    ];
  }

  return Event.findAll({
    where,
    order: [['created_at', 'DESC']],
  });
}

export async function findEventByIdAndOrganization(eventId, organizationId) {
  return Event.findOne({
    where: {
      id: eventId,
      organization_id: organizationId,
    },
  });
}

export async function updateEventInstance(event, data) {
  await event.update(data);
  logger.info(`Event ${event.id} updated`);
  return event;
}

export async function deleteEventInstance(event) {
  const id = event.id;
  await event.destroy();
  logger.info(`Event ${id} deleted`);
}

export async function getDashboardEventStatsAndLists(organizationId) {
  const today = new Date().toISOString().slice(0, 10);

  const [totalEvents, activeEvents, upcomingEvents, pastEvents] = await Promise.all([
    Event.count({ where: { organization_id: organizationId } }),
    Event.count({ where: { organization_id: organizationId, status: 'published' } }),
    Event.findAll({
      where: {
        organization_id: organizationId,
        event_date: { [Op.gte]: today },
        status: { [Op.ne]: 'cancelled' },
      },
      order: [
        ['event_date', 'ASC'],
        ['start_time', 'ASC'],
      ],
    }),
    Event.findAll({
      where: {
        organization_id: organizationId,
        event_date: { [Op.lt]: today },
      },
      order: [
        ['event_date', 'DESC'],
        ['start_time', 'DESC'],
      ],
    }),
  ]);

  return {
    totalEvents,
    activeEvents,
    upcomingEvents,
    pastEvents,
  };
}

export async function findPublicEventBySlug(slug) {
  return Event.findOne({
    where: {
      slug,
      status: { [Op.in]: ['published', 'closed'] },
    },
    include: [
      {
        model: Organization,
        as: 'organization',
        attributes: ['id', 'name', 'logo_url', 'description'],
      },
      {
        model: FormField,
        as: 'formFields',
      },
      {
        model: TicketCategory,
        as: 'ticketCategories',
      },
    ],
    order: [
      [{ model: FormField, as: 'formFields' }, 'sort_order', 'ASC'],
      [{ model: TicketCategory, as: 'ticketCategories' }, 'id', 'ASC'],
    ],
  });
}

export async function findEventBySlugForUpdate(slug, transaction) {
  return Event.findOne({
    where: { slug },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
}
