// Sala Arcade (256 x 176): máquinas de monedas, tele con consola y sillón, estantes de juegos, compus gamer con luces
// RGB, un banco para armar compus y una mesa de partidas. Todo es inventado, sin marcas. De noche mandan los neones.
(() => {
  const {r, mueble, circulo, azar, resplandor, PARED, ANCHO, ALTO} = Sectores;
  const MAQ = [[8, "#e43b44"], [28, "#0099db"], [48, "#feae34"]];   // x de cada máquina y color de su letrero
  const Y0 = 46;                                                      // arriba de las máquinas
  const RGB = ["#ff0044", "#f77622", "#fee761", "#63c74d", "#2ce8f5", "#0099db", "#b55088"];
  const rgb = (t, k = 0) => RGB[Math.floor(t * 3 + k) % RGB.length];

  function pared(g) {
    r(g, 0, 0, ANCHO, PARED, "#262b44");
    for (let x = 0; x < ANCHO; x += 16) r(g, x, 0, 1, PARED, "#3a4466");
    r(g, 0, 0, ANCHO, 4, "#181425"); r(g, 0, 44, ANCHO, 8, "#181425"); r(g, 0, 44, ANCHO, 1, "#2ce8f5");   // zócalo con tira de neón
  }

  function suelo(g, rnd) {
    r(g, 0, PARED, ANCHO, ALTO - PARED, "#262b44");
    for (let i = 0; i < 150; i++) {   // alfombra de confeti, como las de las salas de juegos
      const c = rnd() > .7 ? ["#0099db", "#b55088", "#feae34", "#2ce8f5"][Math.floor(rnd() * 4)] : "#3a4466";
      r(g, Math.floor(rnd() * ANCHO), PARED + 2 + Math.floor(rnd() * (ALTO - PARED - 2)), 2, 2, c);
    }
    r(g, 0, PARED, ANCHO, 2, "rgba(0,0,0,.4)");
  }

  function poster(g, x, i) {
    r(g, x, 10, 16, 24, "#ead4aa"); r(g, x + 1, 11, 14, 22, ["#124e89", "#68386c", "#f77622"][i]);
    if (i === 0) { r(g, x + 6, 15, 4, 10, "#ffffff"); r(g, x + 7, 12, 2, 3, "#e43b44"); r(g, x + 5, 22, 6, 3, "#c0cbdc"); r(g, x + 7, 26, 2, 4, "#feae34"); }
    if (i === 1) { circulo(g, x + 8, 24, 5, "#63c74d"); r(g, x + 5, 21, 2, 3, "#ffffff"); r(g, x + 9, 21, 2, 3, "#ffffff"); r(g, x + 6, 22, 1, 1, "#181425"); r(g, x + 10, 22, 1, 1, "#181425"); r(g, x + 6, 27, 4, 1, "#181425"); }
    if (i === 2) { r(g, x + 1, 24, 14, 9, "#3a4466"); for (let k = 0; k < 4; k++) r(g, x + 7, 25 + k * 2, 2, 1, "#fee761"); r(g, x + 6, 16, 5, 5, "#fee761"); }
  }

  function maquina(g, x, c) {
    r(g, x, Y0, 18, 46, "#262b44"); r(g, x, Y0, 1, 46, "#3a4466"); r(g, x + 16, Y0, 2, 46, "#181425");
    r(g, x + 1, Y0 + 1, 15, 6, c); r(g, x + 3, Y0 + 3, 4, 1, "#ffffff"); r(g, x + 9, Y0 + 3, 5, 1, Paleta.sombra(c));
    r(g, x + 2, Y0 + 8, 14, 15, "#181425");
    r(g, x, Y0 + 25, 18, 6, "#3a4466"); r(g, x, Y0 + 25, 18, 1, "#5a6988");
    r(g, x + 4, Y0 + 26, 1, 3, "#181425"); r(g, x + 3, Y0 + 25, 3, 2, "#e43b44");
    r(g, x + 9, Y0 + 27, 2, 2, "#fee761"); r(g, x + 13, Y0 + 27, 2, 2, "#63c74d");
    r(g, x + 6, Y0 + 34, 6, 6, "#181425"); r(g, x + 8, Y0 + 36, 2, 2, "#feae34");
    r(g, x, Y0 + 42, 18, 4, "#181425");
  }

  function pantallaMaquina(g, i, x, t) {   // lo que juega cada máquina (12 x 13 px)
    const px = x + 3, py = Y0 + 9;
    r(g, px, py, 12, 13, "#181425");
    if (i === 0) {   // marcianitos que bajan
      const d = Math.floor(t * 2) % 2 * 2;
      for (let f = 0; f < 2; f++) for (let c = 0; c < 3; c++) r(g, px + 1 + c * 4 + d, py + 1 + f * 3, 3, 2, f ? "#63c74d" : "#feae34");
      r(g, px + 4 + Math.round(Math.sin(t * 2) * 3), py + 11, 3, 2, "#ffffff");
      r(g, px + 5, py + 4 + Math.floor(t * 8) % 6, 1, 2, "#e43b44");
    } else if (i === 1) {   // pelota que rebota
      const a = Math.sin(t * 3) * 3;
      r(g, px + 1, py + 4 + Math.round(a), 1, 4, "#ffffff"); r(g, px + 10, py + 5 - Math.round(a), 1, 4, "#ffffff");
      r(g, px + 6 + Math.round(Math.cos(t * 1.5) * 3), py + 6 + Math.round(a), 2, 2, "#fee761");
      for (let k = 0; k < 13; k += 3) r(g, px + 5, py + k, 1, 2, "#5a6988");
    } else {   // carretera
      r(g, px + 3, py, 6, 13, "#3a4466");
      for (let k = 0; k < 5; k++) r(g, px + 6, py + (k * 3 + Math.floor(t * 8)) % 13, 1, 1, "#ffffff");
      r(g, px + 5 + Math.round(Math.sin(t) * 1.5), py + 9, 3, 3, "#e43b44");
    }
  }

  function tele(g) {
    mueble(g, 74, 58, 48, 5, "#b86f50", "#733e39", 12);
    r(g, 90, 32, 32, 22, "#181425"); r(g, 90, 32, 32, 1, "#3a4466"); r(g, 103, 54, 6, 3, "#3a4466");
    r(g, 78, 53, 10, 5, "#262b44"); r(g, 78, 53, 10, 1, "#5a6988");                       // consola
    r(g, 96, 68, 5, 4, "#5a6988"); r(g, 104, 68, 5, 4, "#5a6988");
    r(g, 98, 69, 1, 1, "#fee761"); r(g, 106, 69, 1, 1, "#e43b44");                        // controles sobre la mesa
    r(g, 78, 70, 12, 8, "#3a4466"); r(g, 80, 72, 8, 1, "#181425");                        // cajones
  }

  function sillon(g) {   // sillón de espaldas a nosotros, mirando la tele
    r(g, 82, 94, 40, 22, "#68386c"); r(g, 84, 91, 36, 6, "#b55088"); r(g, 84, 91, 36, 1, "#f6757a");
    for (const x of [80, 119]) { r(g, x, 96, 5, 20, "#b55088"); r(g, x, 96, 5, 1, "#f6757a"); r(g, x + (x < 100 ? 0 : 4), 96, 1, 20, "#68386c"); }
    r(g, 82, 116, 40, 2, "#3e2731");
  }

  function estantes(g) {   // cajas de juegos sin marcas, solo bloques de color
    const rnd = azar(5), cols = ["#e43b44", "#0099db", "#feae34", "#63c74d", "#b55088", "#f77622", "#ffffff"];
    for (const y of [20, 32, 44, 56]) {
      r(g, 126, y, 42, 2, "#b86f50"); r(g, 126, y + 2, 42, 1, "#733e39");
      for (let x = 127; x < 166; x += 6) {
        const c = cols[Math.floor(rnd() * cols.length)];
        r(g, x, y - 10, 5, 10, c); r(g, x, y - 10, 5, 1, "#ffffff"); r(g, x + 1, y - 7, 3, 3, Paleta.sombra(c));
      }
    }
    mueble(g, 128, 68, 38, 5, "#8b9bb4", "#5a6988", 12);
    for (const [x, c] of [[131, "#e43b44"], [140, "#0099db"], [149, "#feae34"], [158, "#63c74d"]]) { r(g, x, 64, 7, 5, c); r(g, x, 64, 7, 1, "#ffffff"); }
  }

  function escritorioGamer(g) {
    mueble(g, 172, 66, 44, 5, "#5a6988", "#3a4466", 12);
    for (const x of [176, 192]) { r(g, x, 48, 14, 13, "#181425"); r(g, x + 6, 61, 2, 5, "#5a6988"); }
    r(g, 180, 67, 14, 2, "#5a6988"); r(g, 198, 67, 4, 2, "#8b9bb4");
    r(g, 207, 46, 9, 20, "#181425"); r(g, 208, 47, 7, 18, "#262b44");
    r(g, 186, 84, 14, 18, "#a22633"); r(g, 186, 84, 14, 2, "#e43b44"); r(g, 184, 92, 3, 10, "#181425"); r(g, 199, 92, 3, 10, "#181425");   // silla gamer
    r(g, 190, 103, 6, 3, "#181425");
  }

  function banco(g) {
    r(g, 218, 8, 30, 36, "#b86f50");
    for (let x = 221; x < 246; x += 5) for (let y = 11; y < 42; y += 5) r(g, x, y, 1, 1, "#733e39");
    for (const [x, y, w, h, c] of [[222, 12, 2, 14, "#e43b44"], [227, 12, 2, 12, "#feae34"], [232, 14, 8, 2, "#c0cbdc"], [232, 18, 2, 12, "#0099db"], [238, 20, 6, 8, "#8b9bb4"], [224, 30, 10, 3, "#3e8948"]]) r(g, x, y, w, h, c);
    mueble(g, 218, 66, 30, 5, "#b86f50", "#733e39", 12);
    r(g, 221, 48, 14, 19, "#262b44"); r(g, 223, 51, 9, 13, "#3e8948"); r(g, 226, 55, 3, 3, "#c0cbdc"); r(g, 223, 51, 9, 1, "#63c74d");   // compu abierta
    r(g, 238, 62, 10, 4, "#262b44"); circulo(g, 241, 64, 1, "#5a6988"); circulo(g, 245, 64, 1, "#5a6988");   // tarjeta de video
    for (let i = 0; i < 3; i++) r(g, 238 + i * 3, 56, 2, 5, i % 2 ? "#0099db" : "#63c74d");                  // memorias
    r(g, 236, 52, 10, 2, "#c0cbdc"); r(g, 243, 50, 2, 4, "#e43b44");                                         // destornillador
  }

  function mesaPartidas(g) {
    r(g, 14, 118, 44, 14, "#733e39"); r(g, 14, 118, 44, 2, "#b86f50"); r(g, 16, 132, 3, 3, "#3e2731"); r(g, 53, 132, 3, 3, "#3e2731");
    r(g, 20, 121, 32, 8, "#265c42");                                                                          // tapete
    for (const [x, y, c] of [[24, 123, "#e43b44"], [27, 126, "#e43b44"], [44, 123, "#0099db"], [41, 126, "#0099db"], [34, 124, "#feae34"]]) r(g, x, y, 2, 3, c);
    r(g, 33, 126, 3, 3, "#ffffff"); r(g, 34, 127, 1, 1, "#181425");                                           // dado
    for (const [x, y] of [[46, 125], [48, 126]]) r(g, x, y, 4, 3, "#ead4aa");
  }

  function puffs(g) {   // puffs para dormir de noche
    for (const [x, c] of [[136, "#f77622"], [196, "#b55088"], [226, "#0099db"]]) {
      circulo(g, x, 128, 9, Paleta.sombra(c)); circulo(g, x, 127, 8, c); circulo(g, x - 2, 124, 3, Paleta.luz(c));
    }
  }

  function neon(g, x, y, w, h, c) {
    r(g, x, y, w, 1, c); r(g, x, y + h - 1, w, 1, c); r(g, x, y, 1, h, c); r(g, x + w - 1, y, 1, h, c);
  }

  function animarPantallas(g, t, noche) {
    MAQ.forEach(([x, c], i) => { pantallaMaquina(g, i, x, t); resplandor(g, x + 9, Y0 + 16, 16, c, .12 + .15 * noche); });
    r(g, 92, 34, 28, 18, "#0099db");   // tele: escenario que se desplaza, con un saltarín
    r(g, 92, 46, 28, 6, "#3e8948"); r(g, 92, 46, 28, 1, "#63c74d");
    r(g, 92 + (t * 6) % 36 - 8, 38, 8, 3, "#ffffff"); r(g, 92 + 28 - (t * 10) % 34, 42, 4, 4, "#733e39");
    r(g, 100, 42 - Math.round(Math.abs(Math.sin(t * 4)) * 4), 3, 4, "#e43b44");
    resplandor(g, 106, 44, 26, "#2ce8f5", .12 + .12 * noche);
    r(g, 80, 54, 1, 1, Math.floor(t * 2) % 2 ? "#63c74d" : "#262b44");   // luz de la consola
    [[177, 0], [193, 1]].forEach(([x, k]) => {   // monitores de las compus gamer
      r(g, x, 49, 12, 10, "#181425");
      for (let i = 0; i < 5; i++) r(g, x + 1, 50 + i * 2, 2 + (Math.floor(t * 3 + i * 3 + k * 7) * 5) % 8, 1, i % 2 ? "#2ce8f5" : "#b55088");
    });
  }

  function animarRgb(g, t, noche) {
    r(g, 172, 71, 44, 1, rgb(t)); r(g, 180, 69, 14, 1, rgb(t, 2)); r(g, 198, 69, 4, 1, rgb(t, 4));
    circulo(g, 211, 52, 2, rgb(t, 1)); circulo(g, 211, 59, 2, rgb(t, 3)); r(g, 207, 46, 1, 20, rgb(t, 5));
    resplandor(g, 190, 60, 28, rgb(t), .08 + .1 * noche);
  }

  function animarNeon(g, t, quieto) {
    if (!quieto && Math.floor(t * 30) % 90 < 3) return;   // el letrero parpadea de vez en cuando
    g.save();
    g.shadowColor = Paleta.cerca("#ff0044"); g.shadowBlur = 8;
    for (let a = 0; a < 6.3; a += .1) r(g, Math.round(193 + Math.cos(a) * 14), Math.round(24 + Math.sin(a) * 14), 1, 1, "#ff0044");
    g.shadowColor = Paleta.cerca("#fee761");
    for (const [x, y, w, h] of [[196, 14, 2, 5], [193, 18, 5, 2], [191, 20, 3, 6], [188, 25, 5, 2], [189, 27, 3, 5]]) r(g, x, y, w, h, "#fee761");
    g.restore();
  }

  Sectores.agregar({
    id: "arcade", nombre: "Sala Arcade",
    puestos: {"guia-juego": [192, 114], curador: [148, 112], hardware: [238, 112], partidas: [36, 114]},
    actividades: [
      {x: 17, y: 108, que: "juega en la máquina", dir: 1}, {x: 57, y: 108, que: "juega en la máquina", dir: 1},
      {x: 102, y: 112, que: "juega en el sillón", dir: 1}, {x: 222, y: 114, que: "arma una compu", dir: 1},
    ],
    luces: [[17, 66, 22, "#e43b44"], [37, 66, 22, "#0099db"], [57, 66, 22, "#feae34"], [106, 44, 30, "#2ce8f5"],
      [193, 24, 34, "#ff0044"], [192, 56, 26, "#b55088"], [233, 58, 18, "#63c74d"]],
    zona: [12, 100, 244, 170],
    fondo(g) {
      suelo(g, azar(7));
      pared(g);
      MAQ.forEach(([x, c], i) => { poster(g, x + 1, i); maquina(g, x, c); });
      tele(g); sillon(g); estantes(g); escritorioGamer(g); banco(g); mesaPartidas(g); puffs(g);
    },
    animar(g, t, quieto, ocupados, noche = 0) {
      const tt = quieto ? 0 : t;
      animarPantallas(g, tt, noche);
      animarRgb(g, tt, noche);
      animarNeon(g, t, quieto);
      neon(g, 90, 32, 32, 22, rgb(tt, 4));
    },
  });
})();
