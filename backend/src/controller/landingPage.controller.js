import {
  getLandingPageConfigService,
  updateLandingPageConfigService,
  uploadLandingPageMediaService,
} from '../service/landingPage.service.js';

export async function getLandingPageController(req, res) {
  const data = await getLandingPageConfigService(req.organization.id, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Landing page config fetched successfully',
    data,
  });
}

export async function updateLandingPageController(req, res) {
  const data = await updateLandingPageConfigService(
    req.organization.id,
    req.params.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: 'Landing page config saved successfully',
    data,
  });
}

export async function uploadLandingPageMediaController(req, res) {
  const data = await uploadLandingPageMediaService(
    req.organization.id,
    req.params.id,
    req.file
  );

  res.status(201).json({
    success: true,
    message: 'Landing page media uploaded successfully',
    data,
  });
}
