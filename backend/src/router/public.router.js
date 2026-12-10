import express from 'express';
import {
  getPublicEventController,
  registerForEventController,
} from '../controller/public.controller.js';
import { validateRequestBody, validateRequestParams } from '../validators/index.js';
import {
  registerParticipantSchema,
  slugParamSchema,
} from '../validators/public.validator.js';

const publicRouter = express.Router();

publicRouter.get(
  '/events/:slug',
  validateRequestParams(slugParamSchema),
  getPublicEventController
);

publicRouter.post(
  '/events/:slug/register',
  validateRequestParams(slugParamSchema),
  validateRequestBody(registerParticipantSchema),
  registerForEventController
);

export default publicRouter;
