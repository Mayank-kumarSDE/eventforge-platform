import {
  findEventByIdAndOrganization,
  updateEventInstance,
} from '../repositories/event.repo.js';
import {
  createTicketCategory,
  deleteTicketCategoryInstance,
  findTicketCategoriesByEventId,
  findTicketCategoryByIdAndEvent,
  updateTicketCategoryInstance,
} from '../repositories/ticketCategory.repo.js';
import { BadRequestError, NotFoundError } from '../utils/errors/app.error.js';

export function formatTicketCategory(ticket) {
  const plain = ticket.get ? ticket.get({ plain: true }) : ticket;
  const remainingSeats = Math.max(0, plain.quantity - plain.registered_count);
  const now = new Date();
  const afterStart = !plain.reg_start || now >= new Date(plain.reg_start);
  const beforeEnd = !plain.reg_end || now <= new Date(plain.reg_end);

  return {
    ...plain,
    remaining_seats: remainingSeats,
    is_registration_open: remainingSeats > 0 && afterStart && beforeEnd,
  };
}

export async function getEventTicketCategoriesService(organizationId, eventId) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  const categories = await findTicketCategoriesByEventId(eventId);
  return {
    max_registrations: event.max_registrations,
    categories: categories.map(formatTicketCategory),
  };
}

export async function createTicketCategoryService(organizationId, eventId, payload) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  const ticket = await createTicketCategory({
    event_id: eventId,
    name: payload.name,
    description: payload.description || null,
    quantity: payload.quantity,
    reg_start: payload.reg_start ? new Date(payload.reg_start) : null,
    reg_end: payload.reg_end ? new Date(payload.reg_end) : null,
  });

  return formatTicketCategory(ticket);
}

export async function updateTicketCategoryService(organizationId, eventId, ticketId, payload) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  const ticket = await findTicketCategoryByIdAndEvent(ticketId, eventId);
  if (!ticket) {
    throw new NotFoundError('Ticket category not found.');
  }

  if (payload.quantity !== undefined && payload.quantity < ticket.registered_count) {
    throw new BadRequestError(
      `Quantity cannot be less than already registered count (${ticket.registered_count}).`
    );
  }

  const nextStart =
    payload.reg_start !== undefined ? payload.reg_start : ticket.reg_start;
  const nextEnd =
    payload.reg_end !== undefined ? payload.reg_end : ticket.reg_end;

  if (nextStart && nextEnd && new Date(nextEnd) <= new Date(nextStart)) {
    throw new BadRequestError('Registration end date must be after start date.');
  }

  const updateData = { ...payload };
  if (payload.reg_start !== undefined) {
    updateData.reg_start = payload.reg_start ? new Date(payload.reg_start) : null;
  }
  if (payload.reg_end !== undefined) {
    updateData.reg_end = payload.reg_end ? new Date(payload.reg_end) : null;
  }

  const updated = await updateTicketCategoryInstance(ticket, updateData);
  return formatTicketCategory(updated);
}

export async function deleteTicketCategoryService(organizationId, eventId, ticketId) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  const ticket = await findTicketCategoryByIdAndEvent(ticketId, eventId);
  if (!ticket) {
    throw new NotFoundError('Ticket category not found.');
  }

  if (ticket.registered_count > 0) {
    throw new BadRequestError(
      'Cannot delete a ticket category that already has registrations.'
    );
  }

  await deleteTicketCategoryInstance(ticket);
}

export async function updateEventCapacityService(organizationId, eventId, maxRegistrations) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  await updateEventInstance(event, { max_registrations: maxRegistrations });
  return {
    eventId: event.id,
    max_registrations: event.max_registrations,
  };
}
