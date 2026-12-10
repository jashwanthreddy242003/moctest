export async function onRequest({ request, env }) {
  const apiOrigin = env.API_ORIGIN;
  if (!apiOrigin) {
    return new Response('The API_ORIGIN environment variable is not configured.', {
      status: 500,
    });
  }

  let destination;
  try {
    const requestUrl = new URL(request.url);
    destination = new URL(`${requestUrl.pathname}${requestUrl.search}`, apiOrigin);
    if (!['http:', 'https:'].includes(destination.protocol)) {
      throw new Error('Unsupported API protocol.');
    }
  } catch {
    return new Response('The API_ORIGIN environment variable is invalid.', {
      status: 500,
    });
  }

  const headers = new Headers(request.headers);
  headers.delete('host');
  const init = {
    method: request.method,
    headers,
    redirect: 'manual',
  };
  if (!['GET', 'HEAD'].includes(request.method)) {
    init.body = request.body;
    if (request.body) {
      init.duplex = 'half';
    }
  }

  return fetch(new Request(destination, init));
}
