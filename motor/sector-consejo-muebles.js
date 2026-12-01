// Muebles del Camarote del Capitán (barco pirata). Va aparte para que sector-consejo.js no pase de 300 líneas;
// tiene que cargarse ANTES que sector-consejo.js.
window.ConsejoMuebles = (() => {
  const {r, mueble, circulo, linea} = Sectores;
  const BITACORAS = ["#733e39", "#a22633", "#265c42", "#124e89", "#b86f50", "#68386c", "#be4a2f"];

  function escritorio(g, x, w, alto = 7) {
    mueble(g, x, 58, w, alto, "#b86f50", "#733e39", 4);
    r(g, x + 3, 59 + alto, w - 6, 1, "#3e2731");
    for (const px of [x + 1, x + w - 3]) r(g, px, 62 + alto, 2, 3, "#3e2731");
  }

  function vela(g, x, yTope) {
    r(g, x - 2, yTope + 6, 5, 1, "#feae34"); r(g, x - 1, yTope + 2, 3, 4, "#ead4aa"); r(g, x - 1, yTope + 2, 1, 4, "#ffffff");
  }

  function estanteBitacoras(g) {   // estantería de pared con bitácoras y un barquito en botella
    r(g, 16, 8, 42, 36, "#3e2731"); r(g, 15, 7, 44, 1, "#b86f50");
    for (const y of [22, 38]) { r(g, 15, y, 44, 2, "#b86f50"); r(g, 15, y + 2, 44, 1, "#733e39"); }
    let x = 17;
    for (let i = 0; x < 40; i++) {
      const c = BITACORAS[i % BITACORAS.length], h = 9 + (i * 5) % 4, w = 2 + (i % 2);
      r(g, x, 22 - h, w, h, c); r(g, x, 22 - h + 2, w, 1, "#feae34");
      x += w + (i % 4 === 3 ? 1 : 0);
    }
    r(g, 42, 15, 12, 6, "rgba(44,232,245,.35)"); r(g, 54, 17, 2, 2, "rgba(44,232,245,.35)"); r(g, 56, 17, 1, 2, "#b86f50");
    r(g, 44, 19, 7, 1, "#733e39"); r(g, 46, 16, 2, 3, "#ffffff"); r(g, 48, 17, 1, 2, "#ffffff");
    for (let i = 0; i < 6; i++) r(g, 18 + i * 3, 38 - 8 + (i % 2), 3, 8 - (i % 2), BITACORAS[(i + 3) % BITACORAS.length]);
    r(g, 38, 34, 10, 3, "#ead4aa"); r(g, 37, 34, 1, 3, "#b86f50"); r(g, 48, 34, 1, 3, "#b86f50");   // pergamino enrollado
    circulo(g, 53, 34, 3, "#feae34"); circulo(g, 53, 34, 2, "#ffffff"); r(g, 53, 32, 1, 2, "#181425");   // reloj de barco
  }

  function timon(g) {   // timón decorativo en la pared, detrás de la silla del capitán
    const cx = 128, cy = 24;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, x = Math.round(cx + 16 * Math.cos(a)), y = Math.round(cy + 16 * Math.sin(a));
      linea(g, cx, cy, x, y, "#733e39");
      circulo(g, x, y, 1, "#b86f50");
    }
    for (const [rad, c] of [[12, "#733e39"], [11, "#b86f50"], [10, "#b86f50"], [9, "#3e2731"]]) {
      for (let a = 0; a < Math.PI * 2; a += .04) r(g, Math.round(cx + rad * Math.cos(a)), Math.round(cy + rad * Math.sin(a)), 1, 1, c);
    }
    for (let k = 0; k < 8; k++) linea(g, cx, cy, Math.round(cx + 9 * Math.cos(k * Math.PI / 4)), Math.round(cy + 9 * Math.sin(k * Math.PI / 4)), "#733e39");
    circulo(g, cx, cy, 3, "#feae34"); circulo(g, cx - 1, cy - 1, 1, "#fee761");
  }

  function carta(g) {   // carta náutica clavada en la pared y un catalejo en dos ganchos
    r(g, 198, 8, 42, 28, "#e4a672"); r(g, 199, 9, 40, 26, "#ead4aa");
    for (const [x, y, w] of [[202, 14, 8], [204, 15, 9], [221, 24, 7], [222, 25, 9], [212, 29, 6]]) r(g, x, y, w, 1, "#b86f50");
    for (let k = 0; k < 9; k++) r(g, 208 + k * 2, 17 + Math.round(Math.sin(k * .8) * 3), 1, 1, "#a22633");
    linea(g, 226, 22, 228, 24, "#e43b44"); linea(g, 228, 22, 226, 24, "#e43b44");
    r(g, 233, 11, 1, 7, "#5a6988"); r(g, 230, 14, 7, 1, "#5a6988"); r(g, 233, 12, 1, 2, "#e43b44");   // rosa de los vientos
    for (const [x, y] of [[199, 9], [238, 9], [199, 34], [238, 34]]) r(g, x, y, 1, 1, "#3e2731");
    for (const x of [204, 226]) r(g, x, 40, 2, 3, "#3e2731");
    r(g, 202, 38, 28, 3, "#feae34"); r(g, 202, 38, 28, 1, "#fee761"); r(g, 202, 37, 5, 5, "#b86f50"); r(g, 229, 39, 2, 1, "#2ce8f5");
  }

  function cuerda(g) {   // cuerda colgada en guirnalda y un rollo en un gancho
    for (let x = 0; x < 256; x++) {
      const y = 5 + Math.round(3 * Math.abs(Math.sin(x / 42 * Math.PI)));
      r(g, x, y, 1, 1, x % 3 ? "#e4a672" : "#b86f50");
    }
    for (let k = 0; k < 4; k++) {
      for (let a = 0; a < Math.PI * 2; a += .1) r(g, Math.round(66 + (3 + k * .5) * Math.cos(a)), Math.round(33 + (5 - k * .4) * Math.sin(a)), 1, 1, k % 2 ? "#b86f50" : "#e4a672");
    }
    r(g, 65, 26, 2, 2, "#3e2731");
  }

  function barril(g, x, y) {
    r(g, x, y + 2, 11, 12, "#b86f50");
    for (const k of [2, 5, 8]) r(g, x + k, y + 2, 1, 12, "#733e39");
    for (const k of [4, 11]) r(g, x, y + k, 11, 1, "#5a6988");
    r(g, x + 1, y, 9, 3, "#e4a672"); r(g, x + 2, y + 1, 7, 1, "#c28569");
    r(g, x + 1, y + 14, 9, 1, "rgba(24,20,37,.35)");
  }

  function escritorioTiempo(g) {   // tiempo: reloj de arena, bitácora abierta y cronómetro
    escritorio(g, 20, 38);
    r(g, 23, 47, 7, 1, "#733e39"); r(g, 23, 57, 7, 1, "#733e39"); r(g, 23, 48, 1, 9, "#733e39"); r(g, 29, 48, 1, 9, "#733e39");
    for (let k = 0; k < 4; k++) { r(g, 24 + k, 48 + k, 5 - 2 * k, 1, "rgba(192,203,220,.5)"); r(g, 24 + k, 56 - k, 5 - 2 * k, 1, "rgba(192,203,220,.5)"); }
    r(g, 34, 59, 6, 4, "#ffffff"); r(g, 40, 59, 6, 4, "#ead4aa"); r(g, 40, 59, 1, 4, "#733e39");
    for (const y of [60, 62]) r(g, 35, y, 4, 1, "#8b9bb4");
    r(g, 49, 54, 8, 5, "#733e39"); circulo(g, 53, 56, 2, "#ffffff"); r(g, 53, 55, 1, 2, "#181425");
  }

  function escritorioCapitan(g) {   // organizador: silla alta, rollo de mapas, tintero, bitácora y candelero
    r(g, 117, 41, 22, 18, "#733e39"); r(g, 119, 43, 18, 15, "#a22633"); r(g, 119, 43, 18, 1, "#e43b44");
    for (const x of [119, 127, 136]) r(g, x, 42, 1, 1, "#feae34");
    escritorio(g, 102, 52, 8);
    for (const x of [106, 120, 134]) { r(g, x, 68, 12, 3, "#3e2731"); r(g, x + 1, 68, 10, 1, "#feae34"); }
    r(g, 105, 57, 11, 3, "#ead4aa"); r(g, 104, 57, 1, 3, "#b86f50"); r(g, 116, 57, 1, 3, "#b86f50");
    r(g, 120, 58, 4, 4, "#262b44"); linea(g, 122, 57, 126, 50, "#ffffff");
    r(g, 130, 60, 7, 4, "#ffffff"); r(g, 137, 60, 7, 4, "#ead4aa"); r(g, 137, 60, 1, 4, "#a22633");
    vela(g, 150, 52); r(g, 149, 57, 3, 2, "#feae34");
  }

  function escritorioRevisor(g) {   // revisor: lista con chulitos, lupa y sello
    escritorio(g, 196, 42);
    r(g, 200, 58, 10, 7, "#ffffff");
    for (const y of [59, 61, 63]) { r(g, 201, y, 1, 1, "#3e8948"); r(g, 202, y - 1, 1, 1, "#3e8948"); r(g, 204, y, 5, 1, "#8b9bb4"); }
    for (let a = 0; a < Math.PI * 2; a += .3) r(g, Math.round(216 + 2 * Math.cos(a)), Math.round(60 + 2 * Math.sin(a)), 1, 1, "#feae34");
    linea(g, 218, 62, 221, 64, "#733e39");
    r(g, 226, 57, 3, 4, "#733e39"); r(g, 225, 61, 5, 2, "#e43b44"); r(g, 231, 60, 5, 4, "#c0cbdc");
  }

  function mesaFinanzas(g) {   // finanzas: libro de cuentas y balanza
    mueble(g, 18, 104, 28, 6, "#b86f50", "#733e39", 4);
    for (const x of [19, 43]) r(g, x, 114, 2, 3, "#3e2731");
    r(g, 21, 105, 12, 4, "#ffffff"); r(g, 27, 105, 1, 4, "#c0cbdc");
    for (const y of [106, 108]) { r(g, 22, y, 4, 1, "#3e8948"); r(g, 28, y, 4, 1, "#a22633"); }
    r(g, 39, 97, 1, 9, "#feae34"); r(g, 34, 97, 11, 1, "#feae34");
    r(g, 33, 100, 4, 1, "#feae34"); r(g, 42, 99, 4, 1, "#feae34"); r(g, 37, 104, 5, 1, "#733e39");
  }

  function cofre(g) {   // cofre abierto lleno de monedas
    r(g, 54, 93, 24, 9, "#b86f50"); r(g, 54, 93, 24, 1, "#e4a672"); r(g, 54, 96, 24, 1, "#feae34");
    r(g, 54, 102, 24, 12, "#733e39");
    for (const x of [60, 66, 72]) r(g, x, 103, 1, 11, "#3e2731");
    for (const y of [104, 111]) r(g, 54, y, 24, 1, "#feae34");
    r(g, 64, 106, 4, 3, "#feae34"); r(g, 65, 107, 2, 1, "#3e2731");
    for (let k = 0; k < 22; k++) r(g, 55 + k, 100 - Math.round(2 * Math.sin(k / 22 * Math.PI)) - (k % 3 === 0 ? 1 : 0), 1, 3, k % 2 ? "#feae34" : "#fee761");
    r(g, 60, 99, 2, 2, "#e43b44"); r(g, 70, 98, 2, 2, "#0099db");
    for (const [x, n] of [[81, 4], [85, 3], [83, 2]]) for (let i = 0; i < n; i++) r(g, x, 113 - i * 2, 3, 2, i % 2 ? "#fee761" : "#feae34");
    r(g, 89, 115, 2, 1, "#feae34"); r(g, 79, 116, 2, 1, "#fee761");
  }

  function mesaMapas(g) {   // la mesa grande con el mapa, compás de puntas y una vela
    mueble(g, 94, 98, 68, 10, "#b86f50", "#733e39", 4);
    for (const x of [96, 158]) r(g, x, 112, 3, 4, "#3e2731");
    r(g, 98, 99, 60, 8, "#ead4aa"); r(g, 98, 99, 60, 1, "#e4a672");
    for (const [x, y, w] of [[104, 102, 7], [105, 103, 5], [126, 101, 5], [125, 102, 8], [140, 104, 6]]) r(g, x, y, w, 1, "#63c74d");
    for (let k = 0; k < 10; k++) r(g, 110 + k * 3, 103 + Math.round(Math.sin(k) * 1.5), 1, 1, "#a22633");
    r(g, 140, 102, 1, 1, "#e43b44"); r(g, 141, 103, 1, 1, "#e43b44"); r(g, 139, 103, 1, 1, "#e43b44");
    circulo(g, 150, 103, 3, "#feae34"); circulo(g, 150, 103, 2, "#ffffff");
    linea(g, 118, 99, 115, 106, "#8b9bb4"); linea(g, 118, 99, 121, 106, "#8b9bb4");
    vela(g, 99, 92);
  }

  function navegante(g) {   // puesto libre: mesita con sextante
    mueble(g, 198, 104, 30, 6, "#b86f50", "#733e39", 4);
    for (const x of [199, 225]) r(g, x, 114, 2, 3, "#3e2731");
    for (let a = 0; a <= Math.PI / 2; a += .1) r(g, Math.round(206 + 6 * Math.cos(a + Math.PI / 4)), Math.round(110 - 6 * Math.sin(a + Math.PI / 4)), 1, 1, "#feae34");
    linea(g, 206, 104, 206, 99, "#feae34"); r(g, 214, 105, 9, 4, "#ffffff"); r(g, 215, 106, 6, 1, "#8b9bb4");
  }

  function bodega(g) {   // barriles y un cofre chico en el piso del fondo
    barril(g, 96, 120); barril(g, 168, 118); barril(g, 181, 122);
    r(g, 154, 128, 12, 8, "#733e39"); r(g, 154, 128, 12, 2, "#b86f50"); r(g, 154, 131, 12, 1, "#feae34"); r(g, 159, 130, 2, 3, "#feae34");
  }

  function todos(g) {
    estanteBitacoras(g); timon(g); carta(g); cuerda(g);
    barril(g, 60, 52); barril(g, 72, 55); barril(g, 233, 98);
    escritorioTiempo(g); escritorioCapitan(g); escritorioRevisor(g);
    mesaFinanzas(g); cofre(g); mesaMapas(g); navegante(g); bodega(g);
  }

  return {linea, todos};
})();
