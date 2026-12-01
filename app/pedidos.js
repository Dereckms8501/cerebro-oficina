// Pantalla Pedidos del celular: lo que los agentes esperan de vos (permiso, decisión o dato), con el mismo componente
// de la compu (motor/pedido.js). Lo ya contestado desde aquí se ve como "enviado, esperando a la compu".
(() => {
  const {el} = Dom;
  const cont = document.getElementById("vista-tareas");
  const RESPUESTA = r => (r.respuesta ? `«${r.respuesta}»` : !r.si ? "Rechazar" : r.alcance === "siempre" ? "Aceptar siempre" : "Aceptar solo esta tarea");

  function contestado(r) {
    const f = el("div", "", "fila");
    const t = el("div", "", "fila-texto");
    t.append(el("p", `Pedido #${r.n}: respondiste ${RESPUESTA(r)}`, "orden"),
      el("p", r.estado === "esperando" ? "Enviado, esperando a la compu" : "La compu no lo aceptó: " + r.estado + ". Podés contestarlo otra vez.", "hace"));
    f.append(t);
    return f;
  }

  function pintar() {
    const respuestas = Envio.enviados().filter(e => e.tipo === "respuesta");
    const esperando = new Set(respuestas.filter(r => r.estado === "esperando").map(r => r.n));
    const pendientes = Dom.pendientes().filter(s => !esperando.has(s.n));
    cont.replaceChildren(
      ...(pendientes.length ? pendientes.map(Pedido.crear) : [el("p", "Nadie te está esperando.", "vacio")]),
      ...respuestas.map(contestado));
  }

  Dom.alEstado(() => Dom.repintar(cont, JSON.stringify([Dom.pendientes(), Envio.enviados(), Api.AVISO]), pintar));
  pintar();
})();
