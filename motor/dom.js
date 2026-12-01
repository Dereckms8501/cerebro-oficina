// Herramientas comunes de las pantallas: crear nodos (siempre con textContent), rostros, estado y "hace cuánto".
window.Dom = (() => {
  function el(tag, texto, clase, attrs) {
    const n = document.createElement(tag);
    if (texto) n.textContent = texto;
    if (clase) n.className = clase;
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
    return n;
  }

  const agente = id => (window.ESTADO?.agentes || []).find(a => a.id === id);
  const datosDe = id => window.ESTADO?.estado?.agentes?.[id];
  const nombre = id => agente(id)?.nombre || id;
  const hace = iso => (iso ? "hace " + Panel.dur(Date.now() - new Date(iso)) : "");
  const alcance = x => (x === "siempre" ? "siempre" : "solo esta tarea");
  const tam = b => (b < 1024 ? b + " B" : b < 1048576 ? Math.round(b / 1024) + " KB" : (b / 1048576).toFixed(1) + " MB");
  const pendientes = () => (window.ESTADO?.permisos?.solicitudes || []).filter(s => s.estado === "pendiente");

  // Rostro: solo la parte de arriba del sprite (un cuadrado del ancho del personaje), sin suavizar.
  function cara(a, tam = 44) {
    const c = Cuerpo.cuadros(a).quieto[0], h = Math.min(c.h, c.w);
    const cv = el("canvas", "", "cara", {"aria-hidden": "true"});
    cv.width = c.w; cv.height = h;
    cv.style.width = tam + "px";
    cv.getContext("2d").drawImage(c.lienzo, 0, 0, c.w, h, 0, 0, c.w, h);
    return cv;
  }

  // Etiqueta de estado con ícono y color (los 5 estados).
  function chip(sit) {
    const n = el("span", "", "chip e-" + sit.grupo);
    n.append(el("span", sit.icono, "", {"aria-hidden": "true"}), " " + sit.etiqueta);
    return n;
  }

  // Botón con rostro y nombre de un agente que abre su ficha.
  function botonAgente(a, clase) {
    const b = el("button", "", clase || "quien", {type: "button"});
    b.append(cara(a, 32), el("span", a.nombre));
    b.addEventListener("click", () => Ficha.abrir(a.id));
    return b;
  }

  // Vuelve a pintar solo si cambiaron los datos (clave) o pasó un minuto (para los "hace cuánto").
  // Si es solo el minuto y el foco está adentro, espera; y nunca pisa un cuadro donde se está escribiendo.
  function repintar(cont, clave, pintar) {
    const minuto = String(Math.floor(Date.now() / 60000)), igual = cont.dataset.clave === clave;
    if (igual && cont.dataset.minuto === minuto) return;
    const f = document.activeElement, adentro = f && f !== document.body && cont.contains(f);
    if (adentro && (igual || /^(TEXTAREA|INPUT)$/.test(f.tagName))) return;
    Object.assign(cont.dataset, {clave, minuto});
    pintar();
  }

  const alEstado = fn => document.addEventListener("estado", ev => fn(ev.detail));
  return {el, agente, datosDe, nombre, hace, alcance, tam, pendientes, cara, chip, botonAgente, repintar, alEstado};
})();
