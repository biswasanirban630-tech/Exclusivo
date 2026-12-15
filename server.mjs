import http from 'node:http';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import healthHandler from './api/health.js';
import gamesHandler from './api/games.js';
import ratingsHandler from './api/ratings.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = existsSync(path.join(__dirname, 'public'))
  ? path.normalize(path.join(__dirname, 'public'))
  : path.normalize(path.join(process.cwd(), 'public'));
const PORT = Number(process.env.PORT) || 4173;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function enhanceResponse(res) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res;
  }
  let statusCode = 200;
  res.status = (code) => {
    statusCode = code;
    return res;
  };
  res.json = (payload) => {
    res.writeHead(statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache'
    });
    res.end(JSON.stringify(payload));
  };
  return res;
}

export default async function handler(req, res) {
  try {
    const reqUrl = new URL(req.url || '/', `http://${req.headers?.host || 'localhost'}`);
    const pathname = reqUrl.pathname;

    if (pathname === '/api/health') {
      return healthHandler(req, enhanceResponse(res));
    }
    if (pathname === '/api/games') {
      return gamesHandler(req, enhanceResponse(res));
    }
    if (pathname === '/api/ratings') {
      req.query = Object.fromEntries(reqUrl.searchParams.entries());
      return await ratingsHandler(req, enhanceResponse(res));
    }

    let relPath = decodeURIComponent(pathname);
    if (relPath === '/') relPath = '/index.html';

    const resolvedPath = path.normalize(path.join(PUBLIC_DIR, relPath));
    if (!resolvedPath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    const stat = await fs.stat(resolvedPath).catch(() => null);
    const targetFile = stat && stat.isDirectory() ? path.join(resolvedPath, 'index.html') : resolvedPath;
    const content = await fs.readFile(targetFile);
    const ext = path.extname(targetFile).toLowerCase();

    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
}

if (!process.env.VERCEL) {
  const server = http.createServer(handler);
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Gaming Exclusive Tracker running at http://127.0.0.1:${PORT}`);
  });
}
