// Ficha de un agente: su personaje en grande (respira y parpadea), función, tareas, permisos, con quién colabora,
// última actividad, cuándo corre y cómo está. Todo sale de window.ESTADO.
window.Ficha = (() => {
  const {el} = Dom;
  const dialogo = document.getElementById("ficha"), lienzo = document.getElementById("ficha-lienzo");
  const caja = document.getElementById("ficha-texto"), ctx = lienzo.getContext("2d");
  const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ESCALA = 7;
  let actual = null, ultima = "";

  // Dibuja el personaje de un agente en un canvas, escalado sin suavizar y con los pies abajo al centro.
  function retrato(g, a, t, escala = ESCALA) {
    const c = Cuerpo.cuadros(a);
    const cuadro = !QUIETO && t % 3.7 < .15 ? c.parpadeo[0] : c.quieto[QUIETO ? 0 : Math.floor(t * 2) % 2];
    const {width: W, height: H} = g.canvas;
    g.clearRect(0, 0, W, H);
    g.imageSmoothingEnabled = false;
    g.fillStyle = Paleta.cerca("rgba(24,20,37,.35)");   // sombra transparente: se deja así a propósito
    g.fillRect(W / 2 - 5 * escala, H - 2 * escala, 10 * escala, escala);
    g.drawImage(cuadro.lienzo, Math.round((W - cuadro.w * escala) / 2), H - (cuadro.h + 1) * escala, cuadro.w * escala, cuadro.h * escala);
  }

  function animar(ms) {
    if (!dialogo.open || !actual) return;
    retrato(ctx, actual, ms / 1000);
    if (!QUIETO) requestAnimationFrame(animar);
  }

  const seccion = (titulo, ...nodos) => [el("h3", titulo), ...nodos];
  const lista = textos => {
    const ul = el("ul");
    ul.append(...textos.map(t => el("li", t)));
    return ul;
  };

  // Permisos: el texto del agente más lo que el usuario concedió a ese agente o a todos ("*").
  function permisos(a, concedidos) {
    const propios = concedidos.filter(c => c.agente === a.id || c.agente === "*");
    return seccion("Permisos", el("p", a.permisos || "Sin permisos anotados."),
      ...(propios.length ? [lista(propios.map(c => `${c.recurso} · ${Dom.alcance(c.alcance)}${c.agente === "*" ? " · para todos" : ""}`))] : []));
  }

  function colabora(a) {
    const otros = (a.colabora || []).map(Dom.agente).filter(Boolean);
    if (!otros.length) return seccion("Colabora con", el("p", "Trabaja solo."));
    const fila = el("div", "", "colegas");
    fila.append(...otros.map(o => Dom.botonAgente(o)));
    return seccion("Colabora con", fila);
  }

  function actividad(datos) {
    const marca = (datos?.estado === "trabajando" ? datos.inicio : datos?.fin) || datos?.inicio;
    if (!marca) return seccion("Última actividad", el("p", "Todavía no ha corrido."));
    return seccion("Última actividad", el("p", `${Dom.hace(marca)} (${Panel.fecha(new Date(marca))})`));
  }

  function acciones(a, pendientes) {
    const caja = el("div", "", "acciones"), cerca = el("button", "Ver de cerca", "btn", {type: "button"});
    cerca.addEventListener("click", () => Cerca.abrir(a.id));
    caja.append(cerca);
    if (pendientes) {
      const b = el("button", `Ver qué necesita (${pendientes})`, "btn ok", {type: "button"});
      b.addEventListener("click", () => { dialogo.close(); Menu.ir("tareas", a.id); });
      caja.append(b);
    }
    return caja;
  }

  // Vuelve a llenar los textos con los datos de ahora (se llama en cada recarga de estado.js).
  function refrescar() {
    if (!dialogo.open || !actual) return;
    const a = Dom.agente(actual.id);
    if (!a) { dialogo.close(); return; }
    actual = a;
    const datos = Dom.datosDe(a.id), d = Panel.describir(datos), p = window.ESTADO.permisos || {concedidos: []};   // el celular no recibe permisos
    const pendientes = Dom.pendientes().filter(s => s.agente === a.id).length;
    const clave = JSON.stringify([a, datos, p.concedidos, pendientes]) + Math.floor(Date.now() / 60000);
    if (clave === ultima) return;   // no tocar el DOM si nada cambió
    ultima = clave;
    caja.replaceChildren(
      el("h2", `${a.avatar || ""} ${a.nombre}`, "", {id: "ficha-nombre"}), el("p", "Espacio: " + Sectores.nombre(a.sector), "sector"),
      acciones(a, pendientes),
      ...seccion("Cómo está", Dom.chip(Panel.situacion(datos)), ...[d.estado, d.orden, d.resumen].filter(Boolean).map(x => el("p", x))),
      ...seccion("Función", el("p", a.que_hace)),
      ...seccion("Tareas", lista(a.tareas?.length ? a.tareas : ["Todavía no tiene tareas anotadas."])),
      ...permisos(a, p.concedidos), ...colabora(a), ...actividad(datos), ...seccion("Cuándo corre", el("p", a.cuando)));
  }

  function abrir(id) {
    const a = Dom.agente(id);
    if (!a) return;
    actual = a;
    ultima = "";
    const c = Cuerpo.cuadros(a).quieto[0];
    lienzo.width = (c.w + 4) * ESCALA;
    lienzo.height = (c.h + 2) * ESCALA;
    lienzo.setAttribute("aria-label", "Personaje de " + a.nombre);
    if (!dialogo.open) { dialogo.showModal(); requestAnimationFrame(animar); }
    retrato(ctx, a, 0);   // con movimiento reducido no hay animación: se dibuja una vez
    refrescar();
    dialogo.scrollTop = 0;
  }

  document.getElementById("ficha-cerrar").addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("click", ev => { if (ev.target === dialogo) dialogo.close(); });   // tocar afuera (el fondo oscuro)
  dialogo.addEventListener("close", () => { actual = null; });
  Dom.alEstado(refrescar);

  return {abrir, refrescar, retrato};
})();
