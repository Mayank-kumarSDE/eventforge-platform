import {
  getOrganizationProfileService,
  loginOrganizationService,
  signupOrganizationService,
} from '../service/auth.service.js';
import { getAuthCookieOptions } from '../utils/helper/jwt.helper.js';

export async function signupController(req, res) {
  const { organization, token } = await signupOrganizationService(req.body, req.file);

  res.cookie('token', token, getAuthCookieOptions());
  res.status(201).json({
    success: true,
    message: 'Organization registered successfully',
    data: {
      organization,
      token,
    },
  });
}

export async function loginController(req, res) {
  const { organization, token } = await loginOrganizationService(req.body);

  res.cookie('token', token, getAuthCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: {
      organization,
      token,
    },
  });
}

export async function logoutController(req, res) {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: getAuthCookieOptions().sameSite,
    secure: getAuthCookieOptions().secure,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
}

export async function getMeController(req, res) {
  const organization = await getOrganizationProfileService(req.organization.id);

  res.status(200).json({
    success: true,
    message: 'Organization profile fetched successfully',
    data: organization,
  });
}
