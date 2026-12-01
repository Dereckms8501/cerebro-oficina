// Pantallas propias del celular: Hoy (el resumen del día), Ajustes (la llave) y el botón Oficina del menú.
// Todo es de solo lectura: aquí no se aprueba ni se revoca nada.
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

  $("ir-oficina").addEventListener("click", () => Menu.cerrar());
})();
