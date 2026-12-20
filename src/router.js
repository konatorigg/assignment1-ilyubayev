const handlers = require('./handlers');
const { sendJson, HttpError } = require('./utils');
const { URL } = require('url');

function methodNotAllowed(res, methods) {
  sendJson(res, 405, { error: { status: 405, message: 'Method not allowed' } },
    { Allow: methods.join(', ') });
}

async function route(req, res) {
  let url;
  try {
    url = new URL(req.url, 'http://localhost');
  } catch {
    throw new HttpError(400, 'Invalid request URL');
  }
  const { pathname } = url;
  const method = req.method;

  if (pathname === '/') {
    if (method === 'GET') return handlers.info(req, res);
    return methodNotAllowed(res, ['GET']);
  }

  if (pathname === handlers.base) {
    if (method === 'GET') return handlers.list(req, res, url);
    if (method === 'POST') return handlers.create(req, res);
    return methodNotAllowed(res, ['GET', 'POST']);
  }

  const parts = pathname.split('/');
  if (parts.length === 4 && parts[0] === '' &&
      '/' + parts[1] + '/' + parts[2] === handlers.base && parts[3]) {
    let id;
    try { id = decodeURIComponent(parts[3]); }
    catch { throw new HttpError(400, 'Invalid record ID'); }
    if (method === 'GET') return handlers.getOne(req, res, id);
    if (method === 'PUT') return handlers.update(req, res, id, false);
    if (method === 'PATCH') return handlers.update(req, res, id, true);
    if (method === 'DELETE') return handlers.remove(req, res, id);
    return methodNotAllowed(res, ['GET', 'PUT', 'PATCH', 'DELETE']);
  }

  throw new HttpError(404, 'Route not found');
}

module.exports = { route };
