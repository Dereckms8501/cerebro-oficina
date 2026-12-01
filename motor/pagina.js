// Indicador de la esquina, historial, textos de la tarjeta y recarga de estado.js sin recargar la página.
(() => {
  // Los 5 estados que ve el usuario (nunca ha corrido cuenta como disponible): etiqueta e ícono de cada clave.
  const ESTADOS = {ok: ["Disponible", "✔"], nunca: ["Disponible", "✔"], trabajando: ["Trabajando", "⚙"],
    espera: ["Esperando autorización", "⏸"], error: ["Detenido", "■"], trabado: ["Desconectado", "⚠"]};
  const RESULTADOS = {ok: "Listo", error: "Con error"};
  const DOS_HORAS = 2 * 3600e3;
  const fmt = new Intl.DateTimeFormat("es-CR", {timeZone: "America/Costa_Rica", day: "numeric", month: "numeric",
    year: "numeric", hour: "numeric", minute: "2-digit", hour12: true});
  const reloj = new Intl.DateTimeFormat("es-CR", {timeZone: "America/Costa_Rica", hour: "numeric", minute: "2-digit", hour12: true});
  const fecha = d => fmt.format(d).replace(",", "").replace(/\s/g, " ");
  const plural = (n, u) => n + " " + u + (n === 1 ? "" : u === "mes" ? "es" : "s");

  function dur(ms) {
    const m = Math.floor(ms / 60000);
    if (m < 1) return "menos de un minuto";
    if (m < 60) return plural(m, "minuto");
    const h = Math.floor(m / 60);
    if (h < 24) return plural(h, "hora");
    const d = Math.floor(h / 24);
    return d < 30 ? plural(d, "día") : plural(Math.floor(d / 30), "mes");
  }

  // Estado de un agente ya interpretado: clave (para colores), etiqueta y "hace cuánto".
  function calcular(datos) {
    const clave = datos.estado || "nunca", etiqueta = ESTADOS[clave]?.[0] || clave;
    if (clave === "nunca") return {clave, etiqueta, rel: "", ms: Infinity};
    const marca = clave === "trabajando" ? datos.inicio : datos.fin;
    const ms = Date.now() - new Date(marca);
    if (clave === "trabajando") {
      const trabado = ms > DOS_HORAS;
      return {clave: trabado ? "trabado" : clave, etiqueta: ESTADOS[trabado ? "trabado" : clave][0], rel: "desde hace " + dur(ms), ms};
    }
    if (clave === "espera") {   // puede estar esperando sin haber terminado nunca una tarea
      const desde = Date.now() - new Date(datos.fin || datos.inicio);
      return {clave, etiqueta, rel: "desde hace " + dur(desde), ms: desde};
    }
    return {clave, etiqueta, rel: "terminó hace " + dur(ms), ms};
  }

  // grupo = uno de los 5 estados (nunca cuenta como ok); icono para mostrarlo junto a la etiqueta.
  function situacion(datos = {}) {
    const s = calcular(datos);
    return {...s, grupo: s.clave === "nunca" ? "ok" : s.clave, icono: ESTADOS[s.clave]?.[1] || "•"};
  }

  // Textos de un agente que comparten la tarjeta y la ficha.
  function describir(datos = {}) {
    const s = situacion(datos), ahora = s.clave === "trabajando" || s.clave === "trabado";
    return {clave: s.clave, estado: s.etiqueta + (s.rel ? " · " + s.rel : ""),
      orden: datos.orden ? (ahora ? "Haciendo ahora: " : "Última orden: ") + datos.orden : "",
      resumen: datos.resumen ? "Último resumen: " + datos.resumen : ""};
  }

  function celda(fila, texto, clase) {
    const td = fila.insertCell();
    td.textContent = texto;
    if (clase) td.className = clase;
    return td;
  }

  function pintarHistorial(datos) {
    const nombres = Object.fromEntries(datos.agentes.map(a => [a.id, a.nombre]));
    const cuerpo = document.getElementById("historial");
    cuerpo.textContent = "";
    for (const h of [...datos.estado.historial].reverse()) {
      const fila = cuerpo.insertRow();
      celda(fila, nombres[h.id] || h.id);
      celda(fila, fecha(new Date(h.fin)));
      celda(fila, dur(new Date(h.fin) - new Date(h.inicio)));
      celda(fila, RESULTADOS[h.resultado] || h.resultado, "res " + h.resultado);
      celda(fila, h.resumen || "");
    }
    if (!cuerpo.rows.length) celda(cuerpo.insertRow(), "Todavía no hay ejecuciones.").colSpan = 5;
  }

  // Hora fijada con ?hora=N (para probar el día y la noche), con el mismo formato del reloj.
  function horaFija() {
    const h = Cielo.hora(), hh = Math.floor(h) % 24, mm = Math.round((h - Math.floor(h)) * 60);
    return `${hh % 12 || 12}:${String(mm).padStart(2, "0")} ${hh < 12 ? "a. m." : "p. m."} (prueba)`;
  }

  // Hora de Costa Rica en el indicador de la esquina (se refresca sola aunque no llegue estado nuevo).
  const ponerHora = () => {
    document.getElementById("hora").textContent = Cielo.fija ? horaFija() : reloj.format(new Date()).replace(/\s/g, " ");
  };

  function aplicar(datos) {
    if (!datos || !Array.isArray(datos.agentes) || !datos.estado) return;
    const agentes = datos.estado.agentes || {};
    document.getElementById("cuantos").textContent = Object.values(agentes).filter(d => situacion(d).clave === "trabajando").length;
    ponerHora();
    pintarHistorial(datos);
    window.Oficina.aplicar(datos);
    document.dispatchEvent(new CustomEvent("estado", {detail: datos}));   // las pantallas nuevas se pintan con esto
  }

  // Vuelve a cargar estado.js con un <script> nuevo: funciona abriendo el archivo directo, sin servidor.
  function recargar() {
    const s = document.createElement("script");
    s.src = "estado.js?t=" + Date.now();
    s.onload = () => { s.remove(); aplicar(window.ESTADO); };
    s.onerror = () => s.remove();
    document.head.append(s);
  }

  window.Panel = {situacion, describir, dur, fecha, recargar, aplicar, ESTADOS};
  aplicar(window.ESTADO);
  if (!window.DATOS_REMOTOS) setInterval(recargar, 7000);   // la app del celular trae sus datos con carga.js
  setInterval(ponerHora, 20000);
})();
