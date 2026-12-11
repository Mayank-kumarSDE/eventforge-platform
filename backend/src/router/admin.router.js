import express from 'express';
import {
  adminLoginController,
  adminLogoutController,
  adminOverviewController,
  takedownEventController,
  toggleOrganizationStatusController,
} from '../controller/admin.controller.js';
import { authenticateAdmin } from '../middleware/adminAuth.middleware.js';
import { validateRequestBody, validateRequestParams } from '../validators/index.js';
import { adminLoginSchema, toggleOrgStatusSchema } from '../validators/admin.validator.js';
import { eventIdParamSchema } from '../validators/event.validator.js';

const adminRouter = express.Router();

adminRouter.post('/login', validateRequestBody(adminLoginSchema), adminLoginController);
adminRouter.post('/logout', adminLogoutController);

adminRouter.use(authenticateAdmin);

adminRouter.get('/overview', adminOverviewController);
adminRouter.patch(
  '/organizations/:id/status',
  validateRequestParams(eventIdParamSchema),
  validateRequestBody(toggleOrgStatusSchema),
  toggleOrganizationStatusController
);
adminRouter.patch(
  '/events/:id/takedown',
  validateRequestParams(eventIdParamSchema),
  takedownEventController
);

export default adminRouter;
