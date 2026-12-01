// Arranque de la app del celular (va antes del motor). Avisa al motor que los datos llegan aparte (carga.js),
// deja una oficina de demostración (el zorrito y un ayudante de relleno por cuarto) y registra el service worker.
window.DATOS_REMOTOS = true;
window.ESTADO = (() => {
  const relleno = sector => ({id: "relleno-" + sector, nombre: "Ayudante", sector, avatar: "🙂", cuando: "Cuando haya datos.",
    que_hace: "Personaje de relleno. Pegá tu llave en Ajustes para ver a los agentes de verdad."});
  const zorrito = {id: "organizador", nombre: "Zorrito capitán", personaje: "kitsune", sector: "consejo", avatar: "🦊",
    que_hace: "Organiza el trabajo de los demás agentes.", cuando: "Cuando se le pide algo."};
  const cuartos = ["dojo", "biblioteca", "mercado", "cafe", "arcade", "taller"];
  return {agentes: [zorrito, ...cuartos.map(relleno)], estado: {agentes: {}, historial: []}, hoy: ""};
})();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});   // sin él la app igual funciona
