import { apiClient } from './client';

export async function signupApi(formData) {
  const res = await apiClient.post('/auth/signup', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function loginApi(payload) {
  const res = await apiClient.post('/auth/login', payload);
  return res.data.data;
}

export async function logoutApi() {
  const res = await apiClient.post('/auth/logout');
  return res.data;
}

export async function getMeApi() {
  const res = await apiClient.get('/auth/me');
  return res.data.data;
}
