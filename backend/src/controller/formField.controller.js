import {
  getEventFormFieldsService,
  updateEventFormFieldsService,
} from '../service/formField.service.js';

export async function getEventFormFieldsController(req, res) {
  const fields = await getEventFormFieldsService(req.organization.id, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Form fields fetched successfully',
    data: fields,
  });
}

export async function updateEventFormFieldsController(req, res) {
  const fields = await updateEventFormFieldsService(
    req.organization.id,
    req.params.id,
    req.body.fields
  );

  res.status(200).json({
    success: true,
    message: 'Form fields saved successfully',
    data: fields,
  });
}
