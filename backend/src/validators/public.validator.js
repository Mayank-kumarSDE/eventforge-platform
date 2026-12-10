import { z } from 'zod';

export const slugParamSchema = z.object({
  slug: z
    .string({ required_error: 'Event slug is required' })
    .trim()
    .min(2)
    .max(220),
});

export const registerParticipantSchema = z.object({
  ticket_category_id: z.coerce
    .number({ required_error: 'Ticket category is required' })
    .int()
    .positive('Invalid ticket category ID'),
  participant_name: z
    .string({ required_error: 'Participant name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(150, 'Name must be at most 150 characters'),
  participant_email: z
    .string({ required_error: 'Participant email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
  participant_phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, 'Please provide a valid phone number')
    .optional()
    .nullable(),
  form_responses: z.record(z.string(), z.any()).default({}),
});
