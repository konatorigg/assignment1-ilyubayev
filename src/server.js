const http = require('http');
const { route } = require('./router');
const { HttpError, sendJson } = require('./utils');
const { readAll } = require('./storage');

const port = process.env.PORT === undefined ? 3000 : Number(process.env.PORT);

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
  });
  try {
    await route(req, res);
  } catch (error) {
    if (res.headersSent || res.destroyed) return;
    if (error instanceof HttpError) {
      const body = { status: error.status, message: error.message };
      if (error.details) body.details = error.details;
      sendJson(res, error.status, { error: body });
    } else {
      console.error('Unexpected server error:', error.message);
      sendJson(res, 500, { error: { status: 500, message: 'Internal server error' } });
    }
  }
});

async function start() {
  // Create a missing data file at startup; resource requests can still
  // report 500 if storage is temporarily unavailable or malformed.
  try { await readAll(); }
  catch (error) { console.error('Storage initialization:', error.message); }
  server.listen(port, () => console.log('Server listening at http://localhost:' + server.address().port));
}

start();
