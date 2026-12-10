import { apiClient } from './client';

export async function getDashboardApi() {
  const res = await apiClient.get('/dashboard');
  return res.data.data;
}

export async function listEventsApi(params = {}) {
  const res = await apiClient.get('/events', { params });
  return res.data.data;
}

export async function getEventByIdApi(id) {
  const res = await apiClient.get(`/events/${id}`);
  return res.data.data;
}

export async function createEventApi(formData) {
  const res = await apiClient.post('/events', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function updateEventApi(id, formData) {
  const res = await apiClient.patch(`/events/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function updateEventStatusApi(id, status) {
  const res = await apiClient.patch(`/events/${id}/status`, { status });
  return res.data.data;
}

// Module 4: Landing Page Builder
export async function getLandingPageApi(id) {
  const res = await apiClient.get(`/events/${id}/landing-page`);
  return res.data.data;
}

export async function updateLandingPageApi(id, config) {
  const res = await apiClient.put(`/events/${id}/landing-page`, config);
  return res.data.data;
}

export async function uploadLandingMediaApi(id, file) {
  const formData = new FormData();
  formData.append('image', file);
  const res = await apiClient.post(`/events/${id}/landing-page/media`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

// Module 5: Dynamic Form Builder
export async function getFormFieldsApi(id) {
  const res = await apiClient.get(`/events/${id}/form-fields`);
  return res.data.data;
}

export async function updateFormFieldsApi(id, fields) {
  const res = await apiClient.put(`/events/${id}/form-fields`, { fields });
  return res.data.data;
}

// Module 6: Ticket Categories & Capacity
export async function getTicketsApi(id) {
  const res = await apiClient.get(`/events/${id}/tickets`);
  return res.data.data;
}

export async function createTicketApi(id, payload) {
  const res = await apiClient.post(`/events/${id}/tickets`, payload);
  return res.data.data;
}

export async function updateTicketApi(id, ticketId, payload) {
  const res = await apiClient.patch(`/events/${id}/tickets/${ticketId}`, payload);
  return res.data.data;
}

export async function deleteTicketApi(id, ticketId) {
  const res = await apiClient.delete(`/events/${id}/tickets/${ticketId}`);
  return res.data;
}

export async function updateCapacityApi(id, maxRegistrations) {
  const res = await apiClient.patch(`/events/${id}/capacity`, {
    max_registrations: maxRegistrations,
  });
  return res.data.data;
}

// Module 9: Event Management Dashboard & Actions
export async function deleteEventApi(id) {
  const res = await apiClient.delete(`/events/${id}`);
  return res.data;
}

export async function getEventAnalyticsApi(id) {
  const res = await apiClient.get(`/events/${id}/analytics`);
  return res.data.data;
}

export async function getEventRegistrationsApi(id, params = {}) {
  const res = await apiClient.get(`/events/${id}/registrations`, { params });
  return res.data.data;
}

export async function exportEventRegistrationsCsvApi(id, params = {}) {
  const res = await apiClient.get(`/events/${id}/registrations/export`, {
    params,
    responseType: 'blob',
  });
  return res.data;
}
