// Dojo de la Montaña (256 x 176): ventana grande a las montañas, rack de pesas, muñeco de práctica, caminadora,
// zona de kendo, estante de armas de madera y makiwara. Los puestos y actividades se dan con las coordenadas de los pies.
(() => {
  const {r, mueble, circulo, resplandor, PARED, ANCHO, ALTO} = Sectores;
  const VENTANA = [84, 6, 88, 38];
  const FAROLES = [[70, 5], [210, 5]];   // x, y del cordel de cada farol de papel
  const CINTA = [211, 102, 32, 8];       // banda de la caminadora

  function triangulo(g, cx, base, alto, color, nieve = 0) {
    for (let dy = 0; dy <= alto; dy++) r(g, cx - dy, base - alto + dy, 2 * dy + 1, 1, dy < nieve ? "#ffffff" : color);
  }

  function ventana(g) {
    const [x, y, w, h] = VENTANA;
    r(g, x - 3, y - 3, w + 6, h + 6, "#3e2731");
    g.clearRect(x, y, w, h);   // el cielo lo pinta el motor según la hora
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    triangulo(g, 100, y + h, 28, "#8b9bb4", 6); triangulo(g, 152, y + h, 31, "#8b9bb4", 7);
    triangulo(g, 126, y + h, 21, "#5a6988", 4);
    triangulo(g, 92, y + h, 10, "#3a4466"); triangulo(g, 164, y + h, 12, "#3a4466");
    g.restore();
    r(g, x + 29, y, 1, h, "#733e39"); r(g, x + 58, y, 1, h, "#733e39");
    r(g, x - 5, y + h + 3, w + 10, 3, "#733e39"); r(g, x - 5, y + h + 3, w + 10, 1, "#b86f50");
  }

  function pared(g) {
    r(g, 0, 0, ANCHO, PARED, "#ead4aa");
    for (let x = 0; x < ANCHO; x += 32) r(g, x, 0, 3, PARED, "#733e39");   // vigas
    r(g, 0, 0, ANCHO, 5, "#3e2731"); r(g, 0, 5, ANCHO, 1, "#733e39");
    r(g, 0, 40, ANCHO, 12, "#b86f50"); r(g, 0, 40, ANCHO, 1, "#e4a672");   // zócalo de madera
    for (let x = 6; x < ANCHO; x += 12) r(g, x, 41, 1, 11, "#733e39");
    r(g, 0, PARED - 2, ANCHO, 2, "rgba(0,0,0,.3)");
    ventana(g);
  }

  function estandarte(g, x, y) {
    r(g, x - 2, y, 20, 2, "#3e2731");
    r(g, x, y + 2, 16, 30, "#a22633"); r(g, x, y + 2, 2, 30, "#e43b44"); r(g, x + 14, y + 2, 2, 30, "#733e39");
    r(g, x + 7, y + 32, 2, 3, "#a22633");
    circulo(g, x + 8, y + 14, 5, "#feae34"); circulo(g, x + 8, y + 14, 3, "#a22633");
    r(g, x + 7, y + 10, 2, 9, "#feae34");
  }

  function bokken(g) {   // dos espadas de madera en la pared, sobre la caminadora
    r(g, 212, 26, 36, 19, "#3e2731"); r(g, 212, 26, 36, 1, "#733e39");   // tabla de fondo
    for (const y of [30, 38]) {
      r(g, 214, y, 32, 2, "#e4a672"); r(g, 214, y + 2, 32, 1, "#b86f50"); r(g, 214, y, 10, 2, "#733e39");
      r(g, 224, y - 1, 1, 4, "#181425");
    }
  }

  function estanteArmas(g) {   // estante de pared con armas de madera: bo, jo y bokken
    r(g, 172, 10, 32, 30, "#733e39"); r(g, 173, 11, 30, 28, "#b86f50");
    for (const [y, largo, c] of [[17, 28, "#ead4aa"], [26, 24, "#ead4aa"], [35, 20, "#e4a672"]]) {
      r(g, 175, y, largo, 3, c); r(g, 175, y, largo, 1, "#e8b796"); r(g, 175, y + 2, largo, 1, "#b86f50");
      r(g, 175 + largo - 5, y, 1, 3, "#733e39");
      r(g, 175, y + 3, 2, 3, "#3e2731"); r(g, 201, y + 3, 2, 3, "#3e2731");   // ganchos
    }
  }

  function makiwara(g) {   // poste de golpeo con almohadilla de paja y base de piedra
    r(g, 194, 94, 14, 4, "#5a6988"); r(g, 194, 94, 14, 1, "#8b9bb4");
    r(g, 199, 54, 4, 42, "#b86f50"); r(g, 199, 54, 1, 42, "#e4a672"); r(g, 202, 54, 1, 42, "#733e39");
    r(g, 197, 62, 8, 18, "#ead4aa"); r(g, 197, 62, 8, 2, "#e8b796"); r(g, 197, 78, 8, 2, "#c28569");
    for (const y of [66, 70, 74]) r(g, 197, y, 8, 1, "#b86f50");              // cuerdas de la paja
  }

  function bancaToallas(g) {   // banca baja con gi doblado y cinturones
    mueble(g, 172, 80, 18, 5, "#b86f50", "#733e39", 8);
    r(g, 174, 74, 10, 6, "#ffffff"); r(g, 174, 74, 10, 1, "#c0cbdc"); r(g, 174, 78, 10, 2, "#c0cbdc");
    r(g, 185, 77, 4, 3, "#181425"); r(g, 185, 75, 3, 2, "#a22633");
  }

  function ringSuelo(g) {   // cuadro de combate marcado en el tatami, más bajo que todo lo demás
    r(g, 144, 118, 98, 1, "#733e39"); r(g, 144, 138, 98, 1, "#733e39");
    r(g, 144, 118, 1, 21, "#733e39"); r(g, 241, 118, 1, 21, "#733e39");
    for (const x of [144, 241]) for (const y of [118, 138]) r(g, x - 1, y - 1, 3, 3, "#a22633");
  }

  function muneco(g) {   // muñeco de madera para golpear: poste, brazos y pierna
    r(g, 116, 98, 28, 4, "#3e2731");
    r(g, 126, 60, 8, 40, "#b86f50"); r(g, 126, 60, 2, 40, "#e4a672"); r(g, 132, 60, 2, 40, "#733e39");
    r(g, 126, 56, 8, 4, "#733e39");
    r(g, 114, 68, 12, 3, "#b86f50"); r(g, 134, 68, 12, 3, "#b86f50");
    r(g, 114, 66, 3, 7, "#733e39"); r(g, 143, 66, 3, 7, "#733e39");
    r(g, 114, 80, 12, 3, "#b86f50"); r(g, 134, 90, 12, 3, "#b86f50");
    r(g, 126, 70, 8, 2, "#733e39");
  }

  function armadura(g) {   // armadura de kendo en su soporte
    const x = 150;
    r(g, x + 7, 82, 2, 14, "#3e2731"); r(g, x, 96, 16, 3, "#3e2731");
    circulo(g, x + 8, 66, 7, "#262b44"); r(g, x + 2, 66, 12, 5, "#3a4466");
    for (let k = 0; k < 4; k++) r(g, x + 2, 66 + k, 12, 1, k % 2 ? "#8b9bb4" : "#3a4466");
    r(g, x + 1, 74, 14, 11, "#262b44"); r(g, x + 1, 77, 14, 2, "#a22633");
    r(g, x + 3, 86, 10, 6, "#3a4466");
  }

  function pesas(g) {
    r(g, 8, 84, 46, 24, "#3e2731"); r(g, 8, 84, 46, 1, "#5a6988");        // piso de goma
    r(g, 10, 42, 3, 42, "#5a6988"); r(g, 43, 42, 3, 42, "#5a6988"); r(g, 10, 42, 36, 3, "#8b9bb4");
    r(g, 10, 76, 36, 2, "#3a4466");
    r(g, 7, 56, 42, 2, "#c0cbdc");                                          // barra con discos
    for (const x of [6, 46]) { r(g, x, 50, 3, 14, "#262b44"); r(g, x + (x < 20 ? 3 : -2), 52, 2, 10, "#5a6988"); }
    mueble(g, 14, 92, 30, 6, "#a22633", "#3e2731");                         // banca
    r(g, 18, 101, 2, 3, "#262b44"); r(g, 38, 101, 2, 3, "#262b44");
    r(g, 62, 68, 30, 2, "#8b9bb4"); r(g, 62, 82, 30, 2, "#8b9bb4");         // rack de mancuernas
    r(g, 62, 68, 2, 26, "#5a6988"); r(g, 90, 68, 2, 26, "#5a6988");
    for (let i = 0; i < 5; i++) for (const y of [63, 77]) {
      r(g, 66 + i * 5, y, 4, 5, "#262b44"); r(g, 66 + i * 5, y + 1, 4, 1, "#8b9bb4");
    }
  }

  function cinta(g) {
    const [x, y, w, h] = CINTA;
    r(g, x - 3, y - 2, w + 6, h + 6, "#262b44"); r(g, x - 3, y - 2, w + 6, 2, "#5a6988");
    r(g, x, y, w, h, "#3a4466");
    r(g, x - 3, 66, 2, 36, "#5a6988"); r(g, x + w + 1, 66, 2, 36, "#5a6988");   // barandales
    r(g, x - 3, 64, w + 6, 3, "#8b9bb4");
    r(g, x + 8, 56, 16, 9, "#181425"); r(g, x + 8, 56, 16, 1, "#5a6988");   // consola
  }

  function plantas(g) {
    for (const x of [50]) {   // bambú en maceta
      for (const [dx, y0] of [[0, 18], [3, 26], [6, 22]]) { r(g, x + dx, y0, 2, 50 - y0 + 8, "#3e8948"); r(g, x + dx, y0, 1, 50 - y0 + 8, "#63c74d"); r(g, x + dx, y0 + 12, 2, 1, "#265c42"); }
      r(g, x - 2, 30, 6, 2, "#63c74d"); r(g, x + 6, 22, 5, 2, "#63c74d");
      mueble(g, x - 1, 52, 11, 8, "#b86f50", "#733e39", 2);
    }
    mueble(g, 96, 80, 16, 4, "#733e39", "#3e2731", 8);                      // bonsái sobre una mesita
    r(g, 100, 66, 8, 4, "#3e8948"); circulo(g, 104, 67, 5, "#3e8948"); circulo(g, 103, 65, 3, "#63c74d"); r(g, 103, 70, 2, 10, "#733e39");
    r(g, 99, 79, 10, 2, "#b86f50");
  }

  function tatami(g) {
    r(g, 0, PARED, ANCHO, ALTO - PARED, "#e4a672");
    for (let fila = 0; PARED + fila * 16 < ALTO; fila++) {
      const y = PARED + fila * 16;
      for (let x = -(fila % 2) * 16; x < ANCHO; x += 32) {
        r(g, x, y, 32, 16, fila % 2 ? "#e8b796" : "#ead4aa");
        r(g, x, y, 32, 1, "#b86f50"); r(g, x, y, 1, 16, "#b86f50");
        for (let k = 3; k < 16; k += 3) r(g, x + 2, y + k, 29, 1, "rgba(62,137,72,.13)");
      }
    }
    r(g, 0, PARED, ANCHO, 2, "rgba(0,0,0,.25)");
  }

  function suelo(g) {   // esteras bajas: nunca estorban el paso
    ringSuelo(g);
    r(g, 104, 118, 34, 18, "#0099db"); r(g, 105, 119, 32, 16, "#124e89"); r(g, 104, 118, 34, 1, "#2ce8f5");   // estera de yoga
    circulo(g, 66, 128, 7, "#68386c"); circulo(g, 66, 127, 6, "#b55088");       // cojín de meditación
  }

  function niebla(g, t) {
    const [vx, vy, vw] = VENTANA;
    g.save();
    g.beginPath(); g.rect(vx, vy, vw, VENTANA[3]); g.clip();
    for (let i = 0; i < 3; i++) {   // las capas de atrás se mueven más lento
      const x = vx - 40 + ((t * (2 + i) + i * 37) % (vw + 40));
      g.globalAlpha = .3;
      r(g, Math.round(x), vy + 22 + i * 4, 36 - i * 6, 2, "#c0cbdc");
      r(g, Math.round(x) + 6, vy + 21 + i * 4, 18 - i * 3, 1, "#c0cbdc");
    }
    g.restore();
  }

  function farol(g, x, y, t, noche, i) {
    const dx = Math.round(Math.sin(t * 1.3 + i * 2) * .9);
    r(g, x, y, 1, 6, "#3e2731");
    r(g, x - 4 + dx, y + 6, 9, 1, "#181425"); r(g, x - 4 + dx, y + 7, 9, 9, "#e43b44");
    r(g, x - 3 + dx, y + 8, 2, 6, "#f6757a"); r(g, x - 4 + dx, y + 11, 9, 1, "#fee761");
    r(g, x - 4 + dx, y + 16, 9, 1, "#181425"); r(g, x - 1 + dx, y + 17, 3, 3, "#feae34");
    resplandor(g, x + dx, y + 11, 20 + Math.sin(t * 2.5 + i) * 1.5, "#f77622", .1 + .2 * noche);
  }

  function cintaAnimada(g, t, quieto) {
    const [x, y, w, h] = CINTA;
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let k = -1; k < 7; k++) r(g, x + k * 6 + (quieto ? 0 : (t * 18) % 6), y, 2, h, "#5a6988");
    g.restore();
    r(g, x + 10, 58, 12, 5, "#181425");
    r(g, x + 11 + (quieto ? 0 : Math.floor(t * 4) % 8), 60, 3, 1, "#63c74d");
  }

  Sectores.agregar({
    id: "dojo", nombre: "Dojo de la Montaña",
    puestos: {dia: [158, 114], entreno: [30, 116], cardio: [227, 110]},
    actividades: [
      {x: 121, y: 130, que: "estira", dir: 1}, {x: 180, y: 110, que: "golpea el makiwara", dir: 1}, {x: 106, y: 114, que: "golpea el muñeco", dir: 1},
      {x: 76, y: 114, que: "levanta pesas", dir: -1}, {x: 66, y: 134, que: "medita", dir: 1},
    ],
    ventanas: [VENTANA],
    luces: FAROLES.map(([x, y]) => [x, y + 11, 34, "#f77622"]),
    zona: [12, 100, 244, 170],
    fondo(g) {
      tatami(g);
      pared(g);
      estandarte(g, 12, 3); estandarte(g, 44, 3); 
      bokken(g);
      estanteArmas(g); makiwara(g); bancaToallas(g);
      pesas(g);
      plantas(g);
      muneco(g);
      armadura(g);
      cinta(g);
      suelo(g);
    },
    animar(g, t, quieto, ocupados, noche = 0) {
      niebla(g, t);
      FAROLES.forEach(([x, y], i) => farol(g, x, y, t, noche, i));
      cintaAnimada(g, t, quieto);
      if (quieto) return;
      for (let i = 0; i < 8; i++) {   // pétalos que entran por la ventana
        const x = 172 - ((t * 6 + i * 21) % 110) + Math.sin(t * 2 + i) * 3;
        const y = 20 + ((t * 8 + i * 17) % 90);
        r(g, Math.round(x), Math.round(y), 1, 1, i % 2 ? "#f6757a" : "#e8b796");
      }
    },
  });
})();
