// Cámara de la oficina (a pantalla completa): un solo acercamiento, con escala entera para que el pixel art se vea
// nítido (en la compu se ven unos 2 cuartos de ancho; en el celular parado, un poco más de 1). Arranca centrada en
// el edificio y se mueve arrastrando (mouse o dedo), con la rueda o con las flechas, sin pasarse del borde.
window.Camara = (() => {
  const {ANCHO} = Sectores, {QUIETO} = Mundo;
  const lienzo = document.getElementById("lienzo"), caja = document.getElementById("oficina");
  const TOQUE = 5;   // menos movimiento que esto (pixeles de pantalla) cuenta como un toque, no como arrastre
  // c = centro de la vista (mundo), z = escala; oc es a dónde va el centro (la rueda y las flechas se mueven suave).
  let casa = null, sectores = [], z = 1, c = [0, 0], oc = [0, 0], arrastre = null, alTocar = () => false, alAcomodar = () => {};

  // Corrimiento en pantalla: redondeado al pixel para que el dibujo no tiemble.
  const desde = () => [Math.round(lienzo.width / 2 - c[0] * z), Math.round(lienzo.height / 2 - c[1] * z)];

  // Columnas con la forma que mejor calza con la pantalla (4 x 2 acostado, 2 x 4 en celular parado). Un hueco vacío
  // en el último piso resta 30 %, para preferir edificios completos.
  function columnas(W, H) {
    const n = sectores.length;
    let mejor = null;
    for (let k = 1; k <= n; k++) {
      const m = Mundo.medidas(k, n), nota = Math.min(W / m.ancho, H / m.alto) * (m.cols * m.filas > n ? .7 : 1);
      if (!mejor || nota > mejor.nota) mejor = {k, nota};
    }
    return mejor.k;
  }

  // El centro no deja ver más allá del edificio (techo arriba y un poco de césped abajo); si en un eje cabe entero,
  // queda centrado.
  function sujetar([x, y]) {
    const eje = (v, a, b, l) => (v >= b - a ? (a + b) / 2 : Math.min(b - v / 2, Math.max(a + v / 2, l)));
    return [eje(lienzo.width / z, 0, casa.ancho, x), eje(lienzo.height / z, -6, casa.alto + 8, y)];
  }

  function medir() {
    const W = caja.clientWidth, H = caja.clientHeight;
    if (!W || !H || !sectores.length) return;
    Object.assign(lienzo, {width: W, height: H});
    lienzo.style.width = W + "px";
    lienzo.style.height = H + "px";
    const k = columnas(W, H), nueva = k !== casa?.cols;
    if (nueva) {   // cambió la forma del edificio (al abrir, girar el celular u otra ventana): se vuelve al centro
      casa = Mundo.acomodar(sectores, k);
      alAcomodar();
    }
    z = Math.max(1, Math.round(W / (2 * ANCHO)));
    c = oc = sujetar(nueva ? [casa.ancho / 2, casa.alto / 2] : oc);
  }

  // Los cuartos nuevos van al final, así que con las mismas columnas nadie cambia de lugar.
  function armar(lista) {
    sectores = lista;
    if (casa) casa = Mundo.acomodar(lista, casa.cols);
    medir();
  }

  function paso(dt) {
    if (arrastre?.movio) return;
    const k = QUIETO ? 1 : 1 - Math.exp(-dt * 8);
    c = Math.hypot(oc[0] - c[0], oc[1] - c[1]) < .2 ? oc : c.map((v, i) => v + (oc[i] - v) * k);
  }

  function aMundo(ev) {
    const caj = lienzo.getBoundingClientRect(), [tx, ty] = desde();
    return [(ev.clientX - caj.left - tx) / z, (ev.clientY - caj.top - ty) / z];
  }

  // Mover la vista por (dx, dy) pixeles de pantalla.
  const mover = (dx, dy) => { oc = sujetar([oc[0] + dx / z, oc[1] + dy / z]); };

  // Arrastrar con el mouse o el dedo. Si casi no se movió, cuenta como un toque (abre la ficha del personaje).
  lienzo.addEventListener("pointerdown", ev => {
    if (ev.button === 0) arrastre = {x: ev.clientX, y: ev.clientY, c, movio: false};
  });
  lienzo.addEventListener("pointermove", ev => {
    if (!arrastre) return;
    const dx = ev.clientX - arrastre.x, dy = ev.clientY - arrastre.y;
    if (!arrastre.movio && Math.hypot(dx, dy) < TOQUE) return;
    if (!arrastre.movio) lienzo.setPointerCapture(ev.pointerId);
    arrastre.movio = true;
    lienzo.classList.add("arrastrando");
    c = oc = sujetar([arrastre.c[0] - dx / z, arrastre.c[1] - dy / z]);
  });
  lienzo.addEventListener("pointerup", ev => {
    const a = arrastre;
    arrastre = null;
    lienzo.classList.remove("arrastrando");
    if (a && !a.movio) alTocar(ev);
  });
  lienzo.addEventListener("pointercancel", () => { arrastre = null; lienzo.classList.remove("arrastrando"); });
  // Rueda o trackpad (la página no tiene scroll, así que la rueda siempre mueve el edificio).
  lienzo.addEventListener("wheel", ev => {
    ev.preventDefault();
    const f = ev.deltaMode === 1 ? 16 : 1;
    if (ev.shiftKey && !ev.deltaX) mover(ev.deltaY * f, 0); else mover(ev.deltaX * f, ev.deltaY * f);
  }, {passive: false});
  lienzo.addEventListener("keydown", ev => {
    const d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[ev.key];
    if (!d) return;
    ev.preventDefault();
    mover(d[0] * lienzo.width / 4, d[1] * lienzo.height / 4);
  });
  // Se vuelve a medir cuando cambia el tamaño de la ventana (o se gira el celular).
  new ResizeObserver(medir).observe(caja);

  return {
    armar, paso, aMundo,
    zoom: () => z,
    arrastrando: () => !!arrastre?.movio,
    // Lo que se ve, en coordenadas del mundo: [x0, x1, y0, y1].
    rango: () => { const [tx, ty] = desde(); return [-tx / z, (lienzo.width - tx) / z, -ty / z, (lienzo.height - ty) / z]; },
    aPantalla: (x, y) => { const [tx, ty] = desde(); return [x * z + tx, y * z + ty]; },
    aplicar: g => { const [tx, ty] = desde(); g.setTransform(z, 0, 0, z, tx, ty); },
    alTocar: fn => { alTocar = fn; },
    alAcomodar: fn => { alAcomodar = fn; },
  };
})();
