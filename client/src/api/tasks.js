import { request } from './request.js';

export function getTasks({ status, course, page, limit } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (course) params.set('course', course);
  if (page !== undefined) params.set('page', String(page));
  if (limit !== undefined) params.set('limit', String(limit));

  const query = params.toString();
  return request(query ? `/api/tasks?${query}` : '/api/tasks');
}

export function getTask(id) {
  return request(`/api/tasks/${encodeURIComponent(id)}`);
}

export function createTask(payload) {
  return request('/api/tasks', {
    method: 'POST',
    body: payload,
  });
}

export function updateTask(id, payload) {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteTask(id) {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
