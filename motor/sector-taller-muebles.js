// Muebles fijos del Taller Neón. Va aparte para que sector-taller.js no pase de 300 líneas;
// tiene que cargarse ANTES que sector-taller-neon.js y sector-taller.js.
window.TallerMuebles = (() => {
  const {r, mueble, circulo, linea} = Sectores;

  function marco(g, x, y, w, h, c) {
    r(g, x, y, w, 1, c); r(g, x, y + h - 1, w, 1, c); r(g, x, y, 1, h, c); r(g, x + w - 1, y, 1, h, c);
  }

  // Cinta de seguridad amarilla y negra en diagonal.
  function cinta(g, x, y, w, h) {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) r(g, x + i, y + j, 1, 1, (i + j) % 6 < 3 ? "#feae34" : "#181425");
  }

  function caja(g, x, y, w, h, c = "#e4a672") {   // caja de cartón con cinta y etiqueta
    r(g, x, y, w, h, c); r(g, x, y, w, 1, Paleta.luz(c)); r(g, x + w - 1, y, 1, h, Paleta.sombra(c));
    r(g, x + Math.floor(w / 2), y, 1, h, "#c28569");
    if (w > 5) r(g, x + 1, y + h - 3, 3, 2, "#ffffff");
  }

  function estanteria(g) {   // descargas: estante metálico con cajas y bandejas
    for (const x of [10, 42]) { r(g, x, 12, 2, 60, "#8b9bb4"); r(g, x + 1, 12, 1, 60, "#5a6988"); }
    [26, 40, 54, 68].forEach((y, i) => {
      r(g, 10, y, 34, 2, "#c0cbdc"); r(g, 10, y + 2, 34, 1, "#5a6988");
      if (i === 0) { caja(g, 13, 16, 9, 10); caja(g, 23, 18, 8, 8, "#b86f50"); r(g, 33, 20, 8, 6, "#124e89"); r(g, 35, 22, 4, 1, "#ffffff"); }
      if (i === 1) { for (let k = 0; k < 5; k++) r(g, 13 + k * 3, 31, 2, 9, ["#feae34", "#e43b44", "#0099db", "#63c74d", "#feae34"][k]); caja(g, 30, 30, 11, 10); }
      if (i === 2) { r(g, 13, 46, 12, 8, "#124e89"); r(g, 13, 46, 12, 1, "#0099db"); r(g, 16, 49, 6, 2, "#ffffff"); caja(g, 27, 45, 14, 9, "#b86f50"); }
      if (i === 3) { caja(g, 13, 59, 10, 9); caja(g, 24, 61, 8, 7); r(g, 34, 62, 7, 6, "#3e8948"); r(g, 35, 64, 4, 1, "#ffffff"); }
    });
  }

  function expendedora(g) {   // máquina de café: vidrio con vasos y latas, botones y bandeja
    r(g, 50, 14, 18, 58, "#a22633"); r(g, 50, 14, 1, 58, "#e43b44"); r(g, 67, 14, 1, 58, "#3e2731");
    r(g, 50, 7, 18, 8, "#262b44");
    r(g, 52, 18, 10, 30, "#181425");
    for (let fila = 0; fila < 5; fila++) {
      for (let k = 0; k < 3; k++) {
        const x = 53 + k * 3, y = 20 + fila * 6, c = ["#ffffff", "#feae34", "#63c74d", "#e43b44", "#0099db"][(fila + k) % 5];
        r(g, x, y, 2, 4, c); r(g, x, y, 2, 1, Paleta.luz(c));
      }
      r(g, 52, 24 + fila * 6, 10, 1, "#5a6988");
    }
    r(g, 63, 20, 3, 26, "#5a6988");
    for (let k = 0; k < 5; k++) r(g, 64, 22 + k * 4, 1, 2, "#c0cbdc");
    r(g, 63, 48, 3, 2, "#181425");
    r(g, 52, 54, 10, 6, "#181425"); r(g, 55, 56, 3, 3, "#ffffff"); r(g, 56, 57, 1, 1, "#733e39");   // vasito servido
    r(g, 51, 72, 16, 1, "rgba(24,20,37,.4)");
  }

  function herramientas(g) {   // tablero perforado con herramientas colgadas
    r(g, 74, 10, 48, 34, "#c28569"); marco(g, 74, 10, 48, 34, "#733e39");
    for (let x = 77; x < 120; x += 4) for (let y = 13; y < 42; y += 4) r(g, x, y, 1, 1, "#733e39");
    linea(g, 79, 14, 79, 32, "#8b9bb4"); r(g, 77, 13, 5, 2, "#8b9bb4"); r(g, 78, 13, 3, 1, "#c28569");          // llave
    r(g, 85, 14, 2, 16, "#b86f50"); r(g, 82, 13, 8, 3, "#5a6988");                                                  // martillo
    for (const [x, c] of [[93, "#e43b44"], [97, "#feae34"], [101, "#0099db"]]) { r(g, x, 14, 2, 6, c); r(g, x, 20, 1, 9, "#c0cbdc"); }
    r(g, 106, 15, 12, 6, "#c0cbdc"); for (let k = 0; k < 12; k += 2) r(g, 106 + k, 21, 1, 1, "#8b9bb4"); r(g, 117, 14, 3, 8, "#b86f50");  // serrucho
    linea(g, 82, 36, 86, 31, "#5a6988"); linea(g, 86, 36, 82, 31, "#5a6988"); r(g, 81, 37, 2, 3, "#e43b44"); r(g, 86, 37, 2, 3, "#e43b44");   // alicate
    circulo(g, 97, 37, 3, "#feae34"); circulo(g, 97, 37, 1, "#181425");                                            // cinta métrica
    for (let k = 0; k < 3; k++) for (let a = 0; a < Math.PI * 2; a += .2) r(g, Math.round(112 + (4 - k) * Math.cos(a)), Math.round(35 + (4 - k) * Math.sin(a)), 1, 1, "#e43b44");
  }

  function banco(g) {   // banco de trabajo: prensa, placa de circuito, cautín y lámpara cálida
    mueble(g, 74, 56, 48, 8, "#8b9bb4", "#5a6988", 6);
    for (const x of [78, 98]) { r(g, x, 65, 16, 4, "#3a4466"); r(g, x + 6, 66, 4, 1, "#c0cbdc"); }
    r(g, 76, 51, 9, 5, "#124e89"); r(g, 78, 49, 5, 2, "#0099db"); r(g, 85, 53, 3, 1, "#c0cbdc");
    r(g, 88, 57, 8, 5, "#3e8948"); r(g, 89, 58, 2, 2, "#181425"); r(g, 92, 59, 3, 1, "#181425"); r(g, 90, 61, 4, 1, "#feae34");
    r(g, 98, 54, 8, 4, "#feae34"); r(g, 99, 55, 3, 2, "#181425"); r(g, 103, 55, 2, 1, "#e43b44");
    linea(g, 104, 53, 100, 50, "#c0cbdc"); r(g, 108, 56, 4, 3, "#c0cbdc"); r(g, 109, 57, 2, 1, "#5a6988");
    r(g, 113, 55, 6, 2, "#3a4466"); linea(g, 116, 55, 112, 47, "#5a6988"); linea(g, 112, 47, 117, 42, "#5a6988");
    r(g, 115, 40, 7, 3, "#feae34"); r(g, 116, 43, 5, 1, "#fee761");
    cinta(g, 72, 74, 52, 2);
  }

  function escritorioMejora(g) {   // mejora: tres monitores, teclado y una lata de energizante
    mueble(g, 128, 58, 48, 7, "#5a6988", "#3a4466", 4);
    for (const x of [130, 145, 160]) { r(g, x, 44, 14, 11, "#3a4466"); r(g, x + 1, 45, 12, 9, "#181425"); r(g, x + 6, 55, 2, 3, "#3a4466"); }
    r(g, 145, 60, 14, 2, "#262b44"); r(g, 161, 60, 3, 2, "#c0cbdc");
    r(g, 132, 58, 3, 4, "#63c74d"); r(g, 132, 58, 3, 1, "#c0cbdc");
    r(g, 168, 59, 4, 4, "#fee761"); r(g, 172, 60, 3, 3, "#f6757a");   // papelitos
  }

  function racks(g) {   // dos racks de servidores con cables que suben al techo
    for (const x of [188, 200]) {
      r(g, x, 10, 11, 62, "#181425"); r(g, x, 10, 1, 62, "#3a4466"); r(g, x + 10, 10, 1, 62, "#3a4466");
      for (let y = 12; y < 70; y += 5) { r(g, x + 1, y, 9, 4, "#262b44"); r(g, x + 5, y + 1, 4, 1, "#3a4466"); r(g, x + 5, y + 3, 4, 1, "#3a4466"); }
      r(g, x + 1, 72, 9, 1, "rgba(24,20,37,.5)");
    }
    linea(g, 192, 10, 190, 3, "#0099db"); linea(g, 196, 10, 198, 3, "#e43b44"); linea(g, 205, 10, 207, 3, "#feae34");
  }

  function soc(g) {   // seguridad: muro de pantallas, escritorio con hueso, baliza y platito con huellita
    r(g, 216, 11, 33, 31, "#262b44");
    for (const [x, y] of [[217, 12], [233, 12], [217, 27], [233, 27]]) { r(g, x, y, 15, 14, "#3a4466"); r(g, x + 1, y + 1, 13, 12, "#181425"); }
    mueble(g, 214, 58, 36, 7, "#3a4466", "#262b44", 4);
    r(g, 218, 59, 12, 2, "#181425"); r(g, 219, 59, 10, 1, "#5a6988");
    r(g, 232, 58, 3, 4, "#ffffff"); r(g, 235, 59, 1, 2, "#ffffff");                                         // taza
    r(g, 238, 60, 6, 1, "#ffffff"); r(g, 237, 59, 2, 1, "#ffffff"); r(g, 237, 61, 2, 1, "#ffffff"); r(g, 243, 59, 2, 1, "#ffffff"); r(g, 243, 61, 2, 1, "#ffffff");   // hueso
    r(g, 243, 55, 5, 3, "#a22633"); r(g, 242, 57, 7, 1, "#3a4466");                                        // baliza
    r(g, 236, 74, 10, 3, "#e43b44"); r(g, 237, 74, 8, 1, "#b86f50");
    r(g, 240, 75, 1, 1, "#ffffff"); r(g, 239, 76, 1, 1, "#ffffff"); r(g, 241, 76, 1, 1, "#ffffff");       // huellita
  }

  function archivo(g) {   // depurador: archivadores (uno abierto con fólderes) y mesita con pilas de papeles
    for (const x of [10, 21]) {
      r(g, x, 88, 10, 28, "#5a6988"); r(g, x, 88, 10, 1, "#8b9bb4"); r(g, x + 9, 88, 1, 28, "#3a4466");
      for (let y = 91; y < 114; y += 8) { r(g, x + 1, y + 6, 8, 1, "#3a4466"); r(g, x + 3, y + 2, 4, 1, "#c0cbdc"); r(g, x + 4, y, 2, 1, "#ffffff"); }
    }
    r(g, 21, 104, 10, 5, "#8b9bb4");
    for (let k = 0; k < 4; k++) r(g, 22 + k * 2, 102, 2, 3, ["#feae34", "#0099db", "#e43b44", "#63c74d"][k]);
    mueble(g, 34, 104, 26, 6, "#8b9bb4", "#5a6988", 4);
    for (const x of [35, 57]) r(g, x, 114, 2, 3, "#3a4466");
    for (const [x, n, c] of [[37, 4, "#feae34"], [45, 3, "#ffffff"], [52, 5, "#0099db"]]) for (let i = 0; i < n; i++) r(g, x, 104 - i * 2, 6, 2, i % 2 ? "#ffffff" : c);
  }

  function carrito(g) {   // carrito de herramientas rojo y dos rollos de cable
    r(g, 70, 98, 16, 3, "#f77622"); r(g, 70, 101, 16, 14, "#e43b44"); r(g, 85, 101, 1, 14, "#a22633");
    for (let y = 104; y < 115; y += 4) { r(g, 71, y, 14, 1, "#a22633"); r(g, 75, y + 1, 6, 1, "#c0cbdc"); }
    for (const x of [71, 82]) r(g, x, 115, 3, 3, "#181425");
    r(g, 73, 96, 8, 2, "#8b9bb4");
    [[96, 112, "#e43b44"], [108, 114, "#0099db"]].forEach(([x, y, c]) => {
      circulo(g, x, y, 6, "#733e39"); circulo(g, x, y, 5, c); circulo(g, x, y, 2, "#733e39"); circulo(g, x, y, 1, "#181425");
      r(g, x - 4, y - 3, 2, 1, Paleta.luz(c));
    });
  }

  function puestoLibre(g) {   // mesita con portátil para el puesto libre
    mueble(g, 120, 104, 30, 6, "#5a6988", "#3a4466", 4);
    for (const x of [121, 147]) r(g, x, 114, 2, 3, "#262b44");
    r(g, 129, 97, 12, 7, "#3a4466"); r(g, 130, 98, 10, 5, "#124e89"); r(g, 128, 104, 14, 1, "#8b9bb4");
  }

  function tarima(g) {   // tarima con planchas de metal y cajas, rodeada de cinta
    cinta(g, 156, 96, 46, 2); cinta(g, 156, 122, 46, 2); cinta(g, 156, 96, 2, 28); cinta(g, 200, 96, 2, 28);
    r(g, 162, 114, 34, 4, "#b86f50"); for (let x = 163; x < 196; x += 6) r(g, x, 114, 3, 1, "#e4a672");
    for (let k = 0; k < 5; k++) { r(g, 163, 112 - k * 2, 14, 2, k % 2 ? "#8b9bb4" : "#c0cbdc"); }
    caja(g, 180, 104, 14, 10); caja(g, 182, 96, 10, 8, "#b86f50");
  }

  function repuestos(g) {   // cajas de repuestos y un banco bajo en el piso libre del fondo
    mueble(g, 76, 124, 34, 4, "#8b9bb4", "#5a6988", 6);
    r(g, 80, 119, 8, 5, "#feae34"); r(g, 92, 120, 12, 4, "#c0cbdc"); r(g, 98, 117, 3, 3, "#e43b44");
    caja(g, 226, 124, 14, 10); caja(g, 228, 116, 10, 8, "#b86f50"); caja(g, 242, 128, 6, 6);
  }

  function todos(g) {
    estanteria(g); expendedora(g); herramientas(g); banco(g); escritorioMejora(g); racks(g); soc(g);
    archivo(g); carrito(g); puestoLibre(g); tarima(g); repuestos(g);
  }

  return {linea, marco, cinta, todos};
})();
