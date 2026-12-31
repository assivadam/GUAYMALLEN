// Subir la versión en cada publicación: si no cambia, los usuarios siguen viendo lo viejo.
const CACHE_PREFIX = 'guaymallen-';
const CACHE_NAME = CACHE_PREFIX + 'v5';

// Rutas relativas a sw.js: funcionan igual en GitHub Pages (/GUAYMALLEN/) y en local.
// Si un archivo de esta lista no existe, falla la instalación completa del service worker.
const urlsToCache = [
  './',
  'index.html',
  'style.css',
  'game.js',
  'manifest.json',
  'Inklock Tango.mp3',
  'CAVIAR_CAVIARPREMIUM.m4a',
  'images/migaja_chica.png',
  'images/dulce-de-leche.svg',
  'images/negro/A_negro_envuelto1.png',
  'images/negro/A_negro_envuelto2.png',
  'images/negro/A_negro_completo.png',
  'images/negro/A_negro_mordisco1.png',
  'images/negro/A_negro_mordisco2.png',
  'images/negro/A_negro_mordisco3.png',
  'images/negro/A_negro_mordisco4.png',
  'images/negro/A_negro_mordisco5.png',
  'images/blanco/envuelto1.png',
  'images/blanco/envuelto2.png',
  'images/blanco/completo.png',
  'images/blanco/mordisco1.png',
  'images/blanco/mordisco2.png',
  'images/blanco/mordisco3.png',
  'images/blanco/mordisco4.png',
  'images/blanco/mordisco5.png',
  'images/caviar/envuelto1.png',
  'images/caviar/envuelto2.png',
  'images/caviar/completo.png',
  'images/caviar/mordisco1.png',
  'images/caviar/mordisco2.png',
  'images/caviar/mordisco3.png',
  'images/caviar/mordisco4.png'
];

// Instalación. cache: 'reload' evita guardar copias viejas del caché HTTP del navegador.
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// Activación: borra solo cachés viejos de este juego (el dominio github.io se comparte entre repos)
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(
        names
          .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
          .map(name => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

// El audio se pide por rangos (header Range) y Safari exige una respuesta 206:
// recortamos el archivo cacheado para que suene también sin conexión.
async function responderRango(rangeHeader, response) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
  if (!match || (!match[1] && !match[2])) return response;
  const blob = await response.blob();
  const size = blob.size;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  }
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Length': String(end - start + 1),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
      'Accept-Ranges': 'bytes'
    }
  });
}

// Fetch: primero el caché, después la red
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.open(CACHE_NAME)
      // ignoreVary: GitHub Pages manda Vary: Accept-Encoding y el audio se pide con otro valor;
      // sin esto no aparece en el caché y no suena sin conexión.
      .then(cache => cache.match(event.request, { ignoreVary: true }))
      .then(response => {
        if (!response) return fetch(event.request);
        const range = event.request.headers.get('Range');
        return range ? responderRango(range, response) : response;
      })
  );
});
