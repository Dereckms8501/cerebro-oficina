// Un pedido pendiente de un agente (permiso, decisión o dato). Lo usan Tareas y Permisos: es un solo componente.
window.Pedido = (() => {
  const {el} = Dom;
  const TIPOS = {permiso: "Pide permiso", decision: "Necesita una decisión", info: "Necesita un dato"};
  const borradores = new Map();   // lo escrito en cada respuesta, para no perderlo si la lista se vuelve a pintar
  let cuenta = 0;   // el mismo pedido sale en Tareas y en Permisos: cada cuadro necesita su propio id

  function dato(titulo, texto) {
    const p = el("p", "", "dato");
    p.append(el("b", titulo + ": "), texto || "No lo dijo");
    return p;
  }

  // Manda la respuesta al servidor y, si salió bien, pide los datos nuevos enseguida (el celular trae su propio aviso).
  // Lleva el pedido tal como se está viendo: el celular lo firma y la compu revisa que sea el pedido real.
  async function responder(tarjeta, s, respuesta) {
    const cuerpo = {n: s.n, pedido: s, ...respuesta};
    const aviso = tarjeta.querySelector(".aviso"), botones = tarjeta.querySelectorAll("button, textarea");
    botones.forEach(b => { b.disabled = true; });
    aviso.textContent = "Enviando…";
    const r = await Api.post("/api/responde", cuerpo);
    if (r.ok) { borradores.delete(cuerpo.n); aviso.textContent = r.aviso || "Listo, ya le llegó al agente."; Panel.recargar(); return; }
    aviso.textContent = r.mensaje || "No se pudo guardar la respuesta.";
    botones.forEach(b => { b.disabled = false; });
  }

  function botonesPermiso(s, tarjeta) {
    const caja = el("div", "", "acciones");
    for (const [texto, si, alcance, clase] of [["Aceptar solo esta tarea", true, "tarea", "ok"], ["Aceptar siempre", true, "siempre", "ok"],
      ["Rechazar", false, "tarea", "no"]]) {
      const b = el("button", texto, "btn " + clase, {type: "button"});
      b.addEventListener("click", () => responder(tarjeta, s, {si, alcance}));
      caja.append(b);
    }
    return [caja];
  }

  function cuadroRespuesta(s, tarjeta) {
    const id = `resp-${s.n}-${++cuenta}`, t = el("textarea", "", "", {id, rows: 2, maxlength: 1000});
    t.value = borradores.get(s.n) || "";
    t.addEventListener("input", () => { borradores.set(s.n, t.value); tarjeta.querySelector(".aviso").textContent = ""; });
    const b = el("button", "Responder", "btn ok", {type: "button"});
    b.addEventListener("click", () => {
      if (t.value.trim()) responder(tarjeta, s, {si: true, alcance: "tarea", respuesta: t.value.trim()});
      else { tarjeta.querySelector(".aviso").textContent = "Escribí tu respuesta primero."; t.focus(); }
    });
    const acciones = el("div", "", "acciones");
    acciones.append(b);
    return [el("label", "Tu respuesta", "", {for: id}), t, acciones];
  }

  function crear(s) {
    const a = Dom.agente(s.agente), t = el("article", "", "pedido", {"data-agente": s.agente, "data-n": s.n});
    const cab = el("div", "", "pedido-cab");
    cab.append(a ? Dom.botonAgente(a) : el("b", s.agente), el("span", TIPOS[s.tipo] || s.tipo, "tipo"), el("span", Dom.hace(s.fecha), "hace"));
    t.append(cab);
    if (s.tipo === "permiso") {
      const prot = window.ESTADO.permisos.protegidos;
      t.append(dato("Recurso que pide", s.recurso), dato("Qué información", prot[s.recurso] || s.que), dato("Para qué", s.para), dato("Por cuánto tiempo", s.cuanto));
    } else t.append(dato(s.tipo === "decision" ? "Qué hay que decidir" : "Qué dato falta", s.que), ...(s.para ? [dato("Para qué", s.para)] : []));
    t.append(...(s.tipo === "permiso" ? botonesPermiso(s, t) : cuadroRespuesta(s, t)), el("p", "", "aviso", {role: "status"}));
    if (!Api.vivo) {
      t.querySelectorAll("button.btn, textarea").forEach(b => { b.disabled = true; });
      t.querySelector(".aviso").textContent = Api.AVISO;
    }
    return t;
  }

  return {crear};
})();
