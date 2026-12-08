// Network only: never serve stale market data as current.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.mode !== 'navigate') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/pulse/')) return;
  e.respondWith(fetch(e.request).catch(() => new Response('<!doctype html><html lang="es"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MetisOps · Sin conexión</title><body style="font:18px system-ui;padding:2rem;background:#f5efe4;color:#172b33"><h1>MetisOps Pulse</h1><p>Sin conexión. Vuelve a conectarte para consultar datos actualizados.</p><a href="/pulse/">Reintentar</a></body></html>', {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});