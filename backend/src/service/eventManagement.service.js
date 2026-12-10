import { findEventByIdAndOrganization } from '../repositories/event.repo.js';
import { findFormFieldsByEventId } from '../repositories/formField.repo.js';
import { findEventRegistrations } from '../repositories/registration.repo.js';
import { findTicketCategoriesByEventId } from '../repositories/ticketCategory.repo.js';
import { NotFoundError } from '../utils/errors/app.error.js';

const escapeCsvCell = (value) => {
  if (value === null || value === undefined) return '';
  const str = Array.isArray(value) ? value.join('; ') : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export async function getEventAnalyticsService(organizationId, eventId) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  const categories = await findTicketCategoriesByEventId(eventId);
  const perTicketStats = categories.map((cat) => {
    const remainingSeats = Math.max(0, cat.quantity - cat.registered_count);
    return {
      id: cat.id,
      name: cat.name,
      quantity: cat.quantity,
      registered_count: cat.registered_count,
      remaining_seats: remainingSeats,
    };
  });

  const totalRegistrations = perTicketStats.reduce(
    (sum, cat) => sum + cat.registered_count,
    0
  );
  const totalCategoryCapacity = perTicketStats.reduce(
    (sum, cat) => sum + cat.quantity,
    0
  );

  const effectiveMax =
    event.max_registrations !== null
      ? Math.min(event.max_registrations, totalCategoryCapacity || event.max_registrations)
      : totalCategoryCapacity;

  const totalRemainingSeats = Math.max(0, effectiveMax - totalRegistrations);

  return {
    eventId: event.id,
    title: event.title,
    status: event.status,
    max_registrations: event.max_registrations,
    total_registrations: totalRegistrations,
    total_remaining_seats: totalRemainingSeats,
    per_ticket_stats: perTicketStats,
  };
}

export async function listEventRegistrationsService(organizationId, eventId, filters) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  const [registrations, formFields] = await Promise.all([
    findEventRegistrations(eventId, filters),
    findFormFieldsByEventId(eventId),
  ]);

  return {
    form_fields: formFields,
    registrations,
  };
}

export async function exportEventRegistrationsCsvService(organizationId, eventId, filters) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  const [registrations, formFields] = await Promise.all([
    findEventRegistrations(eventId, filters),
    findFormFieldsByEventId(eventId),
  ]);

  const headers = [
    'Registration ID',
    'Name',
    'Email',
    'Phone',
    'Ticket Category',
    'Registered At',
    ...formFields.map((f) => f.label),
  ];

  const rows = registrations.map((reg) => {
    const responses = reg.form_responses || {};
    return [
      reg.registration_code,
      reg.participant_name,
      reg.participant_email,
      reg.participant_phone || '',
      reg.ticketCategory?.name || '',
      reg.created_at ? new Date(reg.created_at).toISOString() : '',
      ...formFields.map((f) => responses[f.field_key] ?? ''),
    ];
  });

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  return {
    filename: `${event.slug}-participants.csv`,
    csvContent,
  };
}
