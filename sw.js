// Recibe los avisos de Lafken Chiloé. El aviso llega vacío y aquí se pide el texto.
var API = 'https://script.google.com/macros/s/AKfycbxmjL8erZqEcQN5KHtJ-_IcQHPaiB5YzfH4ZhQaRQcupsGfytFffgxN0tofA9dJw248MQ/exec';
var RESPALDO = { t: 'Hoy hay promoción en Lafken Chiloé', m: 'Todos los días tenemos promociones para usted. Escríbanos y pregunte por la de hoy.' };

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var texto = self.registration.pushManager.getSubscription().then(function (s) {
    return fetch(API, { method: 'POST', credentials: 'omit', body: JSON.stringify({ a: 'aviso', s: s ? s.endpoint : '' }) });
  }).then(function (r) { return r.json(); });
  // Si la respuesta demora o falla, se muestra el texto de respaldo.
  var espera = new Promise(function (listo) { setTimeout(listo, 10000); });
  e.waitUntil(Promise.race([texto, espera]).catch(function () {}).then(function (r) {
    var x = r && r.ok && r.t ? r : RESPALDO;
    return self.registration.showNotification(x.t, { body: x.m, icon: '/icono-aviso-192.png', badge: '/insignia-96.png', tag: 'lafken-promo', lang: 'es' });
  }));
});

// Al tocarlo solo se abre la tarjeta: sin chat, sin código del QR y sin sumar sello.
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (v) {
    return v.length ? v[0].focus() : self.clients.openWindow('/');
  }));
});
