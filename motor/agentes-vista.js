// Pantalla Agentes: una tarjeta por agente con rostro, estado, tarea actual y espacio; filtro por estado.
(() => {
  const {el} = Dom;
  const cont = document.getElementById("vista-agentes"), filtros = document.getElementById("filtros");
  const rejilla = document.getElementById("rejilla");
  const ORDEN = ["ok", "trabajando", "espera", "error", "trabado"];
  let filtro = "todos";

  function tarjeta(a, sit, datos) {
    const b = el("button", "", "agente e-" + sit.grupo, {type: "button"});
    const t = el("span", "", "agente-texto");
    t.append(el("b", a.nombre), Dom.chip(sit), el("span", datos?.orden ? "Tarea: " + datos.orden : "Sin tarea por ahora", "orden"),
      el("span", "Espacio: " + Sectores.nombre(a.sector), "sector"));
    b.append(Dom.cara(a, 56), t);
    b.addEventListener("click", () => Ficha.abrir(a.id));
    return b;
  }

  function botonFiltro(clave, texto, cuantos) {
    const b = el("button", `${texto} (${cuantos})`, "filtro", {type: "button", "aria-pressed": String(filtro === clave), "data-f": clave});
    b.addEventListener("click", () => { filtro = clave; refrescar(window.ESTADO); });
    return b;
  }

  function pintar(datos) {
    const enfocado = document.activeElement?.dataset?.f;   // los botones se rehacen: devolver el foco al teclado
    const filas = datos.agentes.map(a => ({a, sit: Panel.situacion(datos.estado.agentes[a.id])}));
    const cuenta = g => filas.filter(f => f.sit.grupo === g).length;
    filtros.replaceChildren(botonFiltro("todos", "Todos", filas.length),
      ...ORDEN.map(g => botonFiltro(g, Panel.ESTADOS[g][0], cuenta(g))));
    const vistos = filas.filter(f => filtro === "todos" || f.sit.grupo === filtro);
    rejilla.replaceChildren(...(vistos.length ? vistos.map(f => tarjeta(f.a, f.sit, datos.estado.agentes[f.a.id]))
      : [el("p", "Ningún agente está en ese estado.", "vacio")]));
    if (enfocado) filtros.querySelector(`[data-f="${enfocado}"]`)?.focus();
  }

  const refrescar = datos => Dom.repintar(cont, JSON.stringify([datos.agentes, datos.estado.agentes, filtro]), () => pintar(datos));

  Dom.alEstado(refrescar);
})();
