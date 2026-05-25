const express = require('express');
const next = require('next');

const port = parseInt(process.env.PORT, 10) || 3000;
const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = express();

  // Example health endpoint on the Express server
  server.get('/health', (req, res) => res.json({ status: 'ok' }));

  // Let Next handle all /api routes (or you can implement custom handlers here)
  server.all('/api/*', (req, res) => handle(req, res));

  // Default catch-all handler to allow Next.js to handle all other routes
  server.all('*', (req, res) => handle(req, res));

  server.listen(port, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://localhost:${port}`);
  });
}).catch((err) => {
  console.error(err);
  process.exit(1);
});

