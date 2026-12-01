// Manda cosas a la compu: escribe en cerebro-datos/entrada/ con la API de GitHub (PUT) un .json firmado con el PIN y,
// antes, sus adjuntos en entrada/adjuntos/<id>-<n>. La compu (recibir.py) revisa la firma y lo aplica.
// Lo enviado se recuerda en este aparato hasta que la compu avisa que lo recibió (buzon.json → recibidos).
// También hace de Api para pedido.js del motor: responder un pedido = mandar una "respuesta" firmada.
window.Envio = (() => {
  const GUARDADOS = "cerebro-enviados", DIAS = 7;
  const VISTOS = ["agente", "recurso", "tipo", "que", "para", "cuanto"];   // igual que VISTOS en recibir.py
  const FIRMANTE = {name: "App Oficina", email: `356452497+${Carga.DUENO}@users.noreply.github.com`};
  let puede = false, motivo = "";

  const leidos = () => { try { return JSON.parse(localStorage.getItem(GUARDADOS)) || []; } catch { return []; } };
  const reciente = e => new Date(e.fecha) > Date.now() - DIAS * 864e5;
  const anotar = lista => { try { localStorage.setItem(GUARDADOS, JSON.stringify(lista)); } catch { /* sin almacenamiento */ } };

  // Lo enviado que la compu todavía no confirmó, con su estado: "esperando" o el motivo del rechazo.
  function enviados() {
    const recibidos = window.ESTADO?.buzon?.recibidos || {};
    const vivos = leidos().filter(e => recibidos[e.id] !== "ok" && reciente(e));
    return vivos.map(e => ({...e, estado: recibidos[e.id]?.replace(/^(rechazado:\s*)+/i, "") || "esperando"}));
  }

  async function poner(ruta, base64, nota) {
    const r = await Carga.pedir(ruta, {method: "PUT", headers: {Accept: "application/vnd.github+json", "Content-Type": "application/json"},
      body: JSON.stringify({message: nota, content: base64, committer: FIRMANTE, author: FIRMANTE})});
    if (r.status === 403 || r.status === 404) {
      throw new Error("La llave es de solo lectura: en GitHub cambiale «Contents» a «Read and write» (está en la guía).");
    }
    if (!r.ok) throw new Error(`GitHub no lo guardó (error ${r.status}). Probá de nuevo en un rato.`);
  }

  // Sube los adjuntos y después el .json firmado (así la compu nunca ve un .json sin sus adjuntos).
  async function mandar(tipo, datos, archivos = []) {
    if (!puede) throw new Error(motivo);
    const id = Firma.hex(crypto.getRandomValues(new Uint8Array(16))), fecha = new Date().toISOString(), adjuntos = [];
    for (const [i, f] of archivos.entries()) {
      const bytes = new Uint8Array(await f.arrayBuffer());
      adjuntos.push({nombre: f.name, bytes: bytes.length, sha256: Firma.hex(await crypto.subtle.digest("SHA-256", bytes))});
      await poner(`entrada/adjuntos/${id}-${i}`, Firma.b64(bytes), "Adjunto desde el celular");
    }
    const contenido = JSON.stringify({tipo, ...datos, adjuntos});
    const sobre = JSON.stringify({v: 1, id, fecha, contenido, firma: await Firma.firmar(id, fecha, contenido)});
    await poner(`entrada/${id}.json`, Firma.b64(new TextEncoder().encode(sobre)), "Desde el celular");
    anotar([...leidos().filter(reciente), {id, tipo, fecha, ...datos,
      adjuntos: adjuntos.map(a => a.nombre)}]);
    Panel.aplicar(window.ESTADO);   // que se vea "enviado, esperando a la compu" enseguida
    return id;
  }

  // ¿Se puede mandar? Lo dice en sencillo si falta algo. Se revisa con cada dato nuevo.
  async function revisar() {
    const firma = window.ESTADO?.firma, antes = [puede, motivo];
    const estado = firma ? await Firma.estado(firma.sal) : "";
    motivo = !Carga.LOCAL && !Carga.llave() ? "Para mandar cosas desde el celular, pegá la llave en Ajustes."
      : !firma ? "Para mandar cosas, primero configurá el PIN en la compu (Configurar PIN.bat)."
      : estado === "falta" ? "Para mandar cosas, escribí tu PIN en Ajustes."
      : estado === "cambio" ? "El PIN se cambió en la compu. Si no fuiste vos, no lo escribás. Si fuiste vos, confirmalo en Ajustes."
      : estado === "vieja" ? "Por una mejora de seguridad, escribí tu PIN otra vez en Ajustes (solo esta vez)." : "";
    puede = !motivo;
    if (antes[0] !== puede || antes[1] !== motivo) Panel.aplicar(window.ESTADO);   // repinta los botones
  }
  Dom.alEstado(revisar);
  revisar();

  // «Aceptar siempre» deja un permiso para siempre: antes de mandarlo se vuelve a pedir el PIN. "" si lo cancelan.
  function pedirPin() {
    const cuadro = document.getElementById("pin-pedir"), campo = document.getElementById("pin-otra-vez");
    return new Promise(listo => {
      cuadro.returnValue = campo.value = "";
      cuadro.addEventListener("close", () => {
        const pin = cuadro.returnValue === "ok" ? campo.value : "";
        campo.value = "";
        listo(pin);
      }, {once: true});
      cuadro.showModal();
    });
  }

  async function confirmarSiempre() {
    const pin = await pedirPin();
    if (!pin) throw new Error("Cancelado: no se mandó nada.");
    if (!await Firma.esElPin(pin, window.ESTADO.firma)) throw new Error("Ese no es tu PIN. No se mandó nada.");
  }

  window.Api = {
    get vivo() { return puede; },
    get AVISO() { return motivo; },
    async post(ruta, cuerpo) {
      if (ruta !== "/api/responde") return {ok: false, mensaje: "Eso solo se puede hacer en la compu."};
      try {
        if (cuerpo.si && cuerpo.alcance === "siempre") await confirmarSiempre();
        // el pedido tal como se vio aquí va firmado: la compu revisa que sea el pedido real (no uno disfrazado en buzon.json)
        const pedido = Object.fromEntries(VISTOS.map(k => [k, cuerpo.pedido?.[k] ?? null]));
        await mandar("respuesta", {n: cuerpo.n, pedido, si: !!cuerpo.si, alcance: cuerpo.alcance, respuesta: cuerpo.respuesta || ""});
        return {ok: true, aviso: "Enviado, esperando a la compu."};
      } catch (e) { return {ok: false, mensaje: e.message}; }
    },
  };
  return {mandar, enviados, revisar};
})();
