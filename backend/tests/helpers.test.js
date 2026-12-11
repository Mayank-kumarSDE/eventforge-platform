import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDynamicFormResponses } from '../src/utils/helper/dynamicForm.helper.js';
import { buildDefaultLandingPageConfig } from '../src/utils/helper/landingPage.helper.js';
import { generateUniqueSlug } from '../src/utils/helper/slug.helper.js';
import { signAuthToken, verifyAuthToken } from '../src/utils/helper/jwt.helper.js';
import { formatTicketCategory } from '../src/service/ticketCategory.service.js';
import { BadRequestError } from '../src/utils/errors/app.error.js';

test('dynamicForm helper: validates required, email, number range, and checkbox options', () => {
  const fields = [
    { label: 'College', field_key: 'college', field_type: 'short_text', is_required: true, validation_rules: { minLength: 2 } },
    { label: 'Age', field_key: 'age', field_type: 'number', is_required: false, validation_rules: { min: 16, max: 60 } },
    { label: 'Tracks', field_key: 'tracks', field_type: 'checkbox', is_required: true, options: ['AI', 'Web'] },
  ];

  const valid = validateDynamicFormResponses(fields, {
    college: 'NIT Delhi',
    age: '21',
    tracks: ['AI'],
  });
  assert.deepEqual(valid, { college: 'NIT Delhi', age: 21, tracks: ['AI'] });

  assert.throws(
    () => validateDynamicFormResponses(fields, { college: 'NIT', age: 12, tracks: ['AI'] }),
    BadRequestError
  );

  assert.throws(
    () => validateDynamicFormResponses(fields, { college: 'NIT', tracks: ['InvalidTrack'] }),
    BadRequestError
  );
});

test('landingPage helper: generates default config with 7 sections', () => {
  const config = buildDefaultLandingPageConfig({
    title: 'Hackathon',
    category: 'Tech',
    mode: 'offline',
    venue: 'Hall A',
    description: '24 hour coding',
    contact_info: 'hi@club.org',
    banner_url: '/uploads/events/b.png',
  });

  assert.equal(config.template, 'modern');
  assert.equal(config.hero.heading, 'Hackathon');
  assert.equal(config.sections.length, 7);
});

test('slug helper: generates URL-safe unique slugs', () => {
  const s1 = generateUniqueSlug('TechFest 2026!');
  const s2 = generateUniqueSlug('TechFest 2026!');
  assert.match(s1, /^techfest-2026-[a-f0-9]{6}$/);
  assert.notEqual(s1, s2);
});

test('jwt helper: signs and verifies token payload', () => {
  const token = signAuthToken({ organizationId: 42, email: 'org@test.com' });
  const decoded = verifyAuthToken(token);
  assert.equal(decoded.organizationId, 42);
  assert.equal(decoded.email, 'org@test.com');
});

test('ticketCategory: computes remaining_seats and stops registration when sold out or expired', () => {
  const open = formatTicketCategory({
    id: 1,
    quantity: 50,
    registered_count: 20,
    reg_start: null,
    reg_end: null,
  });
  assert.equal(open.remaining_seats, 30);
  assert.equal(open.is_registration_open, true);

  const soldOut = formatTicketCategory({
    id: 2,
    quantity: 10,
    registered_count: 10,
    reg_start: null,
    reg_end: null,
  });
  assert.equal(soldOut.remaining_seats, 0);
  assert.equal(soldOut.is_registration_open, false);

  const expired = formatTicketCategory({
    id: 3,
    quantity: 10,
    registered_count: 2,
    reg_start: null,
    reg_end: '2020-01-01T00:00:00.000Z',
  });
  assert.equal(expired.is_registration_open, false);

  const notStarted = formatTicketCategory({
    id: 4,
    quantity: 10,
    registered_count: 0,
    reg_start: '2099-01-01T00:00:00.000Z',
    reg_end: null,
  });
  assert.equal(notStarted.is_registration_open, false);
});
