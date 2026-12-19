export class ApiError extends Error {
  constructor(message, issues = []) {
    super(message);
    this.issues = issues;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers }
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the server. Check your connection and try again.');
  }
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(body?.error || 'The request could not be completed.', body?.issues);
  return body;
}

export const api = {
  list: signal => request('/lots', { signal }),
  create: input => request('/lots', { method: 'POST', body: JSON.stringify(input) }),
  update: (id, input) => request(`/lots/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  consume: (id, amount) => request(`/lots/${id}/consume`, { method: 'POST', body: JSON.stringify({ amount }) }),
  remove: id => request(`/lots/${id}`, { method: 'DELETE' })
};
