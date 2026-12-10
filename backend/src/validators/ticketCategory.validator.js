import { z } from 'zod';

const isoDateTimeField = z
  .string()
  .datetime({ message: 'Must be a valid ISO datetime string' })
  .optional()
  .nullable();

export const createTicketCategorySchema = z
  .object({
    name: z
      .string({ required_error: 'Ticket category name is required' })
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be at most 100 characters'),
    description: z
      .string()
      .trim()
      .max(255, 'Description must be at most 255 characters')
      .optional()
      .nullable(),
    quantity: z.coerce
      .number({ required_error: 'Quantity is required' })
      .int()
      .positive('Quantity must be at least 1'),
    reg_start: isoDateTimeField,
    reg_end: isoDateTimeField,
  })
  .refine(
    (data) => {
      if (data.reg_start && data.reg_end) {
        return new Date(data.reg_end) > new Date(data.reg_start);
      }
      return true;
    },
    {
      message: 'Registration end date must be after start date',
      path: ['reg_end'],
    }
  );

export const updateTicketCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().max(255).optional().nullable(),
    quantity: z.coerce.number().int().positive('Quantity must be at least 1').optional(),
    reg_start: isoDateTimeField,
    reg_end: isoDateTimeField,
  })
  .refine(
    (data) => {
      if (data.reg_start && data.reg_end) {
        return new Date(data.reg_end) > new Date(data.reg_start);
      }
      return true;
    },
    {
      message: 'Registration end date must be after start date',
      path: ['reg_end'],
    }
  );

export const ticketCategoryParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid event ID'),
  ticketId: z.coerce.number().int().positive('Invalid ticket category ID'),
});

export const updateEventCapacitySchema = z.object({
  max_registrations: z.union([
    z.coerce.number().int().positive('Max registrations must be at least 1'),
    z.null(),
  ]),
});
