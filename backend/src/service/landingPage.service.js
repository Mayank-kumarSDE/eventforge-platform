import {
  findEventByIdAndOrganization,
  updateEventInstance,
} from '../repositories/event.repo.js';
import { BadRequestError, NotFoundError } from '../utils/errors/app.error.js';
import { buildDefaultLandingPageConfig } from '../utils/helper/landingPage.helper.js';

export async function getLandingPageConfigService(organizationId, eventId) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  return {
    eventId: event.id,
    slug: event.slug,
    status: event.status,
    config: event.landing_page_config || buildDefaultLandingPageConfig(event),
  };
}

export async function updateLandingPageConfigService(organizationId, eventId, config) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  await updateEventInstance(event, { landing_page_config: config });

  return {
    eventId: event.id,
    slug: event.slug,
    status: event.status,
    config: event.landing_page_config,
  };
}

export async function uploadLandingPageMediaService(organizationId, eventId, file) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  if (!file) {
    throw new BadRequestError('Please upload an image file.');
  }

  return {
    url: `/uploads/landing/${file.filename}`,
    filename: file.filename,
  };
}
