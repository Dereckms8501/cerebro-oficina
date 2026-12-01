// Dormitorio (256 x 176): literas de madera con escalerita, una ventana con cortinas y lamparita, un rincón de lectura
// con sillón y lámpara de pie, y luces de hadas en el techo. Sin puestos: es para dormir de noche y descansar de día.
// Camas: [x, y] = centro de la almohada; el cuerpo queda acostado a la derecha (de x+6 a unos x+30).
(() => {
  const {r, mueble, circulo, azar, resplandor, PARED, ANCHO, ALTO} = Sectores;
  const VENTANA = [140, 8, 20, 26];
  const LAMPARITA = [150, 43];
  const LAMPARA_PIE = [82, 76];
  // Fila de atrás: tres niveles contra la pared. Fila de adelante: una litera de tres y dos de dos niveles.
  const NIV_A = [20, 36, 52];
  const LITERAS = [14, 56, 98, 172, 214].map(x => ({x, ys: NIV_A}))
    .concat([{x: 130, ys: [90, 106, 122]}, {x: 172, ys: [106, 122]}, {x: 214, ys: [106, 122]}]);
  const SABANAS = ["#c0cbdc", "#ead4aa", "#8b9bb4", "#e8b796", "#c0cbdc", "#ead4aa"];
  const CAMAS = LITERAS.flatMap(l => [...l.ys].reverse().map(y => [l.x, y]));

  function pared(g) {
    r(g, 0, 0, ANCHO, PARED, "#8b9bb4");
    for (let x = 4; x < ANCHO; x += 12) r(g, x, 0, 1, PARED, "rgba(90,105,136,.45)");   // rayitas del papel
    r(g, 0, 38, ANCHO, 14, "#e4a672"); r(g, 0, 38, ANCHO, 1, "#ead4aa"); r(g, 0, 40, ANCHO, 1, "#b86f50");   // zócalo de madera
    r(g, 0, PARED - 2, ANCHO, 2, "rgba(0,0,0,.3)");
  }

  function piso(g, rnd) {
    r(g, 0, PARED, ANCHO, ALTO - PARED, "#c28569");
    for (let y = PARED, f = 0; y < ALTO; y += 8, f++) {
      r(g, 0, y, ANCHO, 1, "#b86f50");
      for (let x = (f % 3) * 20; x < ANCHO; x += 60) { r(g, x, y, 1, 8, "#b86f50"); r(g, x + 2, y + 2, 10, 1, rnd() > .5 ? "#d77643" : "#e8b796"); }
    }
    r(g, 0, PARED, ANCHO, 2, "rgba(0,0,0,.3)");
  }

  function ventana(g) {
    const [x, y, w, h] = VENTANA;
    r(g, x - 2, y - 2, w + 4, h + 4, "#ead4aa");
    g.clearRect(x, y, w, h);
    r(g, x + w / 2 - 1, y, 2, h, "#ead4aa"); r(g, x, y + 12, w, 2, "#ead4aa");
    r(g, x - 4, y + h + 2, w + 8, 2, "#ead4aa"); r(g, x - 4, y + h + 4, w + 8, 1, "#c28569");
    r(g, x - 7, y - 4, w + 14, 2, "#733e39");                                    // barra de la cortina
    for (const cx of [x - 6, x + w + 1]) {
      r(g, cx, y - 3, 5, h + 11, "#b55088"); r(g, cx, y - 3, 1, h + 11, "#f6757a"); r(g, cx + 4, y - 3, 1, h + 11, "#68386c");
      r(g, cx, y + 16, 5, 2, "#feae34");                                          // amarre
    }
  }

  function comoda(g) {   // mesita de noche bajo la ventana, con la lamparita
    mueble(g, 138, 52, 24, 5, "#e4a672", "#b86f50", 11);
    r(g, 140, 59, 9, 7, "#d77643"); r(g, 151, 59, 9, 7, "#d77643"); r(g, 143, 62, 3, 1, "#feae34"); r(g, 154, 62, 3, 1, "#feae34");
    r(g, 149, 49, 2, 3, "#733e39"); r(g, 145, 52, 10, 1, "#733e39");
    r(g, 145, 40, 10, 9, "#fee761"); r(g, 145, 40, 10, 1, "#ffffff"); r(g, 146, 41, 2, 7, "#feae34");   // pantalla
    r(g, 140, 49, 4, 3, "#e43b44"); r(g, 140, 49, 4, 1, "#f6757a");                                    // libro
  }

  function cama(g, x, y, sabana) {   // un nivel visto de lado: colchón, tabla de madera y almohada (el Motor pone al personaje)
    r(g, x - 6, y + 8, 38, 2, "#b86f50"); r(g, x - 6, y + 10, 38, 1, "#733e39");
    r(g, x - 6, y + 3, 37, 5, sabana); r(g, x - 6, y + 3, 37, 1, Paleta.luz(sabana)); r(g, x - 6, y + 7, 37, 1, Paleta.sombra(sabana));
    r(g, x - 5, y - 2, 10, 5, "#ffffff"); r(g, x - 4, y - 3, 8, 1, "#ffffff"); r(g, x - 5, y + 2, 10, 1, "#c0cbdc"); r(g, x - 3, y - 2, 3, 1, "#c0cbdc");
  }

  function litera(g, {x, ys}, i) {
    const arriba = ys[0] - 12, suelo = ys[ys.length - 1] + 12;
    r(g, x - 8, suelo, 44, 2, "rgba(0,0,0,.28)");
    for (const px of [x - 7, x + 31]) { r(g, px, arriba, 2, suelo - arriba, "#733e39"); r(g, px, arriba, 1, suelo - arriba, "#b86f50"); }
    r(g, x - 7, arriba, 40, 2, "#b86f50"); r(g, x - 7, arriba, 40, 1, "#e4a672");
    r(g, x + 35, arriba + 4, 1, suelo - arriba - 4, "#733e39");                      // riel de la escalerita
    for (let y = ys[0] - 4; y < suelo - 2; y += 5) r(g, x + 33, y, 2, 1, "#e4a672");
    ys.forEach((y, k) => cama(g, x, y, SABANAS[(i + k) % SABANAS.length]));
  }

  function peluche(g) {   // un peluche en el piso, junto a la litera grande
    circulo(g, 118, 134, 3, "#e4a672"); r(g, 116, 130, 2, 2, "#e4a672"); r(g, 119, 130, 2, 2, "#e4a672"); r(g, 117, 134, 1, 1, "#181425"); r(g, 119, 134, 1, 1, "#181425");
  }

  function rincon(g) {   // alfombra, sillón doble, mesita con libro y lámpara de pie
    r(g, 12, 100, 100, 38, "#3a4466"); r(g, 14, 102, 96, 34, "#124e89"); r(g, 14, 102, 96, 1, "#0099db");
    for (let x = 18; x < 108; x += 8) r(g, x, 134, 4, 1, "#feae34");
    r(g, 22, 84, 52, 20, "#265c42"); r(g, 22, 84, 52, 2, "#3e8948");                        // respaldo
    r(g, 18, 90, 8, 26, "#265c42"); r(g, 70, 90, 8, 26, "#265c42"); r(g, 18, 90, 8, 2, "#3e8948"); r(g, 70, 90, 8, 2, "#3e8948");
    r(g, 26, 104, 44, 10, "#3e8948"); r(g, 26, 104, 44, 1, "#63c74d"); r(g, 48, 104, 1, 10, "#265c42");
    r(g, 26, 114, 44, 3, "#193c3e"); r(g, 20, 116, 3, 2, "#3e2731"); r(g, 73, 116, 3, 2, "#3e2731");
    r(g, 29, 96, 9, 9, "#feae34"); r(g, 29, 96, 9, 1, "#fee761"); r(g, 58, 96, 9, 9, "#f6757a"); r(g, 58, 96, 9, 1, "#e8b796");   // cojines
    mueble(g, 92, 102, 14, 4, "#b86f50", "#733e39", 8);
    r(g, 94, 97, 8, 5, "#0099db"); r(g, 94, 99, 8, 1, "#ffffff"); r(g, 98, 93, 4, 4, "#ffffff"); r(g, 102, 94, 2, 2, "#ffffff");   // libros y taza
    const [lx, ly] = LAMPARA_PIE;
    r(g, lx - 1, ly + 6, 3, 36, "#5a6988"); r(g, lx - 5, ly + 41, 11, 2, "#3a4466");
    r(g, lx - 6, ly - 4, 13, 10, "#fee761"); r(g, lx - 6, ly - 4, 13, 1, "#ffffff"); r(g, lx - 5, ly - 3, 3, 8, "#feae34");
  }

  function planta(g) {
    for (const [cx, cy, rad] of [[112, 100, 5], [108, 109, 5], [117, 110, 4]]) { circulo(g, cx, cy, rad, "#3e8948"); circulo(g, cx - 1, cy - 1, rad - 2, "#63c74d"); }
    mueble(g, 106, 114, 12, 6, "#d77643", "#be4a2f", 3);
  }

  function cordonLuces(g) {   // el cable de las luces de hadas; los foquitos se prenden en animar
    for (let x = 6; x < ANCHO - 6; x++) r(g, x, 2 + Math.round(Math.sin(x / 13) * 1.5 + 1.5), 1, 1, "#3e2731");
  }

  const foquito = i => { const x = 12 + i * 14; return [x, 4 + Math.round(Math.sin(x / 13) * 1.5 + 1.5)]; };

  function luces(g, t, quieto, noche) {
    const colores = ["#fee761", "#f6757a", "#2ce8f5", "#63c74d"];
    for (let i = 0; i < 17; i++) {
      const [x, y] = foquito(i), brilla = !quieto && Math.sin(t * 1.3 + i * 2.1) > -.3;
      r(g, x, y, 2, 2, noche > .3 && brilla ? colores[i % 4] : "#8b9bb4");
      if (noche > .3 && brilla) resplandor(g, x + 1, y + 1, 9, colores[i % 4], .1 * noche);
    }
  }

  function lamparas(g, t, quieto, noche) {
    const fallo = !quieto && Math.floor(t * 2) % 41 === 0;                         // la lamparita titila muy de vez en cuando
    resplandor(g, LAMPARITA[0], LAMPARITA[1], 26 + Math.sin(t * 1.5) * 1.5, "#feae34", fallo ? .08 : .08 + .3 * noche);
    resplandor(g, LAMPARA_PIE[0], LAMPARA_PIE[1], 30, "#fee761", .06 + .2 * noche);
    if (noche > .3) resplandor(g, VENTANA[0] + 10, VENTANA[1] + 10, 40, "#c0cbdc", .14 * noche);   // luz de luna
  }

  Sectores.agregar({
    id: "dormitorio", nombre: "Dormitorio",
    puestos: {},
    actividades: [
      {x: 38, y: 116, que: "lee en el sillón", dir: 1}, {x: 58, y: 116, que: "lee en el sillón", dir: 1},
      {x: 98, y: 120, que: "hojea un libro junto a la lámpara", dir: -1}, {x: 64, y: 134, que: "acomoda las almohadas", dir: 1},
    ],
    camas: CAMAS,
    ventanas: [VENTANA],
    luces: [[LAMPARITA[0], LAMPARITA[1], 24, "#feae34"], [LAMPARA_PIE[0], LAMPARA_PIE[1], 28, "#fee761"], [150, 20, 36, "#c0cbdc"]],
    zona: [12, 140, 244, 172],
    fondo(g) {
      piso(g, azar(5));
      pared(g);
      ventana(g);
      cordonLuces(g);
      comoda(g); rincon(g); planta(g); peluche(g);
      LITERAS.forEach((l, i) => litera(g, l, i));
    },
    animar(g, t, quieto, ocupados, noche = 0) {
      luces(g, t, quieto, noche);
      lamparas(g, t, quieto, noche);
    },
  });
})();
