import {
  createEvent,
  deleteEventInstance,
  findEventByIdAndOrganization,
  findEventsByOrganization,
  updateEventInstance,
} from '../repositories/event.repo.js';
import { findTicketCategoriesByEventId } from '../repositories/ticketCategory.repo.js';
import { BadRequestError, NotFoundError } from '../utils/errors/app.error.js';
import { generateUniqueSlug } from '../utils/helper/slug.helper.js';

const getUploadedMediaPaths = (files = {}) => {
  const bannerFile = files.banner?.[0];
  const logoFile = files.logo?.[0];

  return {
    banner_url: bannerFile ? `/uploads/events/${bannerFile.filename}` : undefined,
    logo_url: logoFile ? `/uploads/events/${logoFile.filename}` : undefined,
  };
};

export async function createEventService(organizationId, payload, files) {
  const media = getUploadedMediaPaths(files);
  const slug = generateUniqueSlug(payload.title);

  return createEvent({
    organization_id: organizationId,
    title: payload.title,
    slug,
    description: payload.description,
    category: payload.category,
    event_date: payload.event_date,
    start_time: payload.start_time,
    end_time: payload.end_time,
    mode: payload.mode,
    venue: payload.venue,
    organizer_details: payload.organizer_details || null,
    contact_info: payload.contact_info,
    banner_url: media.banner_url || null,
    logo_url: media.logo_url || null,
    status: 'draft',
  });
}

export async function listOrganizationEventsService(organizationId, filters) {
  return findEventsByOrganization(organizationId, filters);
}

export async function getOrganizationEventByIdService(organizationId, eventId) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }
  return event;
}

export async function updateOrganizationEventService(organizationId, eventId, payload, files) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  const media = getUploadedMediaPaths(files);
  const updateData = { ...payload };

  if (media.banner_url) {
    updateData.banner_url = media.banner_url;
  }
  if (media.logo_url) {
    updateData.logo_url = media.logo_url;
  }

  return updateEventInstance(event, updateData);
}

export async function updateEventStatusService(organizationId, eventId, status) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  if (status === 'published') {
    const tickets = await findTicketCategoriesByEventId(eventId);
    if (tickets.length === 0) {
      throw new BadRequestError(
        'Please add at least one ticket category before publishing the event.'
      );
    }
  }

  return updateEventInstance(event, { status });
}

export async function deleteOrganizationEventService(organizationId, eventId) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  await deleteEventInstance(event);
}
