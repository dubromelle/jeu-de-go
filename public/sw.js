// Service worker minimal : met l'application en cache pour qu'elle fonctionne hors connexion.
// Stratégie « réseau d'abord, cache en secours » : on voit toujours la dernière version en ligne.
const CACHE = 'jeu-de-go-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'manifest.webmanifest', 'icone-192.png'])));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((noms) => Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n)))),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((reponse) => {
        const copie = reponse.clone();
        caches.open(CACHE).then((c) => c.put(event.request, copie));
        return reponse;
      })
      .catch(() => caches.match(event.request)),
  );
});
