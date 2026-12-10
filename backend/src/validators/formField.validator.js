import { z } from 'zod';

const FIELD_TYPES = [
  'short_text',
  'long_text',
  'email',
  'phone',
  'number',
  'dropdown',
  'radio',
  'checkbox',
  'date',
];

const OPTION_FIELD_TYPES = new Set(['dropdown', 'radio', 'checkbox']);

const validationRulesSchema = z
  .object({
    minLength: z.number().int().min(0).optional(),
    maxLength: z.number().int().positive().optional(),
    min: z.number().optional(),
    max: z.number().optional(),
  })
  .optional()
  .nullable();

const formFieldItemSchema = z
  .object({
    label: z
      .string({ required_error: 'Field label is required' })
      .trim()
      .min(1, 'Field label is required')
      .max(150, 'Field label must be at most 150 characters'),
    field_key: z
      .string()
      .trim()
      .regex(/^[a-z0-9_]+$/, 'field_key can only contain lowercase letters, numbers, and underscores')
      .max(100)
      .optional(),
    field_type: z.enum(FIELD_TYPES),
    is_required: z.boolean().default(false),
    options: z.array(z.string().trim().min(1).max(150)).max(50).optional().nullable(),
    validation_rules: validationRulesSchema,
    sort_order: z.number().int().min(0).optional(),
  })
  .superRefine((field, ctx) => {
    if (OPTION_FIELD_TYPES.has(field.field_type)) {
      if (!field.options || field.options.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: `Options are required for ${field.field_type} fields`,
        });
      }
    }
  });

export const updateFormFieldsSchema = z.object({
  fields: z.array(formFieldItemSchema).max(50, 'Maximum 50 fields allowed per event'),
});
