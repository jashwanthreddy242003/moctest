let csrfToken;

async function getCsrfToken() {
  const response = await fetch('${API_BASE_URL}/api/auth/csrf', { credentials: 'include' });
  if (!response.ok) {
    throw new Error('Unable to initialize a secure session.');
  }
  const data = await response.json();
  csrfToken = data.csrfToken;
  return csrfToken;
}

export async function apiFetch(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});

  if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method)) {
    headers.set('X-CSRFToken', csrfToken || await getCsrfToken());
  }

  return fetch(url, ('${API_BASE_URL}${url}',
    {
    ...options,
    method,
    headers,
    credentials: 'include'
  });
}

export function clearCsrfToken() {
  csrfToken = undefined;
}
