// Vista ampliada ("Ver de cerca"): una tarjeta con el cuarto del personaje y él de cuerpo entero (FichaFondo), y
// debajo su nombre y cómo está. En la compu es una tarjeta centrada; en el celular ocupa casi toda la pantalla.
window.Cerca = (() => {
  const {el} = Dom;
  const dialogo = document.getElementById("cerca"), lienzo = document.getElementById("cerca-lienzo");
  const texto = document.getElementById("cerca-texto");
  let actual = null;

  function abrir(id) {
    const a = Dom.agente(id);
    if (!a) return;
    actual = a;
    texto.replaceChildren(el("h2", a.nombre, "", {id: "cerca-nombre"}), Dom.chip(Panel.situacion(Dom.datosDe(id))));
    lienzo.setAttribute("aria-label", "Personaje de " + a.nombre + " en su cuarto");
    if (!dialogo.open) dialogo.showModal();
    FichaFondo.montar(lienzo, a, () => dialogo.open && actual === a);
  }

  document.getElementById("cerca-cerrar").addEventListener("click", () => dialogo.close());
  FichaFondo.cerrarAfuera(dialogo);
  dialogo.addEventListener("close", () => { actual = null; });

  return {abrir};
})();
