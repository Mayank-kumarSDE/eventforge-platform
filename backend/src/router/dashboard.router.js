import express from 'express';
import { getDashboardController } from '../controller/dashboard.controller.js';
import { authenticateOrganization } from '../middleware/auth.middleware.js';

const dashboardRouter = express.Router();

dashboardRouter.get('/', authenticateOrganization, getDashboardController);

export default dashboardRouter;
