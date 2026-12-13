// Service worker : met l'application en cache pour qu'elle fonctionne hors connexion.
// Stratégie « réseau d'abord, cache en secours » : on voit toujours la dernière version en ligne.
// À l'installation, on garde aussi tous les fichiers de l'application (page, scripts, styles, Web Worker
// de l'IA), pour qu'elle soit complète hors ligne dès la première visite.
const CACHE = 'jeu-de-go-v2';
const BASE = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'apple-touch-icon.png'];

async function precharger() {
  const cache = await caches.open(CACHE);
  await cache.addAll(BASE);
  // Les fichiers ont des noms à empreinte (index-AbC123.js) : on les lit dans la page elle-même.
  const page = await (await fetch('./')).text();
  const assets = [...page.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((m) => new URL(m[1], self.registration.scope).href);
  await cache.addAll(assets);
  // Le Web Worker de l'IA n'est cité que dans le script principal.
  for (const url of assets.filter((u) => u.endsWith('.js'))) {
    const texte = await (await fetch(url)).text();
    const workers = [...texte.matchAll(/[\w.-]+\.worker-[\w-]+\.js/g)].map((m) => new URL(m[0], url).href);
    if (workers.length > 0) await cache.addAll([...new Set(workers)]);
  }
}

self.addEventListener('install', (event) => {
  // Si le préchargement échoue (réseau coupé en cours de route), l'application s'installe quand même.
  event.waitUntil(precharger().catch((e) => console.warn('Préchargement incomplet', e)));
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
        if (reponse.ok) {
          const copie = reponse.clone();
          caches.open(CACHE).then((c) => c.put(event.request, copie));
        }
        return reponse;
      })
      // ignoreVary : les scripts « crossorigin » envoient un en-tête Origin que le préchargement n'avait pas.
      .catch(async () => (await caches.match(event.request, { ignoreSearch: true, ignoreVary: true })) ?? (event.request.mode === 'navigate' ? caches.match('./', { ignoreVary: true }) : undefined)),
  );
});
