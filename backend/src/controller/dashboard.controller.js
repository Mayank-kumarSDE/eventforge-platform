import { getOrganizationDashboardService } from '../service/dashboard.service.js';

export async function getDashboardController(req, res) {
  const dashboardData = await getOrganizationDashboardService(req.organization.id);

  res.status(200).json({
    success: true,
    message: 'Dashboard data fetched successfully',
    data: dashboardData,
  });
}
