import { z } from 'zod';

const SECTION_TYPES = [
  'about',
  'schedule',
  'speakers',
  'sponsors',
  'venue',
  'faqs',
  'contact',
];

const hexColorRegex = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

const sectionSchema = z.object({
  id: z.string().trim().min(1, 'Section id is required').max(80),
  type: z.enum(SECTION_TYPES),
  title: z.string().trim().min(1, 'Section title is required').max(150),
  enabled: z.boolean().default(true),
  data: z.record(z.string(), z.any()).default({}),
});

export const updateLandingPageSchema = z.object({
  template: z.enum(['modern', 'classic']).default('modern'),
  theme: z.object({
    primaryColor: z.string().regex(hexColorRegex, 'Invalid hex color').default('#4F46E5'),
    backgroundColor: z.string().regex(hexColorRegex, 'Invalid hex color').default('#FFFFFF'),
    textColor: z.string().regex(hexColorRegex, 'Invalid hex color').default('#111827'),
    fontFamily: z.string().trim().min(1).max(80).default('Inter'),
  }),
  hero: z.object({
    heading: z.string().trim().min(1, 'Hero heading is required').max(200),
    subheading: z.string().trim().max(300).optional().default(''),
    bannerUrl: z.string().trim().max(500).optional().default(''),
    highlights: z.array(z.string().trim().min(1).max(150)).max(10).default([]),
  }),
  sections: z.array(sectionSchema).max(30),
});
