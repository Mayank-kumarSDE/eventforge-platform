import {
  exportEventRegistrationsCsvService,
  getEventAnalyticsService,
  listEventRegistrationsService,
} from '../service/eventManagement.service.js';

export async function getEventAnalyticsController(req, res) {
  const data = await getEventAnalyticsService(req.organization.id, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Event analytics fetched successfully',
    data,
  });
}

export async function listEventRegistrationsController(req, res) {
  const data = await listEventRegistrationsService(
    req.organization.id,
    req.params.id,
    req.query
  );

  res.status(200).json({
    success: true,
    message: 'Event registrations fetched successfully',
    data,
  });
}

export async function exportEventRegistrationsCsvController(req, res) {
  const { filename, csvContent } = await exportEventRegistrationsCsvService(
    req.organization.id,
    req.params.id,
    req.query
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.status(200).send(csvContent);
}
