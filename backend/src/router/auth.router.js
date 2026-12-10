import express from 'express';
import {
  getMeController,
  loginController,
  logoutController,
  signupController,
} from '../controller/auth.controller.js';
import { authenticateOrganization } from '../middleware/auth.middleware.js';
import { createImageUpload } from '../middleware/upload.middleware.js';
import { validateRequestBody } from '../validators/index.js';
import { loginSchema, signupSchema } from '../validators/auth.validator.js';

const authRouter = express.Router();
const uploadLogo = createImageUpload('logos');

authRouter.post(
  '/signup',
  uploadLogo.single('logo'),
  validateRequestBody(signupSchema),
  signupController
);

authRouter.post('/login', validateRequestBody(loginSchema), loginController);
authRouter.post('/logout', logoutController);
authRouter.get('/me', authenticateOrganization, getMeController);

export default authRouter;
