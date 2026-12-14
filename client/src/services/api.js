const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
    });
  } catch (cause) {
    if (cause.name === 'AbortError') throw cause;
    throw new Error('CRISP API is unavailable. Start the server and check its MongoDB connection.', { cause });
  }

  if (response.status === 204) return null;
  let payload;
  try { payload = await response.json(); } catch { payload = null; }
  if (!response.ok || payload?.success === false) {
    const error = new Error(payload?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.errors = payload?.errors || [];
    throw error;
  }
  return payload?.data;
}

export const incidentsApi = {
  list: (params, signal) => request(`/incidents${params.toString() ? `?${params}` : ''}`, { signal }),
  stats: signal => request('/incidents/stats', { signal }),
  insights: signal => request('/incidents/insights', { signal }),
  similar: (input, signal) => request('/incidents/similar', { method: 'POST', body: JSON.stringify(input), signal }),
  get: (id, signal) => request(`/incidents/${id}`, { signal }),
  create: body => request('/incidents', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: id => request(`/incidents/${id}`, { method: 'DELETE' }),
  addNote: (id, note) => request(`/incidents/${id}/timeline`, { method: 'POST', body: JSON.stringify({ note }) })
};
