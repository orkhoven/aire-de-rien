'use strict';

// Incrementer la version lors d'une modification des fichiers mis en cache.
const CACHE_PREFIX = 'air-de-rien-shell-';
const CACHE = CACHE_PREFIX + 'v1';
const BASE = new URL(self.registration.scope);
const ENTRY = new URL('index.html', BASE).href;
const SHELL = [
  ENTRY,
  ...['pwa.js', 'manifest.webmanifest', 'icons/icon-192.png',
      'icons/icon-512.png', 'icons/maskable-512.png'].map(path => new URL(path, BASE).href)
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Force la récupération de la version publiée, pas du cache HTTP.
    await cache.addAll(SHELL.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;

  const navigation = request.mode === 'navigate' &&
    (url.pathname === BASE.pathname || url.pathname === new URL(ENTRY).pathname);
  const shellAsset = SHELL.includes(url.href);
  if (!navigation && !shellAsset) return;

  // Réseau prioritaire : les mises à jour restent disponibles. Les flux radio,
  // les podcasts, les cartes et les API externes ne sont jamais mis en cache.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = navigation ? ENTRY : url.href;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') {
        try { await cache.put(key, response.clone()); } catch (error) {
          console.warn('Cache local non actualisé', error);
        }
      }
      if (response.ok || response.status < 500) return response;
      return await cache.match(key) || response;
    } catch (error) {
      const saved = await cache.match(key);
      if (saved) return saved;
      throw error;
    }
  })());
});
