import { BadRequestError } from '../errors/app.error.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

const isEmptyValue = (val) => {
  if (val === undefined || val === null) return true;
  if (typeof val === 'string') return val.trim().length === 0;
  if (Array.isArray(val)) return val.length === 0;
  return false;
};

export function validateDynamicFormResponses(formFields, rawResponses = {}) {
  const sanitized = {};

  for (const field of formFields) {
    const key = field.field_key;
    const value = rawResponses[key];
    const rules = field.validation_rules || {};

    if (isEmptyValue(value)) {
      if (field.is_required) {
        throw new BadRequestError(`"${field.label}" is required.`);
      }
      continue;
    }

    switch (field.field_type) {
      case 'short_text':
      case 'long_text': {
        if (typeof value !== 'string') {
          throw new BadRequestError(`"${field.label}" must be text.`);
        }
        const trimmed = value.trim();
        if (rules.minLength !== undefined && trimmed.length < rules.minLength) {
          throw new BadRequestError(
            `"${field.label}" must be at least ${rules.minLength} characters.`
          );
        }
        if (rules.maxLength !== undefined && trimmed.length > rules.maxLength) {
          throw new BadRequestError(
            `"${field.label}" must be at most ${rules.maxLength} characters.`
          );
        }
        sanitized[key] = trimmed;
        break;
      }

      case 'email': {
        if (typeof value !== 'string' || !EMAIL_REGEX.test(value.trim())) {
          throw new BadRequestError(`"${field.label}" must be a valid email address.`);
        }
        sanitized[key] = value.trim().toLowerCase();
        break;
      }

      case 'phone': {
        if (typeof value !== 'string' || !PHONE_REGEX.test(value.trim())) {
          throw new BadRequestError(`"${field.label}" must be a valid phone number.`);
        }
        sanitized[key] = value.trim();
        break;
      }

      case 'number': {
        const num = Number(value);
        if (Number.isNaN(num)) {
          throw new BadRequestError(`"${field.label}" must be a valid number.`);
        }
        if (rules.min !== undefined && num < rules.min) {
          throw new BadRequestError(`"${field.label}" must be at least ${rules.min}.`);
        }
        if (rules.max !== undefined && num > rules.max) {
          throw new BadRequestError(`"${field.label}" must be at most ${rules.max}.`);
        }
        sanitized[key] = num;
        break;
      }

      case 'date': {
        if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
          throw new BadRequestError(`"${field.label}" must be a valid date.`);
        }
        sanitized[key] = value;
        break;
      }

      case 'dropdown':
      case 'radio': {
        const options = Array.isArray(field.options) ? field.options : [];
        if (typeof value !== 'string' || !options.includes(value)) {
          throw new BadRequestError(`Invalid option selected for "${field.label}".`);
        }
        sanitized[key] = value;
        break;
      }

      case 'checkbox': {
        const options = Array.isArray(field.options) ? field.options : [];
        if (!Array.isArray(value)) {
          throw new BadRequestError(`"${field.label}" must be a list of selected options.`);
        }
        const invalid = value.some((item) => !options.includes(item));
        if (invalid) {
          throw new BadRequestError(`Invalid option selected for "${field.label}".`);
        }
        sanitized[key] = value;
        break;
      }

      default:
        sanitized[key] = value;
    }
  }

  return sanitized;
}
