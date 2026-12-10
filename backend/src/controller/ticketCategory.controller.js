import {
  createTicketCategoryService,
  deleteTicketCategoryService,
  getEventTicketCategoriesService,
  updateEventCapacityService,
  updateTicketCategoryService,
} from '../service/ticketCategory.service.js';

export async function getTicketCategoriesController(req, res) {
  const data = await getEventTicketCategoriesService(req.organization.id, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Ticket categories fetched successfully',
    data,
  });
}

export async function createTicketCategoryController(req, res) {
  const ticket = await createTicketCategoryService(
    req.organization.id,
    req.params.id,
    req.body
  );

  res.status(201).json({
    success: true,
    message: 'Ticket category created successfully',
    data: ticket,
  });
}

export async function updateTicketCategoryController(req, res) {
  const ticket = await updateTicketCategoryService(
    req.organization.id,
    req.params.id,
    req.params.ticketId,
    req.body
  );

  res.status(200).json({
    success: true,
    message: 'Ticket category updated successfully',
    data: ticket,
  });
}

export async function deleteTicketCategoryController(req, res) {
  await deleteTicketCategoryService(
    req.organization.id,
    req.params.id,
    req.params.ticketId
  );

  res.status(200).json({
    success: true,
    message: 'Ticket category deleted successfully',
  });
}

export async function updateEventCapacityController(req, res) {
  const data = await updateEventCapacityService(
    req.organization.id,
    req.params.id,
    req.body.max_registrations
  );

  res.status(200).json({
    success: true,
    message: 'Event capacity updated successfully',
    data,
  });
}
