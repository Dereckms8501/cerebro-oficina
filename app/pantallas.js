// Pantallas propias del celular: Hoy (el resumen del día), Ajustes (la llave y el PIN) y el botón Oficina del menú.
// El buzón y los pedidos están en buzon.js y pedidos.js; los permisos concedidos no se revocan desde aquí.
(() => {
  const {el} = Dom;
  const $ = id => document.getElementById(id);

  // ---------- Hoy: Markdown mínimo y seguro (títulos, listas, párrafos y **negritas**), siempre con textContent ----------
  function enLinea(nodo, texto) {
    texto.split(/\*\*(.+?)\*\*/).forEach((parte, i) => { if (parte) nodo.append(i % 2 ? el("b", parte) : parte); });
    return nodo;
  }

  function convertir(md) {
    const nodos = [];
    let lista = null;
    for (const linea of md.split(/\r?\n/)) {
      const t = linea.trim(), titulo = t.match(/^(#{1,6})\s+(.*)/), item = t.match(/^(?:[-*+]|\d+[.)])\s+(.*)/);
      if (!item) lista = null;
      if (titulo) nodos.push(enLinea(el("h" + Math.min(6, titulo[1].length + 2)), titulo[2]));
      else if (item) {
        if (!lista) nodos.push(lista = el("ul"));
        lista.append(enLinea(el("li"), item[1]));
      } else if (t) nodos.push(enLinea(el("p"), t));
    }
    return nodos;
  }

  const hoy = $("vista-hoy");
  const pintarHoy = datos => Dom.repintar(hoy, datos.hoy || "", () => hoy.replaceChildren(
    ...(datos.hoy ? convertir(datos.hoy) : [el("p", "Todavía no hay resumen de hoy.", "vacio")])));
  pintarHoy(window.ESTADO);
  Dom.alEstado(pintarHoy);

  // ---------- Ajustes: pegar o borrar la llave ----------
  const campo = $("llave"), aviso = $("llave-aviso");
  const contar = () => { aviso.textContent = Carga.llave() ? "Hay una llave guardada en este aparato." : "No hay ninguna llave guardada."; };

  $("llave-form").addEventListener("submit", ev => {
    ev.preventDefault();
    const valor = campo.value.trim();
    if (!/^(github_pat_|ghp_)\w{20,}$/.test(valor)) { aviso.textContent = "Eso no parece una llave de GitHub (empieza con github_pat_)."; return; }
    Carga.guardar(valor);
    campo.value = "";
    aviso.textContent = "Llave guardada. Bajando los datos…";
    Carga.actualizar().then(() => { aviso.textContent = $("datos-aviso").textContent; });   // el resultado: bien o qué falló
  });
  $("llave-borrar").addEventListener("click", () => {
    Carga.olvidar();
    aviso.textContent = "Llave borrada de este aparato. Para anularla del todo, revocala en GitHub (está en la guía).";
  });
  $("guia").href = Carga.GUIA;
  contar();

  // ---------- Ajustes: el PIN que firma lo que se manda (se guarda la llave sacada de él, nunca el PIN) ----------
  const pin = $("pin"), avisoPin = $("pin-aviso"), confirmar = $("pin-confirmar");
  const TEXTOS = {falta: "Todavía no pusiste el PIN en este aparato.", cambio: "Escribí el PIN nuevo que pusiste en la compu.",
    dudar: "El PIN se cambió en la compu. Si no fuiste vos, no lo escribás.",
    vieja: "Por una mejora de seguridad, escribí tu PIN otra vez (solo esta vez).", listo: "Hay un PIN guardado en este aparato."};
  const MINIMO = 12;   // las mismas reglas que configurar_pin.py
  const problema = p => p.length < MINIMO ? `Muy corto: el PIN tiene al menos ${MINIMO} caracteres, igual que en la compu.`
    : /^\d+$/.test(p) ? "No puede ser solo números: mejor usá 4 palabras al azar."
    : new Set(p).size === 1 ? "No puede ser un mismo carácter repetido." : "";
  let confirmada = "";   // la sal nueva que el dueño confirmó: hasta entonces no se deja escribir el PIN

  async function contarPin() {
    const sal = window.ESTADO?.firma?.sal, estado = await Firma.estado(sal), dudar = estado === "cambio" && confirmada !== sal;
    pin.disabled = dudar;
    confirmar.hidden = !dudar;
    avisoPin.textContent = TEXTOS[dudar ? "dudar" : estado];
  }

  $("pin-form").addEventListener("submit", async ev => {
    ev.preventDefault();
    const firma = window.ESTADO?.firma;
    if (!firma) { avisoPin.textContent = "Primero configurá el PIN en la compu (Configurar PIN.bat) y esperá a que se actualice esta app."; return; }
    if (pin.disabled) return;
    if (problema(pin.value)) { avisoPin.textContent = problema(pin.value); return; }
    avisoPin.textContent = "Guardando…";
    try {
      await Firma.guardarPin(pin.value, firma);
      avisoPin.textContent = "PIN guardado. Si no es el mismo de la compu, lo que mandés se va a rechazar.";
    } catch { avisoPin.textContent = "No se pudo guardar el PIN en este aparato."; }
    pin.value = "";
    Envio.revisar();
    Carga.actualizar();   // con el PIN ya se pueden revisar y mostrar los personajes
  });
  confirmar.addEventListener("click", async () => {
    confirmada = window.ESTADO?.firma?.sal || "";
    await contarPin();
    pin.focus();
  });
  $("pin-borrar").addEventListener("click", async () => {
    await Firma.borrarPin().catch(() => {});
    await contarPin();
    Envio.revisar();
  });
  contarPin();
  Dom.alEstado(contarPin);

  $("ir-oficina").addEventListener("click", () => Menu.cerrar());
})();
