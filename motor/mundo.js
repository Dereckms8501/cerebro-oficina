// El mundo de la oficina: un edificio visto de lado, como una casa de muñecas. Los cuartos van en pisos (filas), en
// el orden de los <script> de plantilla.html, con una losa entre piso y piso y, a la izquierda, el hueco de la
// escalera que recorre todos los pisos. Los cuartos vecinos del mismo piso se comunican por puertas abiertas.
window.Mundo = (() => {
  const {ANCHO, ALTO, PASO, r} = Sectores;
  const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CARA = 10;              // alto de la cara del muro que mira hacia uno: le da profundidad
  const HUECO = 32;             // ancho del hueco de la escalera (muro de afuera de 8 px + 20 px de gradas + medio muro)
  const LOSA = 6, PISO = ALTO + LOSA;
  const fondos = new Map();
  let casa = medidas(1, 1), cuartos = [];

  // Todos los cuartos dibujados (aunque no tengan agentes) y, al final, uno sencillo por cada sector que no exista.
  function armar(agentes) {
    const lista = [...Sectores.lista];
    for (const a of agentes) {
      const id = a.sector || "nuevos";
      if (!lista.some(s => s.id === id)) lista.push(Sectores.simple(id, Sectores.nombre(a.sector)));
    }
    return lista;
  }

  function medidas(cols, n) {
    const filas = Math.ceil(n / cols);
    return {cols, filas, ancho: HUECO + cols * ANCHO, alto: filas * PISO - LOSA};
  }

  // Ubica cada cuarto en su piso y columna (ox, oy = esquina de arriba a la izquierda en el mundo).
  function acomodar(lista, cols) {
    cuartos = lista;
    casa = medidas(cols, lista.length);
    lista.forEach((s, i) => Object.assign(s, {fila: Math.floor(i / cols), ox: HUECO + (i % cols) * ANCHO, oy: Math.floor(i / cols) * PISO}));
    return casa;
  }

  const cuartoEn = (x, y) => cuartos.find(s => x >= s.ox && x < s.ox + ANCHO && y >= s.oy && y < s.oy + ALTO) || null;
  const fila = y => Math.max(0, Math.min(casa.filas - 1, Math.floor(y / PISO)));

  function fondo(s) {
    if (!fondos.has(s.id)) {
      const c = Object.assign(document.createElement("canvas"), {width: ANCHO, height: ALTO});
      s.fondo(c.getContext("2d"));
      fondos.set(s.id, c);
    }
    return fondos.get(s.id);
  }

  // Un cuarto: el cielo detrás de sus ventanas, el fondo fijo encima y lo que se mueve, recortado al cuarto.
  function pintar(g, s, t, ocupados, noche) {
    g.save();
    g.translate(s.ox, s.oy);
    Cielo.pintar(g, s, t, noche);
    g.drawImage(fondo(s), 0, 0);
    g.beginPath();
    g.rect(0, 0, ANCHO, ALTO);
    g.clip();
    s.animar?.(g, t, QUIETO, ocupados, noche);
    g.restore();
  }

  // Tapa del muro vista desde arriba: luz a la izquierda, sombra a la derecha.
  function tapa(g, x0, y, h) {
    r(g, x0, y, 8, h, "#5a6988");
    r(g, x0, y, 1, h, "#8b9bb4");
    r(g, x0 + 7, y, 1, h, "#3a4466");
  }

  // Cara del muro que mira hacia uno (ladrillo) y, si hay puerta, el marco de madera alrededor.
  function cara(g, x0, y, marco) {
    r(g, x0, y, 8, CARA, "#3a4466");
    for (let k = 3; k < CARA - 1; k += 3) r(g, x0 + 1, y + k, 6, 1, "#262b44");
    r(g, x0, y + CARA - 1, 8, 1, "#181425");
    if (!marco) return;
    r(g, x0 - 2, y, 12, 2, "#e4a672");
    r(g, x0 - 2, y + 2, 2, CARA - 2, "#b86f50");
    r(g, x0 + 8, y + 2, 2, CARA - 2, "#733e39");
  }

  // Muro de 8 px centrado en x (en el piso que empieza en y0); con puerta queda abierto en la franja PASO.
  function muro(g, x, y0, puerta) {
    const x0 = x - 4, alto = puerta ? PASO[0] : ALTO;
    g.save();
    g.translate(0, y0);
    r(g, x0 + 8, 0, 2, alto, "rgba(0,0,0,.22)");   // sombra transparente: se deja así a propósito
    tapa(g, x0, 0, alto - CARA);
    cara(g, x0, alto - CARA, puerta);
    if (puerta) {
      r(g, x0 - 2, PASO[0], 12, 3, "rgba(0,0,0,.3)");                 // sombra del dintel (transparente a propósito)
      r(g, x0 + 2, PASO[0] + 3, 4, PASO[1] - PASO[0] - 3, "#b86f50");   // umbral: tablita de madera a ras del piso
      r(g, x0 + 2, PASO[0] + 3, 1, PASO[1] - PASO[0] - 3, "#e4a672");
      r(g, x0 + 5, PASO[0] + 3, 1, PASO[1] - PASO[0] - 3, "#733e39");
      r(g, x0 - 2, PASO[1], 12, 2, "#e4a672");
      tapa(g, x0, PASO[1] + 2, ALTO - PASO[1] - 2);
    }
    g.restore();
  }

  // Gradas vistas desde arriba: escalones claros con su borde oscuro y una baranda de madera a cada lado.
  function gradas(g, x, y, w, h) {
    r(g, x, y, w, h, "#5a6988");
    for (let k = 0; k < h; k += 4) { r(g, x, y + k, w, 1, "#8b9bb4"); r(g, x, y + k + 3, w, 1, "#3a4466"); }
    r(g, x, y, 2, h, "#b86f50");
    r(g, x + w - 2, y, 2, h, "#733e39");
  }

  // Descanso de la escalera en cada piso: piso de madera a la altura de las puertas.
  function descanso(g, x, y, w, h) {
    r(g, x, y, w, h, "#b86f50");
    for (let k = 4; k < h; k += 6) r(g, x, y + k, w, 1, "#733e39");
    r(g, x, y, w, 1, "#e4a672");
  }

  // El hueco de la escalera: muro de afuera, pared al fondo arriba, gradas entre descansos y piso abajo.
  function escalera(g) {
    const x = 8, w = HUECO - 12;
    r(g, x, 0, w, PASO[0], "#3a4466");
    for (let k = 6; k < PASO[0]; k += 6) r(g, x, k, w, 1, "#262b44");
    for (let f = 0; f < casa.filas; f++) {
      const y = f * PISO;
      descanso(g, x, y + PASO[0], w, PASO[1] - PASO[0]);
      if (f < casa.filas - 1) gradas(g, x, y + PASO[1], w, PISO - (PASO[1] - PASO[0]));
    }
    descanso(g, x, casa.alto - ALTO + PASO[1], w, ALTO - PASO[1]);
    tapa(g, 0, 0, casa.alto);
  }

  // Losa entre un piso y el de abajo (deja libre el hueco de la escalera).
  function losa(g, y) {
    r(g, HUECO - 4, y, casa.ancho - HUECO + 4, LOSA, "#5a6988");
    r(g, HUECO - 4, y, casa.ancho - HUECO + 4, 1, "#8b9bb4");
    r(g, HUECO - 4, y + LOSA - 1, casa.ancho - HUECO + 4, 1, "#3a4466");
  }

  // Muros, losas y escalera de todo el edificio. El último cuarto de cada piso cierra con un muro sin puerta.
  function edificio(g) {
    escalera(g);
    for (let f = 0; f < casa.filas; f++) {
      const y = f * PISO, n = Math.min(casa.cols, cuartos.length - f * casa.cols);
      for (let i = 0; i < n; i++) muro(g, HUECO + i * ANCHO, y, true);
      muro(g, HUECO + n * ANCHO - 4, y, false);
      if (f < casa.filas - 1) losa(g, y + ALTO);
    }
  }

  return {QUIETO, HUECO, armar, medidas, acomodar, cuartoEn, fila, pintar, edificio, casa: () => casa};
})();
