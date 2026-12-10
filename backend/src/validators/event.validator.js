import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const createEventSchema = z
  .object({
    title: z
      .string({ required_error: 'Event title is required' })
      .trim()
      .min(3, 'Event title must be at least 3 characters')
      .max(200, 'Event title must be at most 200 characters'),
    description: z
      .string({ required_error: 'Description is required' })
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(10000, 'Description is too long'),
    category: z
      .string({ required_error: 'Category is required' })
      .trim()
      .min(2, 'Category must be at least 2 characters')
      .max(100, 'Category must be at most 100 characters'),
    event_date: z
      .string({ required_error: 'Event date is required' })
      .regex(dateRegex, 'Event date must be in YYYY-MM-DD format'),
    start_time: z
      .string({ required_error: 'Start time is required' })
      .regex(timeRegex, 'Start time must be in HH:MM or HH:MM:SS format'),
    end_time: z
      .string({ required_error: 'End time is required' })
      .regex(timeRegex, 'End time must be in HH:MM or HH:MM:SS format'),
    mode: z.enum(['online', 'offline']).default('offline'),
    venue: z
      .string({ required_error: 'Venue or meeting link is required' })
      .trim()
      .min(2, 'Venue must be at least 2 characters')
      .max(255, 'Venue must be at most 255 characters'),
    organizer_details: z
      .string()
      .trim()
      .max(2000, 'Organizer details are too long')
      .optional(),
    contact_info: z
      .string({ required_error: 'Contact information is required' })
      .trim()
      .min(3, 'Contact information is required')
      .max(255, 'Contact information must be at most 255 characters'),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: 'End time must be after start time',
    path: ['end_time'],
  });

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(3).max(200).optional(),
    description: z.string().trim().min(10).max(10000).optional(),
    category: z.string().trim().min(2).max(100).optional(),
    event_date: z.string().regex(dateRegex, 'Event date must be YYYY-MM-DD').optional(),
    start_time: z.string().regex(timeRegex, 'Start time must be HH:MM or HH:MM:SS').optional(),
    end_time: z.string().regex(timeRegex, 'End time must be HH:MM or HH:MM:SS').optional(),
    mode: z.enum(['online', 'offline']).optional(),
    venue: z.string().trim().min(2).max(255).optional(),
    organizer_details: z.string().trim().max(2000).optional(),
    contact_info: z.string().trim().min(3).max(255).optional(),
  })
  .refine(
    (data) => {
      if (data.start_time && data.end_time) {
        return data.end_time > data.start_time;
      }
      return true;
    },
    {
      message: 'End time must be after start time',
      path: ['end_time'],
    }
  );

export const eventIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid event ID'),
});

export const listEventsQuerySchema = z.object({
  status: z.enum(['draft', 'published', 'closed', 'cancelled']).optional(),
  search: z.string().trim().max(100).optional(),
});

export const updateEventStatusSchema = z.object({
  status: z.enum(['draft', 'published', 'closed', 'cancelled']),
});

export const listEventRegistrationsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  ticket_category_id: z.coerce.number().int().positive().optional(),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid start_date (YYYY-MM-DD)').optional(),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid end_date (YYYY-MM-DD)').optional(),
});
