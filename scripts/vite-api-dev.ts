import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, ViteDevServer } from 'vite';

/**
 * Hanya untuk `npm run dev` di laptop.
 * Di Vercel, file di folder api/ otomatis jadi Vercel Functions.
 * Saat dev lokal, Vite tidak tahu folder api/, jadi plugin ini meneruskan
 * permintaan /api/... ke file yang sesuai (termasuk rute dinamis seperti [id].ts).
 */
function resolveApiFile(root: string, pathname: string): string | null {
  const segments = pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  if (segments.some((s) => s.startsWith('_') || s.includes('..'))) return null;
  const apiDir = path.join(root, 'api');
  const direct = path.join(apiDir, ...segments);
  for (const candidate of [`${direct}.ts`, path.join(direct, 'index.ts')]) {
    if (fs.existsSync(candidate)) return candidate;
  }
  if (segments.length === 0) return null;
  const parent = path.join(apiDir, ...segments.slice(0, -1));
  if (!fs.existsSync(parent)) return null;
  const dynamic = fs.readdirSync(parent).find((f) => /^\[[^\]]+\]\.ts$/.test(f));
  return dynamic ? path.join(parent, dynamic) : null;
}

async function readBody(req: NodeJS.ReadableStream): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk as Buffer));
  return Buffer.concat(chunks);
}

export function apiDevServer(): Plugin {
  return {
    name: 'paskal-api-dev',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) return next();
        const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`);
        const sendJson = (status: number, data: unknown) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(data));
        };
        try {
          const file = resolveApiFile(server.config.root, url.pathname);
          if (!file) return sendJson(404, { error: 'Endpoint API tidak ditemukan.' });
          const mod = (await server.ssrLoadModule(file)) as Record<string, unknown>;
          const method = (req.method ?? 'GET').toUpperCase();
          const handler = mod[method];
          if (typeof handler !== 'function') return sendJson(405, { error: 'Metode tidak didukung.' });

          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') headers.set(key, value);
            else if (Array.isArray(value)) headers.set(key, value.join(', '));
          }
          const body = method === 'GET' || method === 'HEAD' ? undefined : await readBody(req);
          const response: Response = await handler(
            new Request(url, { method, headers, body: body && body.length ? new Uint8Array(body) : undefined })
          );

          res.statusCode = response.status;
          response.headers.forEach((value, key) => {
            if (key.toLowerCase() !== 'set-cookie') res.setHeader(key, value);
          });
          const cookies = response.headers.getSetCookie();
          if (cookies.length) res.setHeader('Set-Cookie', cookies);
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (err) {
          server.config.logger.error(`[api] ${String(err)}`);
          sendJson(500, { error: 'Terjadi kesalahan di server lokal.' });
        }
      });
    },
  };
}
