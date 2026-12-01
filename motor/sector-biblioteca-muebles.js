// Muebles de la Biblioteca del Árbol. Va en un archivo aparte para que sector-biblioteca.js no pase de 300 líneas;
// tiene que cargarse ANTES que sector-biblioteca.js.
window.BibliotecaMuebles = (() => {
  const {r, mueble, circulo, linea} = Sectores;
  const TAPAS = ["#a22633", "#124e89", "#3e8948", "#feae34", "#68386c", "#d77643", "#265c42", "#b55088"];

  // Elipse de un pixel de grosor (anillos de la esfera armilar, aros de ventanas).
  function anillo(g, cx, cy, rx, ry, c, desde = 0, hasta = Math.PI * 2) {
    const paso = 1 / (Math.max(rx, ry) * 2);
    for (let a = desde; a <= hasta; a += paso) r(g, Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a)), 1, 1, c);
  }

  // Pila de libros acostados; yb = el piso o la mesa donde se apoya.
  function pila(g, x, yb, n, semilla = 0) {
    for (let i = 0; i < n; i++) {
      const c = TAPAS[(i + semilla) % TAPAS.length], w = 7 - (i % 2), dx = (i * 2 + semilla) % 3 - 1, y = yb - 2 * (i + 1);
      r(g, x + dx, y, w, 2, c);
      r(g, x + dx, y, w, 1, Paleta.luz(c));
      r(g, x + dx + w - 1, y, 1, 2, "#ead4aa");   // las hojas por el canto
    }
  }

  function escritorio(g, x, w) {
    mueble(g, x, 58, w, 7, "#b86f50", "#733e39", 4);
    r(g, x + 2, 66, w - 4, 1, "#3e2731");   // cajón
    for (const px of [x + 1, x + w - 3]) r(g, px, 70, 2, 3, "#3e2731");
  }

  function vela(g, x, yTope) {
    r(g, x - 2, yTope + 6, 5, 1, "#feae34");   // platito de bronce
    r(g, x - 1, yTope + 2, 3, 4, "#ead4aa");
    r(g, x - 1, yTope + 2, 1, 4, "#ffffff");
  }

  function escritorioU(g) {   // universidad: cuadernos, birrete y lámpara verde
    escritorio(g, 12, 30);
    r(g, 15, 56, 9, 2, "#124e89"); r(g, 16, 54, 8, 2, "#e43b44"); r(g, 15, 52, 9, 2, "#feae34");
    r(g, 16, 51, 7, 1, "#181425"); r(g, 18, 50, 3, 1, "#181425"); r(g, 22, 51, 1, 3, "#feae34");   // birrete
    r(g, 26, 59, 8, 4, "#ffffff");
    for (const y of [60, 62]) r(g, 27, y, 6, 1, "#c0cbdc");
    r(g, 27, 64, 6, 1, "#feae34");   // lápiz
    r(g, 34, 62, 5, 1, "#3e2731"); r(g, 36, 55, 1, 7, "#3e2731"); r(g, 33, 53, 7, 2, "#3e8948"); r(g, 33, 53, 7, 1, "#63c74d");
  }

  function escritorioRedactor(g) {   // redactor: manuscrito, tintero, pluma y vela
    escritorio(g, 52, 32);
    r(g, 55, 59, 11, 5, "#ffffff"); r(g, 57, 58, 9, 1, "#ead4aa");
    for (const y of [60, 62]) r(g, 56, y, 8, 1, "#8b9bb4");
    r(g, 68, 57, 4, 4, "#262b44"); r(g, 69, 56, 2, 1, "#5a6988");
    linea(g, 70, 56, 74, 48, "#ffffff"); linea(g, 71, 55, 75, 49, "#c0cbdc");
    vela(g, 80, 52);
    circulo(g, 89, 75, 1, "#ffffff");   // bollito de papel en el piso
  }

  function escritorioInvestigador(g) {   // investigador: mapa, lupa y vela
    escritorio(g, 178, 32);
    r(g, 180, 59, 16, 5, "#ead4aa");
    linea(g, 182, 62, 186, 60, "#b86f50"); linea(g, 186, 60, 191, 62, "#b86f50"); r(g, 192, 60, 1, 1, "#e43b44");
    anillo(g, 199, 60, 2, 2, "#8b9bb4"); r(g, 198, 59, 2, 2, "#c0cbdc"); linea(g, 201, 62, 203, 64, "#733e39");
    vela(g, 206, 52);
  }

  function escritorioMatematico(g) {   // matemático: ábaco, compás y lámpara de aceite
    escritorio(g, 216, 30);
    r(g, 218, 51, 14, 10, "#733e39"); r(g, 219, 52, 12, 8, "#3e2731");
    [54, 56, 58].forEach((y, i) => {
      r(g, 219, y, 12, 1, "#8b9bb4");
      for (let k = 0; k < 3 + i; k++) r(g, 220 + k * 2 + i, y, 1, 1, ["#e43b44", "#feae34", "#0099db"][i]);
    });
    r(g, 233, 59, 7, 5, "#ffffff"); linea(g, 234, 61, 238, 61, "#5a6988"); r(g, 236, 60, 1, 3, "#5a6988");
    linea(g, 237, 56, 235, 63, "#c0cbdc"); linea(g, 237, 56, 239, 63, "#c0cbdc");
    r(g, 241, 54, 3, 4, "#feae34"); r(g, 240, 58, 5, 2, "#733e39");
  }

  // Esfera armilar: soporte de trípode, arco graduado, la esfera con continentes y dos aros.
  function globo(g) {
    const cx = 128, cy = 70;
    linea(g, cx, 92, cx - 10, 102, "#733e39"); linea(g, cx, 92, cx + 10, 102, "#733e39"); r(g, cx - 1, 92, 2, 11, "#3e2731");
    r(g, cx - 1, 82, 3, 11, "#733e39"); r(g, cx - 1, 82, 1, 11, "#b86f50");
    anillo(g, cx, cy, 17, 17, "#b86f50", Math.PI * .55, Math.PI * 1.45);
    anillo(g, cx, cy, 18, 18, "#e4a672", Math.PI * .55, Math.PI * 1.45);
    for (let a = Math.PI * .6; a < Math.PI * 1.42; a += .14) r(g, Math.round(cx + 16 * Math.cos(a)), Math.round(cy + 16 * Math.sin(a)), 1, 1, "#733e39");
    circulo(g, cx, cy, 11, "#e4a672"); circulo(g, cx - 1, cy - 1, 10, "#ead4aa");
    for (const [x, y, rad] of [[-5, -3, 3], [3, -5, 2], [4, 3, 3], [-3, 5, 2], [-7, 2, 1]]) circulo(g, cx + x, cy + y, rad, "#c28569");
    r(g, cx - 6, cy - 8, 3, 2, "#ffffff");
    anillo(g, cx, cy, 16, 5, "#feae34"); anillo(g, cx, cy, 5, 15, "#b86f50");
  }

  function escalera(g) {   // escalera de biblioteca apoyada en el estante, con riel de bronce arriba
    r(g, 140, 3, 40, 1, "#feae34");
    linea(g, 158, 3, 154, 84, "#733e39"); linea(g, 159, 3, 155, 84, "#b86f50");
    linea(g, 168, 3, 166, 84, "#733e39"); linea(g, 169, 3, 167, 84, "#b86f50");
    for (let y = 8; y < 82; y += 6) {
      const xi = Math.round(158 - (y - 3) * 4 / 81) + 2, xd = Math.round(168 - (y - 3) * 2 / 81);
      r(g, xi, y, xd - xi, 1, "#e4a672"); r(g, xi, y + 1, xd - xi, 1, "#733e39");
    }
  }

  function mesaLectura(g) {   // mesa para el puesto libre y para leer
    mueble(g, 58, 102, 46, 7, "#b86f50", "#733e39", 4);
    for (const px of [60, 100]) r(g, px, 113, 2, 3, "#3e2731");
    r(g, 62, 103, 5, 4, "#ffffff"); r(g, 67, 103, 5, 4, "#ead4aa"); r(g, 67, 103, 1, 4, "#a22633");
    vela(g, 84, 94);
    pila(g, 92, 108, 3, 2);
    r(g, 76, 104, 3, 3, "#ffffff"); r(g, 79, 105, 1, 1, "#ffffff");   // taza de té
  }

  function caballete(g) {   // dibujante: caballete con un paisaje a medio pintar y frascos de pintura
    linea(g, 18, 118, 24, 90, "#733e39"); linea(g, 34, 118, 28, 90, "#733e39"); linea(g, 26, 90, 27, 117, "#3e2731");
    r(g, 15, 92, 22, 15, "#ead4aa"); r(g, 16, 93, 20, 7, "#0099db"); r(g, 16, 100, 20, 6, "#3e8948");
    for (let i = 0; i < 5; i++) r(g, 20 + i, 99 - i, 9 - i * 2, 1, "#5a6988");
    circulo(g, 32, 95, 2, "#fee761");
    r(g, 15, 107, 22, 1, "#733e39");
    [["#e43b44", 38], ["#0099db", 42], ["#fee761", 46]].forEach(([c, x]) => { r(g, x, 114, 3, 3, c); r(g, x, 113, 3, 1, "#c0cbdc"); });
  }

  function atril(g) {   // profesor: atril con un libro abierto
    r(g, 173, 114, 12, 2, "#3e2731"); r(g, 177, 103, 3, 11, "#733e39"); r(g, 177, 103, 1, 11, "#b86f50");
    for (let i = 0; i < 7; i++) r(g, 172 + Math.floor(i / 3), 96 + i, 15, 1, i < 5 ? "#b86f50" : "#733e39");
    r(g, 174, 96, 5, 4, "#ffffff"); r(g, 180, 96, 5, 4, "#ead4aa"); r(g, 179, 96, 1, 4, "#a22633");
  }

  function pizarra(g) {   // pizarra con ruedas: una curva, un triángulo y apuntes de tiza
    r(g, 206, 86, 38, 20, "#733e39"); r(g, 208, 88, 34, 16, "#193c3e");
    for (let x = 0; x < 12; x++) r(g, 210 + x, 100 - Math.round((x - 6) ** 2 / 4), 1, 1, "#ffffff");
    linea(g, 226, 100, 232, 91, "#c0cbdc"); linea(g, 232, 91, 238, 100, "#c0cbdc"); r(g, 226, 100, 13, 1, "#c0cbdc");
    for (const [x, y, w] of [[210, 90, 6], [218, 90, 3], [233, 102, 5]]) r(g, x, y, w, 1, "#fee761");
    r(g, 207, 106, 36, 2, "#b86f50"); r(g, 212, 105, 2, 1, "#ffffff");
    for (const px of [209, 239]) { r(g, px, 108, 2, 8, "#733e39"); r(g, px - 1, 116, 4, 1, "#3e2731"); }
  }

  function todos(g) {
    escritorioU(g); escritorioRedactor(g); escritorioInvestigador(g); escritorioMatematico(g);
    globo(g); escalera(g); mesaLectura(g); caballete(g); atril(g); pizarra(g); pila(g, 24, 136, 6, 2); pila(g, 170, 136, 4, 5); pila(g, 240, 136, 5, 1);
    pila(g, 44, 74, 4, 1); pila(g, 146, 92, 5, 4); pila(g, 108, 118, 3, 6);
  }

  return {linea, anillo, todos};
})();
