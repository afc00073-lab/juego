// Sala única: sirve index.html y hace de relé entre la pantalla principal y los móviles. Sin dependencias.
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

const PORT = Number(process.env.PORT) || 3001;
const KEY = process.env.HOST_KEY || randomBytes(9).toString('hex');
const page = () => readFileSync(new URL('./index.html', import.meta.url));
let host = null;            // conexión SSE de la pantalla principal
let state = null;           // última foto de la partida
const phones = new Map();   // respuesta SSE -> id secreto del móvil

const send = (res, data) => res.write(`data: ${JSON.stringify(data)}\n\n`);
const viewFor = id => state && { pub: state.pub, me: state.priv?.[id] ?? null };

function body(req, limit) {
  return new Promise((ok, fail) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { req.destroy(); fail(new Error('big')); } else chunks.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(chunks).toString() || '{}')); } catch (e) { fail(e); } });
  });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const isHost = url.searchParams.get('host') === KEY;
  try {
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      return res.end(page());
    }
    if (req.method === 'GET' && url.pathname === '/events') {
      if (!isHost && phones.size >= 40) { res.writeHead(429); return res.end(); }
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'x-accel-buffering': 'no' });
      res.write(':ok\n\n');
      const ping = setInterval(() => res.write(':p\n\n'), 15000);
      const id = String(url.searchParams.get('id') || '').slice(0, 40);
      if (isHost) { host?.end(); host = res; }
      else { phones.set(res, id); if (state) send(res, viewFor(id)); if (host) send(host, { id, type: 'hello' }); }
      req.on('close', () => { clearInterval(ping); phones.delete(res); if (host === res) host = null; });
      return;
    }
    if (req.method === 'POST' && url.pathname === '/state' && isHost) {
      state = await body(req, 6_000_000);
      for (const [r, id] of phones) send(r, viewFor(id));
      res.writeHead(204); return res.end();
    }
    if (req.method === 'POST' && url.pathname === '/msg') {
      const msg = await body(req, 700_000);
      if (host) send(host, msg);
      res.writeHead(host ? 204 : 503); return res.end();
    }
    res.writeHead(404); res.end();
  } catch { if (!res.headersSent) res.writeHead(400); res.end(); }
}).listen(PORT, () => {
  console.log(`\n  GRAN FIESTA en marcha\n  Pantalla principal:  http://localhost:${PORT}/?host=${KEY}\n  Móviles:             la misma dirección sin "?host=..."\n`);
});
