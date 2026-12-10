import crypto from 'node:crypto';
import { sequelize } from '../db/models/index.js';
import {
  findEventBySlugForUpdate,
  findPublicEventBySlug,
} from '../repositories/event.repo.js';
import { findFormFieldsByEventId } from '../repositories/formField.repo.js';
import {
  countRegistrationsByEventId,
  createRegistration,
} from '../repositories/registration.repo.js';
import {
  findTicketCategoryByIdAndEvent,
  incrementTicketRegisteredCountAtomically,
} from '../repositories/ticketCategory.repo.js';
import { formatTicketCategory } from './ticketCategory.service.js';
import { BadRequestError, NotFoundError } from '../utils/errors/app.error.js';
import { validateDynamicFormResponses } from '../utils/helper/dynamicForm.helper.js';
import { sendRegistrationConfirmationEmail } from '../utils/helper/email.helper.js';
import { buildDefaultLandingPageConfig } from '../utils/helper/landingPage.helper.js';

export async function getPublicEventBySlugService(slug) {
  const event = await findPublicEventBySlug(slug);
  if (!event) {
    throw new NotFoundError('Event not found or not published yet.');
  }

  const formattedTickets = (event.ticketCategories || []).map(formatTicketCategory);
  const totalRegistered = formattedTickets.reduce(
    (sum, ticket) => sum + ticket.registered_count,
    0
  );
  const withinEventLimit =
    event.max_registrations === null || totalRegistered < event.max_registrations;
  const hasOpenTicket = formattedTickets.some((ticket) => ticket.is_registration_open);

  return {
    id: event.id,
    title: event.title,
    slug: event.slug,
    description: event.description,
    category: event.category,
    event_date: event.event_date,
    start_time: event.start_time,
    end_time: event.end_time,
    mode: event.mode,
    venue: event.venue,
    organizer_details: event.organizer_details,
    contact_info: event.contact_info,
    banner_url: event.banner_url,
    logo_url: event.logo_url,
    status: event.status,
    max_registrations: event.max_registrations,
    total_registered: totalRegistered,
    is_registration_open:
      event.status === 'published' && withinEventLimit && hasOpenTicket,
    organization: event.organization,
    landing_page_config:
      event.landing_page_config || buildDefaultLandingPageConfig(event),
    form_fields: event.formFields || [],
    ticket_categories: formattedTickets,
  };
}

export async function registerForEventService(slug, payload) {
  const { registration, event, ticketCategory, sanitizedResponses } =
    await sequelize.transaction(async (transaction) => {
      const lockedEvent = await findEventBySlugForUpdate(slug, transaction);
      if (!lockedEvent || lockedEvent.status !== 'published') {
        throw new NotFoundError('Event is not open for registration.');
      }

      if (lockedEvent.max_registrations !== null) {
        const currentTotal = await countRegistrationsByEventId(
          lockedEvent.id,
          transaction
        );
        if (currentTotal >= lockedEvent.max_registrations) {
          throw new BadRequestError('Event has reached its maximum registration limit.');
        }
      }

      const category = await findTicketCategoryByIdAndEvent(
        payload.ticket_category_id,
        lockedEvent.id
      );
      if (!category) {
        throw new BadRequestError('Selected ticket category is invalid for this event.');
      }

      const now = new Date();
      if (category.reg_start && now < new Date(category.reg_start)) {
        throw new BadRequestError('Registration for this ticket category has not started yet.');
      }
      if (category.reg_end && now > new Date(category.reg_end)) {
        throw new BadRequestError('Registration for this ticket category has ended.');
      }

      const formFields = await findFormFieldsByEventId(lockedEvent.id);
      const validatedResponses = validateDynamicFormResponses(
        formFields,
        payload.form_responses
      );

      const incremented = await incrementTicketRegisteredCountAtomically(
        category.id,
        transaction
      );
      if (!incremented) {
        throw new BadRequestError('Seats are sold out for the selected ticket category.');
      }

      const registrationCode = `REG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      const createdRegistration = await createRegistration(
        {
          registration_code: registrationCode,
          event_id: lockedEvent.id,
          ticket_category_id: category.id,
          participant_name: payload.participant_name,
          participant_email: payload.participant_email,
          participant_phone: payload.participant_phone || null,
          form_responses: validatedResponses,
        },
        transaction
      );

      return {
        registration: createdRegistration,
        event: lockedEvent,
        ticketCategory: category,
        sanitizedResponses: validatedResponses,
      };
    });

  await sendRegistrationConfirmationEmail({
    to: registration.participant_email,
    participantName: registration.participant_name,
    eventTitle: event.title,
    eventDate: event.event_date,
    startTime: event.start_time,
    venue: event.venue,
    ticketName: ticketCategory.name,
    registrationCode: registration.registration_code,
  });

  return {
    registration_code: registration.registration_code,
    participant_name: registration.participant_name,
    participant_email: registration.participant_email,
    participant_phone: registration.participant_phone,
    ticket_category: {
      id: ticketCategory.id,
      name: ticketCategory.name,
    },
    event: {
      id: event.id,
      title: event.title,
      slug: event.slug,
      event_date: event.event_date,
      start_time: event.start_time,
      end_time: event.end_time,
      mode: event.mode,
      venue: event.venue,
    },
    form_responses: sanitizedResponses,
    created_at: registration.created_at,
  };
}
