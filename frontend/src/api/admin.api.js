import { apiClient } from './client';

export async function adminLoginApi(payload) {
  const res = await apiClient.post('/admin/login', payload);
  return res.data.data;
}

export async function adminLogoutApi() {
  const res = await apiClient.post('/admin/logout');
  return res.data;
}

export async function getAdminOverviewApi() {
  const res = await apiClient.get('/admin/overview');
  return res.data.data;
}

export async function toggleOrgStatusApi(orgId, isActive) {
  const res = await apiClient.patch(`/admin/organizations/${orgId}/status`, {
    is_active: isActive,
  });
  return res.data.data;
}

export async function takedownEventApi(eventId) {
  const res = await apiClient.patch(`/admin/events/${eventId}/takedown`);
  return res.data.data;
}
