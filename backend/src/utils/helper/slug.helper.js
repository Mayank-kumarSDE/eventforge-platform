import crypto from 'node:crypto';

export function generateUniqueSlug(title) {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);

  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base || 'event'}-${suffix}`;
}
