import { findEventByIdAndOrganization } from '../repositories/event.repo.js';
import {
  findFormFieldsByEventId,
  replaceFormFieldsForEvent,
} from '../repositories/formField.repo.js';
import { BadRequestError, NotFoundError } from '../utils/errors/app.error.js';

const OPTION_FIELD_TYPES = new Set(['dropdown', 'radio', 'checkbox']);

const toFieldKey = (label) => {
  return (
    label
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s_]/g, '')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .slice(0, 80) || 'field'
  );
};

export async function getEventFormFieldsService(organizationId, eventId) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  return findFormFieldsByEventId(eventId);
}

export async function updateEventFormFieldsService(organizationId, eventId, fields) {
  const event = await findEventByIdAndOrganization(eventId, organizationId);
  if (!event) {
    throw new NotFoundError('Event not found.');
  }

  const seenKeys = new Set();
  const normalizedFields = fields.map((field, index) => {
    let key = field.field_key || toFieldKey(field.label);
    if (!field.field_key && seenKeys.has(key)) {
      key = `${key}_${index + 1}`;
    }

    if (seenKeys.has(key)) {
      throw new BadRequestError(`Duplicate field_key "${key}" is not allowed.`);
    }
    seenKeys.add(key);

    return {
      label: field.label,
      field_key: key,
      field_type: field.field_type,
      is_required: Boolean(field.is_required),
      options: OPTION_FIELD_TYPES.has(field.field_type) ? field.options : null,
      validation_rules: field.validation_rules || null,
      sort_order: field.sort_order ?? index,
    };
  });

  return replaceFormFieldsForEvent(eventId, normalizedFields);
}
