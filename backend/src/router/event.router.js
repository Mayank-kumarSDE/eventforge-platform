import express from 'express';
import {
  createEventController,
  deleteEventController,
  getEventByIdController,
  listEventsController,
  updateEventController,
  updateEventStatusController,
} from '../controller/event.controller.js';
import {
  exportEventRegistrationsCsvController,
  getEventAnalyticsController,
  listEventRegistrationsController,
} from '../controller/eventManagement.controller.js';
import {
  getEventFormFieldsController,
  updateEventFormFieldsController,
} from '../controller/formField.controller.js';
import {
  getLandingPageController,
  updateLandingPageController,
  uploadLandingPageMediaController,
} from '../controller/landingPage.controller.js';
import {
  createTicketCategoryController,
  deleteTicketCategoryController,
  getTicketCategoriesController,
  updateEventCapacityController,
  updateTicketCategoryController,
} from '../controller/ticketCategory.controller.js';
import { authenticateOrganization } from '../middleware/auth.middleware.js';
import { createImageUpload } from '../middleware/upload.middleware.js';
import {
  validateRequestBody,
  validateRequestParams,
  validateRequestQuery,
} from '../validators/index.js';
import {
  createEventSchema,
  eventIdParamSchema,
  listEventRegistrationsQuerySchema,
  listEventsQuerySchema,
  updateEventSchema,
  updateEventStatusSchema,
} from '../validators/event.validator.js';
import { updateFormFieldsSchema } from '../validators/formField.validator.js';
import { updateLandingPageSchema } from '../validators/landingPage.validator.js';
import {
  createTicketCategorySchema,
  ticketCategoryParamSchema,
  updateEventCapacitySchema,
  updateTicketCategorySchema,
} from '../validators/ticketCategory.validator.js';

const eventRouter = express.Router();
const uploadEventMedia = createImageUpload('events').fields([
  { name: 'banner', maxCount: 1 },
  { name: 'logo', maxCount: 1 },
]);
const uploadLandingMedia = createImageUpload('landing').single('image');

eventRouter.use(authenticateOrganization);

eventRouter.post(
  '/',
  uploadEventMedia,
  validateRequestBody(createEventSchema),
  createEventController
);

eventRouter.get(
  '/',
  validateRequestQuery(listEventsQuerySchema),
  listEventsController
);

eventRouter.get(
  '/:id',
  validateRequestParams(eventIdParamSchema),
  getEventByIdController
);

eventRouter.patch(
  '/:id',
  validateRequestParams(eventIdParamSchema),
  uploadEventMedia,
  validateRequestBody(updateEventSchema),
  updateEventController
);

eventRouter.get(
  '/:id/landing-page',
  validateRequestParams(eventIdParamSchema),
  getLandingPageController
);

eventRouter.put(
  '/:id/landing-page',
  validateRequestParams(eventIdParamSchema),
  validateRequestBody(updateLandingPageSchema),
  updateLandingPageController
);

eventRouter.post(
  '/:id/landing-page/media',
  validateRequestParams(eventIdParamSchema),
  uploadLandingMedia,
  uploadLandingPageMediaController
);

eventRouter.get(
  '/:id/form-fields',
  validateRequestParams(eventIdParamSchema),
  getEventFormFieldsController
);

eventRouter.put(
  '/:id/form-fields',
  validateRequestParams(eventIdParamSchema),
  validateRequestBody(updateFormFieldsSchema),
  updateEventFormFieldsController
);

eventRouter.get(
  '/:id/tickets',
  validateRequestParams(eventIdParamSchema),
  getTicketCategoriesController
);

eventRouter.post(
  '/:id/tickets',
  validateRequestParams(eventIdParamSchema),
  validateRequestBody(createTicketCategorySchema),
  createTicketCategoryController
);

eventRouter.patch(
  '/:id/tickets/:ticketId',
  validateRequestParams(ticketCategoryParamSchema),
  validateRequestBody(updateTicketCategorySchema),
  updateTicketCategoryController
);

eventRouter.delete(
  '/:id/tickets/:ticketId',
  validateRequestParams(ticketCategoryParamSchema),
  deleteTicketCategoryController
);

eventRouter.patch(
  '/:id/capacity',
  validateRequestParams(eventIdParamSchema),
  validateRequestBody(updateEventCapacitySchema),
  updateEventCapacityController
);

eventRouter.patch(
  '/:id/status',
  validateRequestParams(eventIdParamSchema),
  validateRequestBody(updateEventStatusSchema),
  updateEventStatusController
);

eventRouter.delete(
  '/:id',
  validateRequestParams(eventIdParamSchema),
  deleteEventController
);

eventRouter.get(
  '/:id/analytics',
  validateRequestParams(eventIdParamSchema),
  getEventAnalyticsController
);

eventRouter.get(
  '/:id/registrations',
  validateRequestParams(eventIdParamSchema),
  validateRequestQuery(listEventRegistrationsQuerySchema),
  listEventRegistrationsController
);

eventRouter.get(
  '/:id/registrations/export',
  validateRequestParams(eventIdParamSchema),
  validateRequestQuery(listEventRegistrationsQuerySchema),
  exportEventRegistrationsCsvController
);

export default eventRouter;
