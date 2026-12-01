// Pantalla Buzón del celular: la conversación con el organizador (llega en buzon.json) y un cuadro para escribir y
// adjuntar fotos o PDF. Lo enviado se ve con "Enviado, esperando a la compu" hasta que la compu lo recibe.
(() => {
  const {el} = Dom, $ = id => document.getElementById(id);
  const lista = $("buzon-lista"), texto = $("buzon-texto"), archivo = $("buzon-archivo"), aviso = $("buzon-aviso");
  const elegidos = $("buzon-elegidos"), enviar = $("buzon-enviar");
  const ACEPTADOS = /\.(jpe?g|png|webp|pdf)$/i, MAX_ARCHIVOS = 10;   // fotos y PDF; la compu vuelve a revisar con su lista blanca
  let archivos = [], mostrado = "";   // mostrado: el último aviso de «no se puede mandar» que se puso

  function burbuja({mio, desde, texto: t, adjuntos = [], fecha, estado}) {
    const m = el("div", "", "msg " + (mio ? "mio" : "otro"));
    const quien = !mio ? "Organizador" : desde === "celular" || estado ? "Vos, desde el celular" : "Vos";
    m.append(el("p", quien, "msg-de"), ...(t ? [el("p", t, "msg-texto")] : []),
      ...adjuntos.map(n => el("p", "📎 " + n, "msg-adjunto")), el("p", Panel.fecha(new Date(fecha)), "msg-fecha"));
    if (estado) m.append(el("p", estado === "esperando" ? "Enviado, esperando a la compu" : "La compu no lo aceptó: " + estado, "msg-estado"));
    return m;
  }

  function pintar(datos) {
    const propios = Envio.enviados().filter(e => e.tipo === "mensaje").map(e => ({...e, mio: true}));
    const todos = [...(datos.buzon?.mensajes || []), ...propios];
    lista.replaceChildren(...(todos.length ? todos.map(burbuja) : [el("p", "Todavía no hay mensajes.", "vacio")]));
    lista.scrollTop = lista.scrollHeight;
    enviar.disabled = !Api.vivo;
    if (!Api.vivo || aviso.textContent === mostrado) aviso.textContent = Api.AVISO;
    mostrado = Api.AVISO;
  }

  function elegir(lista) {
    const maxMb = window.ESTADO?.buzon?.max_mb || 25;
    const malo = lista.find(f => !ACEPTADOS.test(f.name)) || lista.find(f => f.size > maxMb * 2 ** 20);
    if (malo || lista.length > MAX_ARCHIVOS) {
      aviso.textContent = malo ? `«${malo.name}» no se puede: solo fotos (JPG, PNG, WEBP) o PDF de hasta ${maxMb} MB.` : `Máximo ${MAX_ARCHIVOS} archivos.`;
      return;
    }
    archivos = lista;
    elegidos.textContent = archivos.length ? "Adjuntos: " + archivos.map(f => f.name).join(", ") : "";
    aviso.textContent = "";
  }

  async function mandar(ev) {
    ev.preventDefault();
    if (!texto.value.trim() && !archivos.length) { aviso.textContent = "Escribí algo o adjuntá un archivo."; return; }
    enviar.disabled = true;
    aviso.textContent = archivos.length ? "Subiendo los archivos…" : "Enviando…";
    try {
      await Envio.mandar("mensaje", {texto: texto.value.trim()}, archivos);
      texto.value = "";
      elegir([]);
      aviso.textContent = "Enviado, esperando a la compu.";
    } catch (e) { aviso.textContent = e.message; }
    enviar.disabled = !Api.vivo;
  }

  archivo.addEventListener("change", () => { elegir([...archivo.files]); archivo.value = ""; });
  $("buzon-form").addEventListener("submit", mandar);
  const refrescar = datos => Dom.repintar(lista, JSON.stringify([datos.buzon, Envio.enviados(), Api.AVISO]), () => pintar(datos));
  refrescar(window.ESTADO);
  Dom.alEstado(refrescar);
})();
