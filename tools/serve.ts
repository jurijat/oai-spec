import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer, type ServerResponse } from 'node:http';
import path from 'node:path';

const ROOT = path.resolve('out');
const PORT = Number(process.env.PORT ?? 4173);
const BASE = process.env.BASE_PATH ?? '';
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

async function isFile(file: string): Promise<boolean> {
  try {
    return (await stat(file)).isFile();
  } catch {
    return false;
  }
}

async function resolve(
  pathname: string,
): Promise<{ file: string; status: number } | { redirect: string }> {
  const target = path.join(ROOT, decodeURIComponent(pathname));
  if (!target.startsWith(ROOT)) return { file: path.join(ROOT, '404.html'), status: 404 };
  if (await isFile(target)) return { file: target, status: 200 };
  if (await isFile(`${target}.html`)) return { file: `${target}.html`, status: 200 };
  if (await isFile(path.join(target, 'index.html'))) {
    if (!pathname.endsWith('/')) return { redirect: `${pathname}/` };
    return { file: path.join(target, 'index.html'), status: 200 };
  }
  return { file: path.join(ROOT, '404.html'), status: 404 };
}

function redirect(response: ServerResponse, location: string): void {
  response.writeHead(301, { Location: location });
  response.end();
}

createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  if (BASE && url.pathname === BASE) return redirect(response, `${BASE}/${url.search}`);
  const inside = !BASE || url.pathname.startsWith(`${BASE}/`);
  const result = inside
    ? await resolve(url.pathname.slice(BASE.length))
    : { file: path.join(ROOT, '404.html'), status: 404 };
  if ('redirect' in result) return redirect(response, BASE + result.redirect + url.search);
  const ext = path.extname(result.file);
  response.writeHead(result.status, {
    'Content-Type':
      TYPES[ext] ?? (ext ? 'application/octet-stream' : 'application/json; charset=utf-8'),
  });
  createReadStream(result.file).pipe(response);
}).listen(PORT, () => console.log(`serving out/ on http://localhost:${PORT}${BASE}/`));
