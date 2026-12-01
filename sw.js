// Guarda en caché SOLO los archivos de la app. Los datos (api.github.com y la carpeta datos/) van siempre por red.
// VERSION y ARCHIVOS los escribe armar.py: correlo después de cualquier cambio para que los celulares bajen lo nuevo.
// armar:inicio
const VERSION = "oficina-9ca9e7b823";
const ARCHIVOS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./app/app.css",
  "./app/inicio.js",
  "./app/carga.js",
  "./app/firma.js",
  "./app/envio.js",
  "./app/buzon.js",
  "./app/pedidos.js",
  "./app/pantallas.js",
  "./iconos/icono-192.png",
  "./iconos/icono-512.png",
  "./iconos/apple-touch-icon.png",
  "./motor/agentes-vista.js",
  "./motor/andar.js",
  "./motor/bichos.js",
  "./motor/camara.js",
  "./motor/cerca.js",
  "./motor/cielo.js",
  "./motor/cuerpo.js",
  "./motor/dom.js",
  "./motor/ficha.js",
  "./motor/ficha-fondo.js",
  "./motor/menu.js",
  "./motor/mundo.js",
  "./motor/oficina.js",
  "./motor/pagina.js",
  "./motor/paleta.js",
  "./motor/sectores.js",
  "./motor/zorrito.js",
  "./motor/pedido.js",
  "./motor/pantallas.css",
  "./motor/oficina.css",
  "./motor/sector-arcade.js",
  "./motor/sector-biblioteca-muebles.js",
  "./motor/sector-biblioteca.js",
  "./motor/sector-cafe.js",
  "./motor/sector-consejo-muebles.js",
  "./motor/sector-consejo.js",
  "./motor/sector-dojo.js",
  "./motor/sector-dormitorio.js",
  "./motor/sector-mercado.js",
  "./motor/sector-taller-muebles.js",
  "./motor/sector-taller-neon.js",
  "./motor/sector-taller.js",
];
// armar:fin

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, {cache: "reload"})))));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  const esApp = e.request.method === "GET" && u.origin === location.origin
    && ARCHIVOS.some(a => new URL(a, self.registration.scope).pathname === u.pathname);
  if (!esApp) return;   // todo lo demás va directo a la red, sin caché
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
