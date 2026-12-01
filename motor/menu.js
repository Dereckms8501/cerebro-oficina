// Menú flotante sobre la oficina: el botón redondo despliega la barra (Agentes, Tareas, Permisos, Buzón e Historial).
// Cada pantalla se abre como cajón encima de la oficina; se cierra con la X o con Esc y el foco vuelve a su botón.
// El buzón se abre y se cierra en buzon-vista.js; aquí solo se cuida que no quede encima de otro cajón.
// La app del celular no tiene buzón, Tareas ni Permisos: lo que falte en la página simplemente se salta.
window.Menu = (() => {
  const boton = document.getElementById("menu-boton"), barra = document.getElementById("menu-barra");
  const buzon = document.getElementById("buzon"), buzonAbierto = () => buzon && !buzon.hidden;
  const botones = [...barra.querySelectorAll("[data-vista]")];
  const cajon = v => document.getElementById("cajon-" + v);
  const botonDe = v => botones.find(b => b.dataset.vista === v);
  let abierta = null;

  function desplegar(si) {
    barra.hidden = !si;
    boton.setAttribute("aria-expanded", String(si));
  }

  // Esconde el cajón abierto; con foco = true devuelve el foco a su botón (o al redondo si la barra está cerrada).
  function cerrar(foco = true) {
    if (!abierta) return;
    const b = botonDe(abierta);
    cajon(abierta).hidden = true;
    b.removeAttribute("aria-current");
    abierta = null;
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    if (foco) (barra.hidden ? boton : b).focus();
  }

  // Abre una pantalla; si viene un agente, baja hasta su primer pedido y lo marca un momento.
  function ir(vista, agenteId) {
    if (!cajon(vista)) return;
    if (buzonAbierto()) document.getElementById("buzon-cerrar").click();
    if (abierta !== vista) cerrar(false);
    abierta = vista;
    cajon(vista).hidden = false;
    botonDe(vista).setAttribute("aria-current", "true");
    history.replaceState(null, "", "#" + vista);
    cajon(vista).querySelector(".cajon-cerrar").focus();
    const pedido = agenteId && document.querySelector(`#vista-${vista} [data-agente="${agenteId}"]`);
    if (!pedido) return;
    pedido.scrollIntoView({block: "center"});
    pedido.classList.add("resalta");
    setTimeout(() => pedido.classList.remove("resalta"), 2500);
  }

  // El globito rojo sale en el botón redondo (aunque la barra esté cerrada) y en Tareas y Permisos.
  function globitos() {
    const n = Dom.pendientes().length;
    for (const g of document.querySelectorAll(".menu .globo")) { g.hidden = !n; g.textContent = n; }
    boton.setAttribute("aria-label", n ? `Menú, ${n} pedidos pendientes` : "Menú");
    for (const b of ["tareas", "permisos"].map(botonDe).filter(Boolean)) {
      const nombre = b.querySelector(".nombre").textContent;
      b.setAttribute("aria-label", n ? `${nombre}, ${n} pedidos pendientes` : nombre);
    }
  }

  boton.addEventListener("click", () => desplegar(barra.hidden));
  for (const b of botones) b.addEventListener("click", () => (abierta === b.dataset.vista ? cerrar() : ir(b.dataset.vista)));
  for (const x of document.querySelectorAll(".cajon .cajon-cerrar:not(#buzon-cerrar)")) x.addEventListener("click", () => cerrar());
  document.getElementById("buzon-boton")?.addEventListener("click", () => cerrar(false));
  addEventListener("keydown", ev => {
    if (ev.key !== "Escape" || document.querySelector("dialog[open]") || buzonAbierto()) return;
    if (abierta) cerrar();
    else if (!barra.hidden) { desplegar(false); boton.focus(); }
  });
  addEventListener("hashchange", () => ir(location.hash.slice(1)));
  Dom.alEstado(globitos);
  ir(location.hash.slice(1));
  return {ir, cerrar};
})();
