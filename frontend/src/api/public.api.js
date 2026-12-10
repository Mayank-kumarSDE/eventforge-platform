import { apiClient } from './client';

export async function getPublicEventApi(slug) {
  const res = await apiClient.get(`/public/events/${slug}`);
  return res.data.data;
}

export async function registerPublicEventApi(slug, payload) {
  const res = await apiClient.post(`/public/events/${slug}/register`, payload);
  return res.data.data;
}
