import {
  adminLoginService,
  getPlatformOverviewService,
  takedownEventService,
  toggleOrganizationStatusService,
} from '../service/admin.service.js';
import { getAuthCookieOptions } from '../utils/helper/jwt.helper.js';

export async function adminLoginController(req, res) {
  const { admin, token } = await adminLoginService(req.body);

  res.cookie('admin_token', token, getAuthCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Admin logged in successfully',
    data: { admin, token },
  });
}

export async function adminLogoutController(req, res) {
  res.clearCookie('admin_token', {
    httpOnly: true,
    sameSite: getAuthCookieOptions().sameSite,
    secure: getAuthCookieOptions().secure,
  });

  res.status(200).json({
    success: true,
    message: 'Admin logged out successfully',
  });
}

export async function adminOverviewController(req, res) {
  const data = await getPlatformOverviewService();

  res.status(200).json({
    success: true,
    message: 'Platform overview fetched successfully',
    data,
  });
}

export async function toggleOrganizationStatusController(req, res) {
  const organization = await toggleOrganizationStatusService(
    req.params.id,
    req.body.is_active
  );

  res.status(200).json({
    success: true,
    message: `Organization ${organization.is_active ? 'activated' : 'deactivated'} successfully`,
    data: organization,
  });
}

export async function takedownEventController(req, res) {
  const event = await takedownEventService(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Event taken down successfully',
    data: event,
  });
}
