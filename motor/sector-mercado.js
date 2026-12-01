// Mercado de Linternas (256 x 176): calle de adoquines con tres puestos bajo toldos. El primero es el de las monedas
// (Finanzas); los otros dos quedan armados y vacíos para mercaderes futuros (se llenan solos por orden de llegada,
// agregando al agente en agentes.json con "sector": "mercado"). El cielo de arriba lo pinta el motor según la hora.
(() => {
  const {r, mueble, circulo, azar, resplandor, PARED, ANCHO, ALTO} = Sectores;
  const PUESTOS = [{x: 8, w: 90, c: "#e43b44"}, {x: 112, w: 54, c: "#0099db"}, {x: 184, w: 60, c: "#3e8948"}];
  const LINTERNAS = [16, 48, 80, 112, 144, 176, 208, 240];
  const NOREN = [[120, "#0099db"], [192, "#3e8948"]];   // cortinas de los puestos libres: x y color
  const cuerda = x => 7 + Math.round(5 * Math.sin(Math.PI * (x % 64) / 64));

  function ciudad(g, rnd) {
    g.clearRect(0, 0, ANCHO, 30);
    for (const [x, w, h] of [[0, 24, 14], [28, 30, 26], [62, 22, 18], [88, 34, 30], [126, 24, 16], [154, 32, 28], [190, 22, 20], [216, 40, 24]]) {
      r(g, x, PARED - h - 4, w, h + 4, "#262b44");
      r(g, x - 2, PARED - h - 6, w + 4, 3, "#181425");               // tejado
      r(g, x + w / 2 - 2, PARED - h - 9, 4, 3, "#181425");
      for (let i = 0; i < 3; i++) if (rnd() > .35) r(g, x + 3 + i * 8, PARED - h + 2 + Math.floor(rnd() * 8), 3, 3, "#feae34");
    }
  }

  function adoquines(g) {
    r(g, 0, PARED, ANCHO, ALTO - PARED, "#5a6988");
    for (let y = PARED; y < ALTO; y += 8) {   // juntas alternadas, como ladrillos
      const fila = (y - PARED) / 8;
      r(g, 0, y, ANCHO, 1, "#3a4466");
      for (let x = (fila % 2) * 6; x < ANCHO; x += 12) { r(g, x, y + 1, 1, 7, "#3a4466"); r(g, x + 1, y + 1, 10, 1, "#8b9bb4"); }
    }
    r(g, 0, PARED, ANCHO, 2, "rgba(0,0,0,.3)");
  }

  function toldo(g, {x, w, c}) {
    r(g, x, 34, w, 12, "#ffffff");
    for (let i = 0; i < w; i += 6) r(g, x + i, 34, 3, 12, c);
    r(g, x, 34, w, 1, "#c0cbdc");
    for (let i = 0; i < w; i += 6) { r(g, x + i, 46, 3, 3, c); r(g, x + i + 3, 46, 3, 2, "#ffffff"); }
    r(g, x, 50, w, 1, "rgba(0,0,0,.3)");
    r(g, x, 34, 2, 54, "#733e39"); r(g, x + w - 2, 34, 2, 54, "#733e39");           // postes
    r(g, x + 2, 51, w - 4, 15, "#3e2731");                                           // fondo del puesto
    r(g, x + 2, 51, w - 4, 1, "#262b44");
    mueble(g, x, 66, w, 6, "#e4a672", "#733e39", 14);                                // mostrador
    for (let i = x + 6; i < x + w - 4; i += 10) r(g, i, 73, 1, 13, "#3e2731");
  }

  function finanzas(g) {   // el puesto de las monedas: balanza, ábaco, monedas y libro de cuentas
    r(g, 14, 55, 18, 1, "#feae34");                                                  // estante con tarros
    for (const [x, c] of [[16, "#e43b44"], [22, "#feae34"], [27, "#63c74d"]]) { r(g, x, 51, 4, 4, c); r(g, x, 51, 4, 1, "#ffffff"); }
    r(g, 38, 52, 18, 12, "#733e39"); r(g, 39, 53, 16, 10, "#3e2731");                // ábaco
    for (let i = 0; i < 4; i++) { r(g, 39, 55 + i * 2, 16, 1, "#b86f50"); r(g, 41 + i * 3, 54 + i * 2, 2, 2, "#e43b44"); r(g, 48 - i, 54 + i * 2, 2, 2, "#e43b44"); }
    r(g, 22, 64, 10, 2, "#feae34"); r(g, 26, 52, 1, 12, "#feae34"); r(g, 25, 51, 3, 2, "#fee761");   // pie de la balanza
    for (const [x, n] of [[60, 3], [66, 5], [72, 2]]) {                              // pilas de monedas
      for (let k = 0; k < n; k++) { r(g, x, 65 - k, 5, 1, k % 2 ? "#fee761" : "#feae34"); }
      r(g, x, 66, 5, 1, "#b86f50");
    }
    r(g, 78, 60, 14, 6, "#ffffff"); r(g, 84, 60, 2, 6, "#c0cbdc"); r(g, 77, 66, 16, 1, "#a22633");   // libro de cuentas
    for (const y of [61, 63]) { r(g, 79, y, 4, 1, "#8b9bb4"); r(g, 87, y, 4, 1, "#8b9bb4"); }
    r(g, 93, 61, 3, 5, "#181425"); r(g, 94, 55, 1, 7, "#ffffff");                    // tintero y pluma
  }

  function libre(g, {x, w}) {   // puesto vacío pero armado: repisas, cajas sin nada y un letrero en blanco
    r(g, x + 4, 56, w - 8, 1, "#733e39");
    for (const dx of [8, 22, 36]) if (dx < w - 12) { r(g, x + dx, 52, 5, 4, "#c0cbdc"); r(g, x + dx, 52, 5, 1, "#ffffff"); }
    r(g, x + w / 2 - 9, 38, 18, 8, "#e4a672"); r(g, x + w / 2 - 9, 38, 18, 1, "#733e39"); r(g, x + w / 2 - 9, 45, 18, 1, "#733e39");
    r(g, x + 6, 62, 10, 4, "#b86f50"); r(g, x + 6, 62, 10, 1, "#e4a672");            // cajita y bandeja vacías
    r(g, x + w - 20, 63, 12, 3, "#8b9bb4");
  }

  function carga(g) {
    for (const [x, y] of [[100, 76], [100, 86]]) { r(g, x, y, 11, 10, "#b86f50"); r(g, x, y, 11, 2, "#e4a672"); r(g, x, y + 4, 11, 1, "#733e39"); r(g, x + 5, y, 1, 10, "#733e39"); }
    for (const [x, y] of [[170, 80], [170, 71]]) {   // sacos de arroz
      circulo(g, x + 6, y + 6, 6, "#ead4aa"); r(g, x + 3, y, 7, 3, "#e8b796"); r(g, x + 5, y + 1, 3, 1, "#733e39");
    }
    mueble(g, 10, 120, 16, 8, "#b86f50", "#733e39", 6);                              // barril con fruta
    for (const [dx, c] of [[2, "#e43b44"], [6, "#feae34"], [10, "#63c74d"]]) circulo(g, 10 + dx + 1, 119, 2, c);
    for (const x of [232, 240]) { r(g, x, 124, 8, 8, "#b86f50"); r(g, x, 124, 8, 2, "#e4a672"); r(g, x + 3, 124, 2, 8, "#733e39"); }   // cajas bajas
  }

  function esteras(g) {   // una estera de paja al pie de cada puesto, para dormir de noche
    for (const x of [30, 127, 202]) {
      r(g, x, 120, 26, 14, "#e4a672"); r(g, x, 120, 26, 1, "#ead4aa");
      for (let k = 3; k < 14; k += 3) r(g, x + 1, 120 + k, 24, 1, "#b86f50");
      r(g, x + 3, 122, 8, 4, "#ead4aa");
    }
  }

  function farol(g, x, y, c, dx = 0) {
    r(g, x + dx - 2, y + 2, 5, 1, "#feae34"); r(g, x + dx - 2, y + 3, 5, 5, c);
    r(g, x + dx - 1, y + 4, 1, 3, "#f6757a"); r(g, x + dx + 2, y + 3, 1, 5, "#a22633"); r(g, x + dx - 2, y + 8, 5, 1, "#feae34");
    r(g, x + dx, y + 9, 1, 2, "#feae34");
  }

  function balanza(g, t) {   // el astil de la balanza se mece despacio y los platillos cuelgan de sus puntas
    const dy = Math.round(Math.sin(t * .8));
    r(g, 18, 52 + dy, 17, 1, "#feae34");
    for (const [x, y] of [[18, 52 + dy], [34, 52 - dy]]) { r(g, x, y + 1, 1, 5, "#c9a24a"); r(g, x - 3, y + 6, 7, 1, "#feae34"); r(g, x - 2, y + 5, 5, 1, "#fee761"); }
  }

  function noren(g, t) {   // cortinas de tela de los puestos libres
    for (const [x, c] of NOREN) {
      r(g, x - 2, 51, 38, 1, "#733e39");
      for (let i = 0; i < 3; i++) {
        const dx = Math.round(Math.sin(t * 1.4 + i + x) * .8);
        r(g, x + i * 12 + dx, 52, 9, 11, c); r(g, x + i * 12 + dx, 52, 9, 1, "#ffffff"); r(g, x + i * 12 + dx, 63, 9, 1, "#262b44");
      }
    }
  }

  Sectores.agregar({
    id: "mercado", nombre: "Mercado de Linternas",
    puestos: {finanzas: [56, 110]},
    libres: [[139, 110], [214, 110]],
    actividades: [{x: 100, y: 122, que: "mira los puestos", dir: 1}],
    ventanas: [[0, 0, ANCHO, 30]],
    luces: LINTERNAS.map(x => [x, cuerda(x) + 6, 30, x % 32 ? "#f77622" : "#e43b44"]),
    zona: [12, 100, 244, 170],
    fondo(g) {
      ciudad(g, azar(11));
      adoquines(g);
      carga(g); esteras(g);
      PUESTOS.forEach(p => toldo(g, p));
      finanzas(g);
      PUESTOS.slice(1).forEach(p => libre(g, p));
      for (let x = 0; x < ANCHO; x++) r(g, x, cuerda(x), 1, 1, "#181425");
    },
    animar(g, t, quieto, ocupados, noche = 0) {
      balanza(g, t);
      noren(g, t);
      LINTERNAS.forEach((x, i) => {   // farolillos de papel que se mecen con el viento
        const dx = Math.round(Math.sin(t * 1.6 + x * .3) * 1.2), y = cuerda(x);
        r(g, x, y + 1, 1, 3, "#3e2731");
        resplandor(g, x + dx, y + 8, 14, i % 2 ? "#f77622" : "#e43b44", .12 + .2 * noche);
        farol(g, x, y + 2, i % 2 ? "#f77622" : "#e43b44", dx);
      });
      if (!quieto && Math.sin(t * 1.6) > .9) circulo(g, 67, 62, 1, "#ffffff");   // brillito en las monedas
    },
  });
})();
