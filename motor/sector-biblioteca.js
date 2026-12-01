// Biblioteca del Árbol: biblioteca circular dentro de un árbol gigante. Estantes curvos llenos de libros,
// una escalera, la esfera armilar al centro, un rosetón con cielo, raíces, mesas con velas.
// Los muebles están en sector-biblioteca-muebles.js (se carga antes que este).
(() => {
  const {r, circulo, azar, resplandor, PARED, PASO, ANCHO, ALTO} = Sectores;
  const {anillo, todos} = BibliotecaMuebles;
  const LIBROS = ["#3e8948", "#265c42", "#63c74d", "#3e8948", "#a22633", "#be4a2f", "#124e89", "#0099db",
    "#feae34", "#733e39", "#68386c", "#b55088", "#ead4aa", "#193c3e", "#d77643"];
  const HOJAS = ["#193c3e", "#265c42", "#3e8948", "#63c74d"];
  const ROSETON = [128, 18, 12];
  const FAROLES = [[70, 15], [190, 15]];
  const VELAS = [[80, 52], [206, 52], [84, 94]];   // donde va la llamita de cada vela

  // Los estantes se curvan hacia arriba en las orillas: así se siente que la sala es redonda.
  const curva = x => Math.round(5 * ((x - 128) / 128) ** 2);

  function filaDeLibros(g, base, rnd) {
    for (let x = 0; x < ANCHO;) {
      const w = 1 + Math.floor(rnd() * 3), h = 5 + Math.floor(rnd() * 4);
      const c = LIBROS[Math.floor(rnd() * LIBROS.length)], y = base - curva(x) - h;
      r(g, x, y, w, h, c);
      if (w > 1) { r(g, x, y + 1, w, 1, Paleta.luz(c)); r(g, x + w - 1, y, 1, h, Paleta.sombra(c)); }
      x += w + (rnd() < .08 ? 2 : 0);
    }
    for (let x = 0; x < ANCHO; x++) {
      r(g, x, base - curva(x), 1, 2, "#b86f50");
      r(g, x, base - curva(x) + 2, 1, 1, "#3e2731");
    }
  }

  function estantes(g, rnd) {
    r(g, 0, 0, ANCHO, PARED, "#3e2731");
    for (let fila = 0; fila < 4; fila++) filaDeLibros(g, 15 + fila * 11, rnd);
    for (const x of [6, 48, 90, 164, 206, 248]) {
      r(g, x, 0, 4, PARED, "#733e39"); r(g, x, 0, 1, PARED, "#b86f50"); r(g, x + 3, 0, 1, PARED, "#3e2731");
    }
    r(g, 0, PARED - 3, ANCHO, 3, "#733e39"); r(g, 0, PARED - 3, ANCHO, 1, "#b86f50");   // zócalo
  }

  // Rosetón redondo: se borra el hueco (el motor pinta el cielo detrás) y se dibuja el marco con la cruz.
  function roseton(g) {
    const [cx, cy, rad] = ROSETON;
    circulo(g, cx, cy, rad + 3, "#3e2731"); circulo(g, cx, cy, rad + 2, "#733e39");
    anillo(g, cx, cy, rad + 2, rad + 2, "#b86f50", Math.PI, Math.PI * 1.5);
    for (let dy = -rad; dy <= rad; dy++) {
      const w = Math.round(Math.sqrt(rad * rad - dy * dy));
      g.clearRect(cx - w, cy + dy, 2 * w + 1, 1);
    }
    r(g, cx, cy - rad, 1, 2 * rad + 1, "#733e39"); r(g, cx - rad, cy, 2 * rad + 1, 1, "#733e39");
    anillo(g, cx, cy, 5, 5, "#733e39");
  }

  function copa(g, rnd) {   // hojas del árbol arriba, enredaderas colgando y hojas alrededor del rosetón
    for (let i = 0; i < 90; i++) circulo(g, Math.floor(rnd() * ANCHO), Math.floor(rnd() * 4), 1 + Math.floor(rnd() * 3), HOJAS[i % 4]);
    for (const x of [24, 60, 104, 152, 184, 230]) {
      const largo = 10 + (x % 14);
      for (let y = 2; y < largo; y++) r(g, x + (y % 5 === 0 ? 1 : 0), y, 1, 1, HOJAS[1 + (y % 3)]);
      r(g, x - 1, largo, 3, 2, "#63c74d");
    }
    const [cx, cy, rad] = ROSETON;
    for (let a = 0; a < Math.PI * 2; a += .45) {
      circulo(g, Math.round(cx + (rad + 4) * Math.cos(a)), Math.round(cy + (rad + 3) * Math.sin(a)), 1 + Math.floor(rnd() * 2), HOJAS[1 + Math.floor(rnd() * 3)]);
    }
  }

  function raiz(g, puntos) {   // raíz gruesa que se va afinando
    for (let i = 0; i < puntos.length - 1; i++) {
      const [x1, y1] = puntos[i], [x2, y2] = puntos[i + 1];
      for (let k = 0; k <= 10; k++) {
        const x = Math.round(x1 + (x2 - x1) * k / 10), y = Math.round(y1 + (y2 - y1) * k / 10);
        circulo(g, x, y, Math.max(1, 3 - i), "#3e2731");
        r(g, x - 1, y - 1, 1, 1, "#733e39");
      }
    }
  }

  function piso(g) {
    r(g, 0, PARED, ANCHO, ALTO - PARED, "#b86f50");
    for (let rx = 14; rx < 220; rx += 11) {   // anillos del tronco alrededor de la esfera
      for (let a = 0; a < Math.PI * 2; a += 1 / (rx * 2)) {
        const x = Math.round(128 + rx * Math.cos(a)), y = Math.round(100 + rx * .42 * Math.sin(a));
        if (y > PARED + 2 && y < ALTO) r(g, x, y, 1, 1, rx % 2 ? "#c28569" : "#733e39");
      }
    }
    r(g, 0, PARED, ANCHO, 3, "rgba(24,20,37,.35)");
    const [y0, y1] = PASO;   // alfombra larga por donde se cruza de un cuarto a otro
    r(g, 0, y0 + 3, ANCHO, y1 - y0 - 6, "#265c42");
    for (const y of [y0 + 4, y1 - 5]) r(g, 0, y, ANCHO, 1, "#feae34");
    for (let x = 8; x < ANCHO; x += 16) {
      for (let k = 0; k < 4; k++) r(g, x - k, y0 + 11 + k, 2 * k + 1, 1, "#3e8948");
      for (let k = 0; k < 4; k++) r(g, x - 3 + k, y0 + 15 + k, 7 - 2 * k, 1, "#3e8948");
      r(g, x, y0 + 14, 1, 1, "#fee761");
    }
  }

  function faroles(g) {   // frascos de luz colgados de la copa
    for (const [x, y] of FAROLES) {
      r(g, x, 3, 1, y - 4, "#3e2731");
      r(g, x - 2, y - 1, 5, 1, "#3e2731"); r(g, x - 2, y, 5, 6, "#feae34"); r(g, x - 1, y + 1, 3, 4, "#fee761");
      r(g, x - 2, y + 6, 5, 1, "#3e2731");
    }
  }

  function llama(g, x, y, t, quieto) {
    const alto = quieto ? 2 : 2 + (Math.sin(t * 13 + x) > .3 ? 1 : 0);
    r(g, x, y + 2 - alto, 1, alto, "#feae34");
    r(g, x, y + 1, 1, 1, "#fee761");
    resplandor(g, x, y + 1, 7, "#feae34", .25);
  }

  function planetas(g, t) {   // dos planetitas que giran alrededor de la esfera
    [[17, 6, .5, "#e43b44", 1], [14, 9, -.35, "#0099db", 2]].forEach(([rx, ry, vel, c, tam], i) => {
      const a = t * vel + i * 2.3, x = Math.round(128 + rx * Math.cos(a)), y = Math.round(70 + ry * Math.sin(a));
      if (Math.sin(a) < 0 && Math.abs(x - 128) < 10) return;   // pasa por detrás de la esfera
      circulo(g, x, y, tam, c);
      r(g, x - tam, y - tam, 1, 1, Paleta.luz(c));
    });
  }

  function libroFlotante(g, t) {   // un libro abierto que flota y pasa páginas solo
    const y = Math.round(84 + Math.sin(t * 1.6) * 2), pagina = Math.floor(t * 2.5) % 3;
    r(g, 96, y, 5, 3, "#68386c"); r(g, 102, y, 5, 3, "#68386c");
    r(g, 97, y - 1, 4, 3, "#ffffff"); r(g, 102, y - 1, 4, 3, "#ead4aa");
    if (pagina === 1) r(g, 101, y - 3, 1, 3, "#ffffff");
    r(g, 99, y + 5, 3, 1, "rgba(24,20,37,.3)");
  }

  // De día entra un haz de luz por el rosetón con polvito brillante.
  function rayoDeLuz(g, t, dia, quieto) {
    for (let y = 31; y < 132; y++) r(g, Math.round(118 + (y - 31) * .35), y, 18 + Math.floor((y - 31) * .12), 1, `rgba(254,231,97,${(.07 * dia).toFixed(3)})`);
    if (quieto) return;
    for (let i = 0; i < 10; i++) {
      const y = 36 + ((i * 37 + t * 4) % 92), x = 124 + (y - 31) * .35 + ((i * 13) % 16) + Math.sin(t + i) * 2;
      g.globalAlpha = dia * (.4 + .4 * Math.sin(t * 2 + i));
      r(g, Math.round(x), Math.round(y), 1, 1, "#ffffff");
    }
    g.globalAlpha = 1;
  }

  function luciernagas(g, t, noche) {
    for (let i = 0; i < 9; i++) {
      const x = 16 + ((i * 53 + t * 3) % 224) + Math.sin(t + i) * 4, y = 60 + ((i * 29) % 70) + Math.sin(t * 1.4 + i * 2) * 5;
      g.globalAlpha = noche * (.5 + .5 * Math.sin(t * 3 + i));
      r(g, Math.round(x), Math.round(y), 1, 1, "#fee761");
    }
    g.globalAlpha = 1;
  }

  function hojasQueCaen(g, t) {
    for (let i = 0; i < 5; i++) {
      const y = 4 + (t * 5 + i * 23) % 130, x = (i * 53 + 20) % 236 + Math.sin(t * 1.3 + i) * 5;
      r(g, Math.round(x), Math.round(y), 2, 1, i % 2 ? "#63c74d" : "#3e8948");
    }
  }

  Sectores.agregar({
    id: "biblioteca", nombre: "Biblioteca del Árbol",
    puestos: {universidad: [27, 82], redactor: [68, 82], investigador: [194, 82], matematico: [231, 82],
      dibujante: [40, 124], profesor: [180, 124]},
    libres: [[66, 124]],
    zona: [12, 88, 244, 164],
    actividades: [
      {x: 161, y: 76, que: "busca un libro", dir: 1},
      {x: 96, y: 124, que: "lee", dir: -1},
      {x: 148, y: 116, que: "mira el globo", dir: -1},
      {x: 216, y: 126, que: "escribe en la pizarra", dir: 1},
    ],
    ventanas: [[ROSETON[0] - ROSETON[2], ROSETON[1] - ROSETON[2], ROSETON[2] * 2 + 1, ROSETON[2] * 2 + 1]],
    luces: [[36, 55, 18, "#fee761"], [80, 51, 18, "#feae34"], [206, 51, 18, "#feae34"], [242, 54, 14, "#feae34"],
      [84, 93, 22, "#feae34"], [70, 18, 26, "#feae34"], [190, 18, 26, "#feae34"], [128, 70, 26, "#2ce8f5"]],
    fondo(g) {
      const rnd = azar(14);
      piso(g);
      estantes(g, rnd);
      roseton(g);
      copa(g, rnd);
      raiz(g, [[0, 34], [9, 56], [16, 72], [9, 86]]);
      raiz(g, [[256, 30], [248, 54], [242, 70], [250, 84]]);
      raiz(g, [[96, 48], [100, 60], [108, 64]]);
      faroles(g);
      todos(g);
    },
    animar(g, t, quieto, ocupados, noche = 0) {
      if (noche < 1) rayoDeLuz(g, t, 1 - noche, quieto);
      planetas(g, t);
      libroFlotante(g, t);
      for (const [x, y] of VELAS) llama(g, x, y, t, quieto);
      if (quieto) return;
      if (noche > 0) luciernagas(g, t, noche);
      hojasQueCaen(g, t);
    },
  });
})();
