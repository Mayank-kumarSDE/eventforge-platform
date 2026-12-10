import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { v4 as uuidV4 } from 'uuid';
import { BadRequestError } from '../utils/errors/app.error.js';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const createImageUpload = (subFolder = 'general') => {
  const uploadDir = path.resolve('uploads', subFolder);
  fs.mkdirSync(uploadDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.png';
      cb(null, `${uuidV4()}${ext}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      cb(new BadRequestError('Only JPEG, PNG, WEBP, or GIF images are allowed.'));
      return;
    }
    cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 },
  });
};
