// =====================================================================
// serve.mjs — a tiny static web server for ScamShield Live.
//
// No dependencies. Serves the project folder so you can open the site
// in a browser, and so share.mjs can expose it through a tunnel.
//
//   node scripts/serve.mjs          -> http://localhost:8080
//   node scripts/serve.mjs 3000     -> http://localhost:3000
// =====================================================================

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The project root is the folder above /scripts.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json',
};

// Start the server. Returns a promise that resolves with the server.
export function startServer(port) {
  const server = http.createServer((req, res) => {
    let urlPath = decodeURIComponent(req.url.split('?')[0]);
    if (urlPath === '/') urlPath = '/index.html';

    const filePath = path.join(ROOT, urlPath);
    // Never serve anything outside the project folder (path traversal).
    if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
      res.end(data);
    });
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    // 0.0.0.0 so phones on the same Wi-Fi can reach it too.
    server.listen(port, '0.0.0.0', () => resolve(server));
  });
}

// When run directly (not imported), start and keep running.
const runDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (runDirectly) {
  const port = Number(process.argv[2]) || 8080;
  startServer(port).then(() => {
    console.log('\n  ScamShield Live is running:');
    console.log('    http://localhost:' + port);
    console.log('\n  Open that in your browser. Press Ctrl+C to stop.\n');
  }).catch((err) => {
    if (err.code === 'EADDRINUSE') {
      console.error('\n  Port ' + port + ' is already in use.');
      console.error('  Close the other program, or run:  node scripts/serve.mjs 3000\n');
    } else {
      console.error('Could not start server:', err.message);
    }
    process.exit(1);
  });
}
