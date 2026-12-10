import {
  createEventService,
  deleteOrganizationEventService,
  getOrganizationEventByIdService,
  listOrganizationEventsService,
  updateEventStatusService,
  updateOrganizationEventService,
} from '../service/event.service.js';

export async function createEventController(req, res) {
  const event = await createEventService(req.organization.id, req.body, req.files);

  res.status(201).json({
    success: true,
    message: 'Event created successfully',
    data: event,
  });
}

export async function listEventsController(req, res) {
  const events = await listOrganizationEventsService(req.organization.id, req.query);

  res.status(200).json({
    success: true,
    message: 'Events fetched successfully',
    data: events,
  });
}

export async function getEventByIdController(req, res) {
  const event = await getOrganizationEventByIdService(req.organization.id, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Event fetched successfully',
    data: event,
  });
}

export async function updateEventController(req, res) {
  const event = await updateOrganizationEventService(
    req.organization.id,
    req.params.id,
    req.body,
    req.files
  );

  res.status(200).json({
    success: true,
    message: 'Event updated successfully',
    data: event,
  });
}

export async function updateEventStatusController(req, res) {
  const event = await updateEventStatusService(
    req.organization.id,
    req.params.id,
    req.body.status
  );

  res.status(200).json({
    success: true,
    message: `Event status updated to ${event.status}`,
    data: event,
  });
}

export async function deleteEventController(req, res) {
  await deleteOrganizationEventService(req.organization.id, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Event deleted successfully',
  });
}
