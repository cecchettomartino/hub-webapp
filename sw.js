// Hub web app - versione 1.0.0 - prima la rete, la copia locale solo se manca
const PREFISSO = 'hubwebapp-';
const CACHE = PREFISSO + '1.0.0';
const FILE = ['./', 'index.html', 'manifest.webmanifest', 'icona-192.png', 'icona-512.png'];

self.addEventListener('install', evento => {
  evento.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});

async function pulisci() {
  const nomi = await caches.keys();
  const vecchie = nomi.filter(n => n.startsWith(PREFISSO) && n !== CACHE);
  await Promise.all(vecchie.map(n => caches.delete(n)));
  await self.clients.claim();
}

self.addEventListener('activate', evento => evento.waitUntil(pulisci()));

async function reteOCopia(richiesta) {
  try { return await fetch(richiesta); }
  catch (errore) {
    const copia = await caches.match(richiesta, { ignoreSearch: true });
    if (copia) return copia;
    throw errore;
  }
}

self.addEventListener('fetch', evento => {
  const stessoSito = new URL(evento.request.url).origin === self.location.origin;
  if (evento.request.method === 'GET' && stessoSito) evento.respondWith(reteOCopia(evento.request));
});
