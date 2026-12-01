// Ficha de un agente: su cuarto con él de cuerpo entero (FichaFondo), función, tareas, permisos, con quién colabora,
// última actividad, cuándo corre y cómo está. Todo sale de window.ESTADO.
window.Ficha = (() => {
  const {el} = Dom;
  const dialogo = document.getElementById("ficha"), lienzo = document.getElementById("ficha-lienzo");
  const caja = document.getElementById("ficha-texto");
  let actual = null, ultima = "";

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
    lienzo.setAttribute("aria-label", "Personaje de " + a.nombre + " en su cuarto");
    if (!dialogo.open) dialogo.showModal();
    FichaFondo.montar(lienzo, a, () => dialogo.open && actual?.id === a.id);
    refrescar();
    caja.scrollTop = 0;
  }

  document.getElementById("ficha-cerrar").addEventListener("click", () => dialogo.close());
  FichaFondo.cerrarAfuera(dialogo);
  dialogo.addEventListener("close", () => { actual = null; });
  Dom.alEstado(refrescar);

  return {abrir, refrescar};
})();
