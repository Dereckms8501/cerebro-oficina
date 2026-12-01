// Café de la Esquina (256 x 176): pared de ladrillo, ventana grande en arco, barra con máquina de espresso y una
// cocinita abierta (fogón, sartén y ollas) donde cocina el cocinero, un sillón naranja con mesa de centro y sillas distintas entre sí. Todo en colores cálidos, sin letreros.
(() => {
  const {r, mueble, circulo, azar, resplandor, PARED, ANCHO, ALTO} = Sectores;
  const VENTANA = [112, 6, 52, 42];
  const LAMPARAS = [[28, 14], [60, 14], [92, 14], [210, 14]];   // x, y de la pantalla de cada lámpara colgante

  function ladrillos(g, rnd) {
    r(g, 0, 0, ANCHO, PARED, "#733e39");
    for (let fila = 0; fila < 10; fila++) {
      const y = fila * 4;
      for (let x = -(fila % 2) * 5; x < ANCHO; x += 10) {
        const c = rnd();
        r(g, x + 1, y, 9, 3, c > .85 ? "#d77643" : c < .2 ? "#a22633" : "#be4a2f");
        r(g, x + 1, y, 9, 1, "#d77643");
      }
    }
    r(g, 0, 40, ANCHO, 12, "#733e39"); r(g, 0, 40, ANCHO, 2, "#b86f50");   // zócalo de madera con tableros
    for (let x = 4; x < ANCHO; x += 24) { r(g, x, 44, 18, 6, "#3e2731"); r(g, x + 1, 45, 16, 4, "#733e39"); }
    r(g, 0, PARED - 2, ANCHO, 2, "rgba(0,0,0,.35)");
  }

  function piso(g, rnd) {
    r(g, 0, PARED, ANCHO, ALTO - PARED, "#b86f50");
    for (let y = PARED, f = 0; y < ALTO; y += 8, f++) {
      r(g, 0, y, ANCHO, 1, "#733e39");
      for (let x = (f % 3) * 14; x < ANCHO; x += 42) { r(g, x, y, 1, 8, "#733e39"); r(g, x + 1, y + 1, 41, 3, rnd() > .5 ? "#c28569" : "#d77643"); }
    }
    r(g, 0, PARED, ANCHO, 2, "rgba(0,0,0,.3)");
  }

  function arco(g, x, y, w, h, c) {   // medio círculo arriba y rectángulo abajo
    const rad = w / 2;
    for (let yy = 0; yy < h; yy++) {
      const dy = rad - yy, ancho = dy > 0 ? Math.round(Math.sqrt(rad * rad - dy * dy)) : rad;
      r(g, x + rad - ancho, y + yy, 2 * ancho, 1, c);
    }
  }

  function ventana(g) {
    const [x, y, w, h] = VENTANA;
    arco(g, x - 3, y - 3, w + 6, h + 3, "#ead4aa");
    for (let yy = 0; yy < h; yy++) {   // hueco transparente con forma de arco
      const dy = w / 2 - yy, ancho = dy > 0 ? Math.round(Math.sqrt(w * w / 4 - dy * dy)) : w / 2;
      g.clearRect(x + w / 2 - ancho, y + yy, 2 * ancho, 1);
    }
    r(g, x + w / 2 - 1, y, 2, h, "#ead4aa"); r(g, x, y + 26, w, 2, "#ead4aa"); r(g, x, y + 14, w, 2, "#ead4aa");
    r(g, x - 5, y + h, w + 10, 3, "#ead4aa"); r(g, x - 5, y + h + 3, w + 10, 1, "#c28569");
  }

  function barra(g) {
    for (const y of [24, 36]) r(g, 10, y, 42, 2, "#b86f50");                                  // repisas de tazas y frascos
    for (let i = 0; i < 7; i++) { r(g, 12 + i * 6, 29, 4, 5, i % 2 ? "#ffffff" : "#0099db"); r(g, 12 + i * 6, 17, 4, 7, "#733e39"); r(g, 12 + i * 6, 16, 4, 1, "#feae34"); }
    mueble(g, 8, 62, 92, 6, "#e4a672", "#733e39", 18);
    for (let x = 14; x < 96; x += 12) { r(g, x, 69, 1, 16, "#3e2731"); r(g, x + 2, 71, 8, 12, "#b86f50"); }
    r(g, 8, 84, 92, 1, "#feae34");
    r(g, 16, 60, 32, 2, "#8b9bb4"); r(g, 18, 46, 26, 14, "#c0cbdc"); r(g, 18, 46, 26, 1, "#ffffff"); r(g, 18, 40, 26, 6, "#d77643"); r(g, 18, 40, 26, 1, "#feae34");   // espresso
    circulo(g, 24, 51, 2, "#ffffff"); r(g, 24, 51, 1, 1, "#e43b44"); r(g, 22, 56, 5, 4, "#5a6988"); r(g, 36, 56, 5, 4, "#5a6988");
    r(g, 24, 59, 3, 3, "#ffffff"); r(g, 37, 59, 3, 3, "#ffffff"); r(g, 44, 49, 2, 11, "#8b9bb4");
    r(g, 50, 52, 8, 10, "#262b44"); r(g, 51, 45, 6, 7, "#733e39"); r(g, 51, 45, 6, 1, "#b86f50");                                                                        // molino
    for (const x of [20, 90]) { r(g, x, 96, 10, 4, "#a22633"); r(g, x, 96, 10, 1, "#e43b44"); r(g, x + 4, 100, 2, 8, "#3e2731"); r(g, x + 1, 108, 8, 1, "#3e2731"); }   // taburetes
  }

  function cocinita(g) {   // cocinita abierta detrás de la barra: campana, ollas colgadas, fogón con sartén y olla
    r(g, 56, 24, 44, 20, "#ead4aa"); r(g, 56, 24, 44, 1, "#c28569");                              // azulejos
    for (let x = 58; x < 100; x += 6) r(g, x, 25, 1, 19, "#e8b796");
    r(g, 60, 10, 28, 3, "#c0cbdc"); r(g, 58, 13, 32, 6, "#8b9bb4"); r(g, 58, 13, 32, 1, "#ffffff"); r(g, 72, 0, 6, 10, "#5a6988");   // campana y ducto
    r(g, 56, 21, 44, 1, "#3e2731");                                                                // riel de utensilios
    for (const [x, c] of [[60, "#d77643"], [66, "#b86f50"], [90, "#8b9bb4"], [95, "#c0cbdc"]]) { r(g, x, 22, 1, 2, "#3e2731"); r(g, x - 2, 24, 5, 4, c); r(g, x - 2, 24, 5, 1, Paleta.luz(c)); }
    mueble(g, 56, 46, 24, 4, "#262b44", "#5a6988", 12);                                            // fogón
    r(g, 60, 54, 14, 6, "#181425"); r(g, 61, 55, 12, 1, "#3a4466"); r(g, 76, 53, 2, 2, "#e43b44"); r(g, 76, 57, 2, 2, "#feae34");
    r(g, 58, 38, 9, 8, "#8b9bb4"); r(g, 58, 38, 9, 1, "#ffffff"); r(g, 57, 37, 11, 2, "#5a6988"); r(g, 56, 40, 2, 2, "#3a4466");   // olla con tapa
    r(g, 69, 44, 10, 2, "#262b44"); r(g, 70, 43, 8, 1, "#3a4466"); r(g, 79, 44, 8, 2, "#733e39");   // sartén y su mango
    r(g, 84, 56, 14, 6, "#c0cbdc"); r(g, 85, 52, 12, 5, "#ffffff"); r(g, 85, 52, 12, 1, "#c0cbdc"); // campana de postres
    for (const [x, c] of [[87, "#f6757a"], [91, "#feae34"]]) { r(g, x, 55, 4, 2, c); r(g, x + 1, 54, 2, 1, Paleta.luz(c)); }
  }

  function llamas(g, t, trabaja, quieto) {   // fuego del fogón y vapor del sartén cuando el cocinero cocina
    const f = quieto ? 0 : Math.floor(t * 8) % 3;
    if (trabaja) for (const x of [71, 75]) r(g, x, 46 - (f + x) % 2, 2, 1 + (f + x) % 2, "#f77622");
    else r(g, 71, 46, 1, 1, "#5a6988");   // llamita piloto
    if (!trabaja || quieto) return;
    for (let k = 0; k < 4; k++) {
      r(g, 73 + Math.round(Math.sin(t * 2.5 + k * 1.7) * 2), 41 - ((t * 5 + k * 4) % 14), 1, 1, "rgba(255,255,255,.75)");
      if (k % 2) r(g, 62 + Math.round(Math.sin(t * 2 + k)), 36 - ((t * 3 + k * 3) % 8), 1, 1, "rgba(255,255,255,.5)");   // olla
    }
  }

  function rincon(g) {   // banca bajo la ventana, para leer
    r(g, 106, 56, 64, 16, "#733e39"); r(g, 106, 56, 64, 2, "#b86f50");
    r(g, 108, 52, 60, 8, "#3e8948"); r(g, 108, 52, 60, 1, "#63c74d");
    r(g, 114, 46, 9, 9, "#f6757a"); r(g, 114, 46, 9, 1, "#e8b796"); r(g, 150, 46, 9, 9, "#feae34"); r(g, 150, 46, 9, 1, "#fee761");
    r(g, 128, 50, 12, 3, "#0099db"); r(g, 129, 47, 10, 3, "#e43b44"); r(g, 106, 72, 64, 2, "rgba(0,0,0,.3)");
  }

  function sillon(g) {
    r(g, 168, 84, 82, 40, "#265c42"); r(g, 170, 86, 78, 36, "#193c3e"); r(g, 172, 88, 74, 32, "#265c42");   // alfombra con borde dorado
    r(g, 168, 84, 82, 1, "#feae34"); r(g, 168, 123, 82, 1, "#feae34");
    for (let x = 176; x < 246; x += 10) r(g, x, 114, 4, 2, "#feae34");
    r(g, 178, 54, 66, 16, "#f77622"); r(g, 178, 54, 66, 2, "#feae34");
    r(g, 182, 68, 28, 14, "#d77643"); r(g, 212, 68, 28, 14, "#d77643"); r(g, 182, 68, 28, 1, "#feae34"); r(g, 212, 68, 28, 1, "#feae34");
    for (const x of [172, 240]) { r(g, x, 60, 8, 26, "#f77622"); r(g, x, 60, 8, 2, "#feae34"); }
    r(g, 174, 84, 72, 4, "#be4a2f"); r(g, 176, 88, 3, 3, "#3e2731"); r(g, 241, 88, 3, 3, "#3e2731");
    r(g, 186, 58, 9, 9, "#2ce8f5"); r(g, 186, 58, 9, 1, "#ffffff"); r(g, 226, 58, 9, 9, "#b55088");
    mueble(g, 192, 96, 38, 6, "#b86f50", "#733e39", 5);                                                   // mesa de centro con tazas y revista
    r(g, 196, 93, 5, 4, "#ffffff"); r(g, 222, 93, 5, 4, "#ffffff"); r(g, 206, 95, 10, 2, "#0099db"); r(g, 208, 94, 6, 1, "#e43b44");
  }

  function silla(g, x, y, tipo) {   // sillas todas distintas: de madera, acolchada, sillón verde
    if (tipo === "madera") { r(g, x, y - 14, 2, 14, "#733e39"); r(g, x + 10, y - 14, 2, 14, "#733e39"); for (const k of [-12, -8, -4]) r(g, x, y + k, 12, 1, "#b86f50"); r(g, x, y, 12, 4, "#e4a672"); r(g, x, y + 4, 2, 6, "#733e39"); r(g, x + 10, y + 4, 2, 6, "#733e39"); }
    if (tipo === "acolchada") { r(g, x, y - 10, 12, 10, "#a22633"); r(g, x, y - 10, 12, 1, "#e43b44"); r(g, x - 1, y, 14, 5, "#e43b44"); r(g, x, y + 5, 2, 5, "#3e2731"); r(g, x + 10, y + 5, 2, 5, "#3e2731"); }
    if (tipo === "sillon") { r(g, x - 2, y - 14, 20, 16, "#3e8948"); r(g, x - 2, y - 14, 20, 2, "#63c74d"); r(g, x, y, 16, 6, "#265c42"); r(g, x - 3, y - 6, 4, 10, "#265c42"); r(g, x + 15, y - 6, 4, 10, "#265c42"); }
    if (tipo === "taburete") { circulo(g, x + 5, y, 5, "#feae34"); r(g, x + 4, y + 4, 2, 7, "#733e39"); r(g, x, y + 10, 10, 1, "#733e39"); }
  }

  function mesaRedonda(g, cx, cy) {
    circulo(g, cx, cy, 10, "#733e39"); circulo(g, cx, cy - 2, 10, "#e4a672"); r(g, cx - 1, cy + 8, 3, 6, "#733e39"); r(g, cx - 5, cy + 14, 11, 1, "#733e39");
    r(g, cx - 3, cy - 5, 4, 3, "#ffffff"); r(g, cx + 3, cy - 4, 3, 3, "#feae34");
  }

  function plantas(g) {
    for (const [cx, cy, rad] of [[105, 34, 6], [100, 44, 5], [110, 46, 5], [105, 54, 5]]) { circulo(g, cx, cy, rad, "#3e8948"); circulo(g, cx - 1, cy - 1, rad - 2, "#63c74d"); }
    mueble(g, 99, 58, 12, 8, "#d77643", "#be4a2f", 3);
  }

  function lampara(g, x, y, t, noche, i) {
    r(g, x, 0, 1, y, "#181425");
    r(g, x - 5, y, 11, 2, "#f77622"); r(g, x - 4, y + 2, 9, 3, "#feae34"); r(g, x - 5, y, 11, 1, "#fee761"); r(g, x - 1, y + 5, 3, 2, "#fee761");
    resplandor(g, x, y + 8, 26 + Math.sin(t * 2 + i), "#feae34", .1 + .2 * noche);
  }

  Sectores.agregar({
    id: "cafe", nombre: "Café de la Esquina",
    puestos: {comida: [90, 58]},
    actividades: [
      {x: 200, y: 90, que: "toma café en el sillón", dir: 1}, {x: 60, y: 104, que: "pide en la barra", dir: -1},
      {x: 138, y: 102, que: "lee junto a la ventana", dir: 1}, {x: 226, y: 90, que: "toma café en el sillón", dir: -1},
    ],
    ventanas: [VENTANA],
    luces: LAMPARAS.map(([x, y]) => [x, y + 8, 36, "#feae34"]).concat([[68, 48, 16, "#f77622"]]),
    zona: [12, 100, 244, 170],
    fondo(g) {
      piso(g, azar(8));
      ladrillos(g, azar(3));
      ventana(g);
      barra(g); cocinita(g); rincon(g); plantas(g); sillon(g);
      mesaRedonda(g, 38, 122); silla(g, 14, 122, "madera"); silla(g, 52, 124, "acolchada");
      mesaRedonda(g, 118, 124); silla(g, 96, 126, "sillon"); silla(g, 134, 128, "taburete");
    },
    animar(g, t, quieto, ocupados, noche = 0) {
      LAMPARAS.forEach(([x, y], i) => lampara(g, x, y, t, noche, i));
      llamas(g, t, ocupados?.has("comida"), quieto);
      if (!quieto) {
        for (let k = 0; k < 3; k++) {   // vapor de la máquina de espresso y de las tazas
          r(g, 45 + Math.round(Math.sin(t * 2 + k)), 47 - ((t * 5 + k * 4) % 12), 1, 1, "rgba(255,255,255,.7)");
          r(g, 198 + (k % 2) * 26 + Math.round(Math.sin(t * 2 + k)), 92 - ((t * 3 + k * 2) % 6), 1, 1, "rgba(255,255,255,.6)");
        }
        for (let k = 0; k < 6; k++) r(g, 116 + ((k * 9 + t * 4) % 44), 70 + ((k * 7) % 14), 1, 1, "rgba(255,238,170,.5)");   // polvo en la luz de la ventana
      }
    },
  });
})();
