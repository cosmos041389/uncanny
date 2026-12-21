// Tiny static server for local preview (no dependencies).
// Usage: npm run dev   →  http://localhost:5173
// Also keeps data/gallery.json in sync with the images/ folder.

import http from 'node:http';
import { createReadStream, watch } from 'node:fs';
import { sync, imageDir } from './sync.mjs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT) || 5173;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
};

http
  .createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let filePath = path.join(root, urlPath);
      if (!filePath.startsWith(root + path.sep) && filePath !== root) {
        res.writeHead(403).end();
        return;
      }
      let info = await stat(filePath).catch(() => null);
      if (info?.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
        info = await stat(filePath).catch(() => null);
      }
      if (!info?.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
        'Content-Length': info.size,
        'Cache-Control': 'no-cache',
      });
      createReadStream(filePath).pipe(res);
    } catch {
      res.writeHead(400).end();
    }
  })
  .listen(port, () => {
    console.log(`Uncanny → http://localhost:${port}`);
    console.log('images/ 폴더를 지켜보는 중입니다. 이미지를 넣거나 지우면 자동 반영됩니다. (종료: Ctrl+C)');
  });

// Auto-sync gallery.json on start and whenever images/ changes
const runSync = () => sync({ quiet: true }).catch((err) => console.error(`✖ ${err.message}`));
await runSync();

let timer;
watch(imageDir, () => {
  clearTimeout(timer);
  timer = setTimeout(runSync, 600); // wait until file copying settles
});
