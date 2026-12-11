import { adminConfig } from '../config/index.js';
import { Event, Organization, Registration } from '../db/models/index.js';
import { NotFoundError, UnauthorizedError } from '../utils/errors/app.error.js';
import { signAuthToken } from '../utils/helper/jwt.helper.js';

export async function adminLoginService({ email, password }) {
  if (
    email.toLowerCase() !== adminConfig.email.toLowerCase() ||
    password !== adminConfig.password
  ) {
    throw new UnauthorizedError('Invalid admin credentials.');
  }

  const token = signAuthToken({
    role: 'admin',
    email: adminConfig.email,
  });

  return {
    admin: { email: adminConfig.email, role: 'admin' },
    token,
  };
}

export async function getPlatformOverviewService() {
  const [totalOrganizations, totalEvents, publishedEvents, totalRegistrations, organizations, events] =
    await Promise.all([
      Organization.count(),
      Event.count(),
      Event.count({ where: { status: 'published' } }),
      Registration.count(),
      Organization.findAll({
        attributes: { exclude: ['password_hash'] },
        order: [['created_at', 'DESC']],
      }),
      Event.findAll({
        include: [
          {
            model: Organization,
            as: 'organization',
            attributes: ['id', 'name', 'email'],
          },
        ],
        order: [['created_at', 'DESC']],
      }),
    ]);

  return {
    stats: {
      totalOrganizations,
      totalEvents,
      publishedEvents,
      totalRegistrations,
    },
    organizations,
    events,
  };
}

export async function toggleOrganizationStatusService(orgId, isActive) {
  const organization = await Organization.findByPk(orgId, {
    attributes: { exclude: ['password_hash'] },
  });
  if (!organization) {
    throw new NotFoundError('Organization not found.');
  }

  await organization.update({ is_active: isActive });
  return organization;
}

export async function takedownEventService(eventId) {
  const event = await Event.findByPk(eventId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  await event.update({ status: 'cancelled' });
  return event;
}
