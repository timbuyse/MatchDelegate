// Afgeleid van de ?v=APP_VERSION querystring waarmee index.html dit script registreert
// (B16: één versiebron i.p.v. dit getal apart handmatig bijhouden naast APP_VERSION).
const CACHE = 'voetbal-v' + (new URL(location.href).searchParams.get('v') || 'dev');
const ASSETS = ['./', './index.html', './manifest.json', './MD_cropped.png', './logo_no_background.png', './logo.png', './background_logo.jpg',
  // logo_hoog staat op de titelpagina van de handleiding. De brede versie en de _op_donker-varianten
  // worden vandaag nergens in de app getoond (de PDF-voettekst zet de naam als tekst, niet als
  // beeld) en horen dus niet in de precache thuis.
  './logo_hoog.png',
  './firebase/firebase-app-compat.js', './firebase/firebase-auth-compat.js', './firebase/firebase-database-compat.js',
  './qr/qrcode.js',
  './js/core.js', './js/views-account.js', './js/speler-object.js', './js/stats-settings.js', './js/handleiding.js', './js/teams-tournaments.js',
  './js/wizard-prep.js', './js/live-match.js', './js/detail-pdf.js', './js/import-cal.js', './js/import-psd.js',
  './js/import-vv.js',
  './pdf/jspdf.umd.min.js', './pdf/jspdf.plugin.autotable.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Externe verzoeken (Firebase SDK, realtime database) niet onderscheppen/cachen.
  if (url.origin !== location.origin) return;
  const isDoc = req.mode === 'navigate' || req.destination === 'document' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html');
  // Onze eigen app-scripts (js/*.js) dragen APP_VERSION en bepalen welke SW-versie geregistreerd
  // wordt. Werden die cache-eerst geserveerd, dan bleef bij elke herlaad de OUDE core.js draaien
  // → registreerde dezelfde oude sw.js?v=... → de browser zag nooit een nieuwe SW → de app zat
  // permanent vast op een oude versie (enkel te doorbreken door manueel de cache te wissen).
  // Daarom ook deze netwerk-eerst behandelen. De zware, zelden gewijzigde bundels (screenshots,
  // firebase, pdf) blijven cache-eerst.
  const isAppJs = url.pathname.includes('/js/') && url.pathname.endsWith('.js') && !url.pathname.endsWith('handleiding-screenshots.js');

  if (isDoc || isAppJs) {
    // Netwerk-eerst zodat nieuwe versies meteen verschijnen. Bij "lie-fi" (zwakke, wispelturige
    // verbinding) kan fetch() tientallen seconden hangen vóór hij zelf faalt — de gebruiker staart
    // dan al die tijd naar de splash. Race tegen een korte timeout en val dan terug op de cache;
    // de echte fetch loopt op de achtergrond door en ververst de cache zodra hij aankomt.
    // cache:'no-store' zodat de HTTP-cache (bv. GitHub Pages) geen verouderde kopie tussenschuift.
    const cacheKey = isDoc ? './index.html' : req;
    const network = fetch(req, { cache: 'no-store' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(cacheKey, copy)); } // geen 404/500 cachen
      return res;
    });
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('sw-timeout')), 3000));
    e.respondWith(
      Promise.race([network, timeout]).catch(() =>
        caches.match(req).then(c => c || (isDoc ? caches.match('./index.html') : null)).then(cached => cached || network)
      )
    );
    return;
  }

  // Overige bestanden: cache-eerst, maar op de achtergrond verversen (stale-while-revalidate).
  e.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req).then(res => {
        if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone())); // geen 404/500 over een goede cache-entry schrijven
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
