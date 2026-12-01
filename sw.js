// Service worker do painel: recebe os avisos de pedido novo, mesmo com o celular bloqueado
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Novo pedido', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Novo pedido', {
    body: d.body || 'Abra o painel para ver.',
    tag: d.tag || 'pedido',
    renotify: true,
    requireInteraction: true,
    icon: '/img/icone-192.png',
    badge: '/img/icone-192.png',
    vibrate: [300, 120, 300, 120, 600],
    data: { url: d.url || '/painel.html#pedidos' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/painel.html#pedidos', self.location.origin).href;
  e.waitUntil((async () => {
    const abas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of abas) {
      if (c.url.includes('/painel')) { await c.focus(); try { await c.navigate(url); } catch (err) {} return; }
    }
    await self.clients.openWindow(url);
  })());
});
