import test from 'node:test';
import assert from 'node:assert/strict';
import { signupSchema, loginSchema } from '../src/validators/auth.validator.js';
import { createEventSchema } from '../src/validators/event.validator.js';
import { updateLandingPageSchema } from '../src/validators/landingPage.validator.js';
import { updateFormFieldsSchema } from '../src/validators/formField.validator.js';
import { createTicketCategorySchema } from '../src/validators/ticketCategory.validator.js';
import { registerParticipantSchema } from '../src/validators/public.validator.js';
import { adminLoginSchema } from '../src/validators/admin.validator.js';

test('auth validators: valid signup and invalid email rejection', () => {
  const valid = signupSchema.safeParse({
    name: 'CodeClub',
    email: 'Club@Example.com',
    phone: '+91 9876543210',
    password: 'password123',
  });
  assert.equal(valid.success, true);
  assert.equal(valid.data.email, 'club@example.com');

  const invalid = loginSchema.safeParse({ email: 'not-an-email', password: '' });
  assert.equal(invalid.success, false);
});

test('event validator: rejects end_time before start_time', () => {
  const result = createEventSchema.safeParse({
    title: 'TechFest 2026',
    description: 'Annual technology festival for developers and students.',
    category: 'Technology',
    event_date: '2026-12-25',
    start_time: '16:00',
    end_time: '10:00',
    mode: 'offline',
    venue: 'Main Auditorium',
    contact_info: 'events@codeclub.org',
  });
  assert.equal(result.success, false);
});

test('landing page validator: accepts modern & classic templates with valid hex colors', () => {
  const result = updateLandingPageSchema.safeParse({
    template: 'classic',
    theme: {
      primaryColor: '#4F46E5',
      backgroundColor: '#FFFFFF',
      textColor: '#111827',
      fontFamily: 'Inter',
    },
    hero: {
      heading: 'TechFest 2026',
      subheading: 'Build & Ship',
      highlights: ['Free Swag'],
    },
    sections: [
      { id: 'sec-1', type: 'about', title: 'About', enabled: true, data: { content: 'Hello' } },
    ],
  });
  assert.equal(result.success, true);
});

test('form field validator: requires options for dropdown/radio/checkbox', () => {
  const missingOptions = updateFormFieldsSchema.safeParse({
    fields: [{ label: 'Year', field_type: 'dropdown', is_required: true }],
  });
  assert.equal(missingOptions.success, false);

  const withOptions = updateFormFieldsSchema.safeParse({
    fields: [
      {
        label: 'Year',
        field_type: 'dropdown',
        is_required: true,
        options: ['1st', '2nd'],
      },
    ],
  });
  assert.equal(withOptions.success, true);
});

test('ticket category validator: rejects reg_end before reg_start', () => {
  const result = createTicketCategorySchema.safeParse({
    name: 'VIP Pass',
    quantity: 25,
    reg_start: '2026-12-20T10:00:00.000Z',
    reg_end: '2026-12-19T10:00:00.000Z',
  });
  assert.equal(result.success, false);
});

test('public registration & admin login validators', () => {
  const reg = registerParticipantSchema.safeParse({
    ticket_category_id: 1,
    participant_name: 'Rahul Sharma',
    participant_email: 'rahul@example.com',
    form_responses: { college: 'NIT' },
  });
  assert.equal(reg.success, true);

  const admin = adminLoginSchema.safeParse({
    email: 'admin@addonevents.local',
    password: 'secret',
  });
  assert.equal(admin.success, true);
});
