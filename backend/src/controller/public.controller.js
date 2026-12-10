import {
  getPublicEventBySlugService,
  registerForEventService,
} from '../service/public.service.js';

export async function getPublicEventController(req, res) {
  const data = await getPublicEventBySlugService(req.params.slug);

  res.status(200).json({
    success: true,
    message: 'Public event details fetched successfully',
    data,
  });
}

export async function registerForEventController(req, res) {
  const data = await registerForEventService(req.params.slug, req.body);

  res.status(201).json({
    success: true,
    message: 'Registration completed successfully',
    data,
  });
}
