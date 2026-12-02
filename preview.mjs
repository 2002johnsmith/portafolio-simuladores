import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';

const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  png: 'image/png',
  jpg: 'image/jpeg',
  mp4: 'video/mp4',
};
const pageFiles = new Set(['/index.html', '/styles.css', '/main.js', '/projects.js']);

export const server = createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
  const path = pathname === '/' ? '/index.html' : pathname;
  if (!pageFiles.has(path) && !/^\/assets\/[a-z0-9-]+\/[a-z0-9-]+\.(png|jpg|mp4)$/.test(path)) {
    response.writeHead(404).end();
    return;
  }

  const file = new URL(`.${path}`, import.meta.url);
  let size;
  try {
    size = (await stat(file)).size;
  } catch {
    response.writeHead(404).end();
    return;
  }

  let start = 0;
  let end = size - 1;
  const headers = {
    'Content-Type': types[path.split('.').pop()],
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-cache',
  };
  if (request.headers.range) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
    if (!range || (!range[1] && !range[2])) {
      response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
      return;
    }
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
    } else {
      start = Math.max(0, size - Number(range[2]));
    }
    if (end < start || start >= size) {
      response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
      return;
    }
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }

  headers['Content-Length'] = end - start + 1;
  response.writeHead(request.headers.range ? 206 : 200, headers);
  if (request.method === 'HEAD') return response.end();
  const stream = createReadStream(file, { start, end });
  stream.on('error', () => response.destroy());
  response.on('close', () => stream.destroy());
  stream.pipe(response);
});

server.listen(Number(process.env.PORT || 8000), '127.0.0.1', () => {
  console.log(`Portafolio: http://127.0.0.1:${server.address().port}`);
});
