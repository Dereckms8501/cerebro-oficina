// Arma los sprites de los personajes a partir de matrices de texto (un carácter = un pixel).
//
// Formato de un personaje (ver personajes-<sector>.js):
//   paleta: {letra: "#color"}       → "." es transparente
//   base: ["filas", ...]            → el dibujo quieto
//   ancla: 7                        → columna de la base donde van los pies (si falta: el centro)
//   cuadros: {quieto, caminando, trabajando, dormido}
//      cada uno es una lista de cuadros; cada cuadro es una lista de capas [x, y, ["filas"]]
//      que se pintan encima de la base. En una capa "." deja lo de abajo y " " lo borra.
// Herramientas para dibujarlos: espejo (se escribe la mitad izquierda y se refleja), andar (los 4 cuadros de
// caminar salen solos de la base) y cerrados (la capa de ojos cerrados para parpadear y dormir).
// Medida común: unas 32 filas (cabeza de 16, cuerpo de 16), hasta 24 de ancho, pies en el centro.
window.Cuerpo = (() => {
  const registro = {};
  const cache = {};

  function medir(capas) {
    let x0 = 0, y0 = 0, x1 = 0, y1 = 0;
    for (const [x, y, filas] of capas) {
      x0 = Math.min(x0, x); y0 = Math.min(y0, y);
      x1 = Math.max(x1, x + Math.max(...filas.map(f => f.length)));
      y1 = Math.max(y1, y + filas.length);
    }
    return {x0, y0, w: x1 - x0, h: y1 - y0};
  }

  // Junta todas las capas en una cuadrícula de letras (null = transparente).
  function cuadricula(capas, x0, y0, w, h) {
    const m = Array.from({length: h}, () => Array(w).fill(null));
    for (const [x, y, filas] of capas) {
      filas.forEach((fila, j) => [...fila].forEach((ch, i) => {
        if (ch !== ".") m[y + j - y0][x + i - x0] = ch === " " ? null : ch;
      }));
    }
    return m;
  }

  // Cuadro de respirar: la mitad de arriba baja un pixel.
  function respirar(m) {
    const corte = Math.floor(m.length / 2);
    return m.map((fila, y) => (y === 0 ? fila.map(() => null) : y <= corte ? [...m[y - 1]] : fila));
  }

  // Tres tonos por parte con la luz arriba a la izquierda: luz en el borde de arriba,
  // sombra en el de abajo y en el derecho (tonos de la rampa de Paleta, con hue shifting).
  function tono(c, ch, {arriba, abajo, der}) {
    if (arriba !== ch && abajo === ch) return Paleta.luz(c);
    if (arriba === ch && (abajo !== ch || der !== ch)) return Paleta.sombra(c);
    return c;
  }

  // Pinta la cuadrícula con sombreado y un contorno del tono oscuro de cada color (no negro puro):
  // un paso más oscuro arriba, donde pega la luz, y dos pasos abajo y a los lados.
  function pintarPulido(m, paleta) {
    const h = m.length, w = m[0].length;
    const lienzo = document.createElement("canvas");
    lienzo.width = w + 2; lienzo.height = h + 2;
    const g = lienzo.getContext("2d");
    const letra = (x, y) => (m[y] || [])[x] ?? null;
    const color = ch => Paleta.cerca(paleta[ch] || "#ff0044");   // letra sin color: rojo chillón para notarlo
    const punto = (x, y, c) => { g.fillStyle = Paleta.cerca(c); g.fillRect(x + 1, y + 1, 1, 1); };
    for (let y = -1; y <= h; y++) {
      for (let x = -1; x <= w; x++) {
        const ch = letra(x, y);
        if (ch) {
          punto(x, y, tono(color(ch), ch, {arriba: letra(x, y - 1), abajo: letra(x, y + 1), der: letra(x + 1, y)}));
          continue;
        }
        const vecino = letra(x, y + 1) || letra(x - 1, y) || letra(x + 1, y) || letra(x, y - 1);
        if (!vecino || Paleta.esOscuro(color(vecino))) continue;
        const sombra = Paleta.sombra(color(vecino));
        punto(x, y, letra(x, y + 1) ? sombra : Paleta.sombra(sombra));
      }
    }
    return lienzo;
  }

  function componer(p, capasCuadro, respira = false) {
    const capas = [[0, 0, p.base], ...capasCuadro];
    const {x0, y0, w, h} = medir(capas);
    const m = cuadricula(capas, x0, y0, w, h);
    const ancla = p.ancla ?? Math.floor(p.base[0].length / 2);
    return {lienzo: pintarPulido(respira ? respirar(m) : m, p.paleta), w: w + 2, h: h + 2,
      ax: ancla - x0 + 1, ay: p.base.length - y0 + 1};
  }

  // quieto y dormido siempre tienen 2 cuadros (normal y respirando); parpadeo sale del 2.º cuadro de quieto.
  function armar(p) {
    const c = p.cuadros || {};
    const quieto = c.quieto || [[]], dormido = (c.dormido || quieto)[0];
    const hacer = lista => lista.map(capas => componer(p, capas));
    return {
      quieto: [componer(p, quieto[0]), componer(p, quieto[0], true)],
      parpadeo: hacer([quieto[1] || quieto[0]]),
      caminando: hacer(c.caminando || quieto),
      trabajando: hacer(c.trabajando || quieto),
      dormido: [componer(p, dormido), componer(p, dormido, true)],
    };
  }

  // Dos pasos de caminar: mueve piernas y zapatos hacia afuera y hacia adentro.
  function pasos({y, izq, der, piel, grosor = 1, alto = 2, zapatos = ["bb"]}) {
    const zw = zapatos[0].length, x0 = izq - zw - 1, ancho = der + grosor + zw + 2 - x0;
    const filas = alto + zapatos.length;
    return [[izq - 1, der + 1], [izq + 1, der - 1]].map(([a, b]) => {
      const m = Array.from({length: filas}, () => Array(ancho).fill(" "));
      for (const [x, lado] of [[a, -1], [b, 1]]) {
        for (let j = 0; j < alto; j++) for (let k = 0; k < grosor; k++) m[j][x + k - x0] = piel;
        const zx = lado < 0 ? x - (zw - grosor) : x;
        zapatos.forEach((z, j) => [...z].forEach((ch, i) => { m[alto + j][zx + i - x0] = ch; }));
      }
      return [[x0, y, m.map(f => f.join(""))]];
    });
  }

  // Dibujo simétrico: se escribe solo la mitad izquierda y se refleja (así cada personaje sale parejo y con el
  // mismo ancho); `encima` son capas [x, y, filas] con lo que no es simétrico (peinados de lado, objetos).
  function espejo(mitad, encima = []) {
    const m = mitad.map(f => [...f, ...[...f].reverse()]);
    for (const [x, y, filas] of encima) filas.forEach((fila, j) => [...fila].forEach((ch, i) => {
      if (ch !== ".") (m[y + j] ||= [])[x + i] = ch === " " ? "." : ch;
    }));
    const ancho = Math.max(...m.map(f => f.length));
    return m.map(f => Array.from({length: ancho}, (_, i) => f[i] || ".").join(""));
  }

  // Caminar en 4 cuadros sacados de la base: pierna izquierda arriba con el brazo derecho, centro,
  // pierna derecha arriba con el brazo izquierdo, centro. Levantar = subir el bloque un pixel.
  // cadera: primera fila de las piernas; brazos: [[x0, x1, y0, y1] izquierdo, [...] derecho] (solo columnas de brazo).
  function andar(base, {cadera, ancla = Math.floor(base[0].length / 2), brazos = []}) {
    const w = base[0].length, h = base.length;
    const letra = (x, y) => (y < h && base[y][x] !== "." ? base[y][x] : " ");
    const subir = (x0, x1, y0, y1) => [x0, y0, Array.from({length: y1 - y0 + 1}, (_, j) =>
      Array.from({length: x1 - x0 + 1}, (_, i) => (j < y1 - y0 ? letra(x0 + i, y0 + j + 1) : " ")).join(""))];
    const brazo = b => (b ? [subir(...b)] : []);
    return [
      [subir(0, ancla - 1, cadera, h - 1), ...brazo(brazos[1])], [],
      [subir(ancla, w - 1, cadera, h - 1), ...brazo(brazos[0])], [],
    ];
  }

  // Ojos cerrados (parpadeo y dormido): dos ojos de 2 px separados por `entre` columnas; la rayita va abajo
  // del centro, así se lee como ojo cerrado y no como ceja.
  function cerrados(x, y, piel, {entre = 4, filas = 3, linea = "k"} = {}) {
    const par = a => a + ".".repeat(entre) + a;
    return [x, y, Array.from({length: filas}, (_, j) => par(j === Math.floor(filas / 2) ? linea + linea : piel + piel))];
  }

  // Bichito redondo de marcador de posición: cuerpo común + sombrero (adornos) + objeto de trabajo.
  const BICHO = [
    "................", "................", "................", "................",
    "......OOOO......", "....OOBBBBOO....", "...OLLBBBBBBO...", "..OLLBBBBBBBBO..",
    "..OLBBBBBBBBBO..", ".OBBWEBBBBWEBBO.", ".OBBEEBBBBEEBBO.", ".OBCCBBOOBBCCBO.",
    ".OBBBBBBBBBBBBO.", "..OSBBBBBBBBSO..", "...OOSSSSSSOO...", "....FF....FF....",
  ];
  const OJOS = [4, 9, ["BB....BB"]];
  const PIES = [[0, 15, ["   FF     FF    "]], [0, 15, ["     FF  FF     "]]];

  function mezclar(hex, otro, f) {
    const a = parseInt(hex.slice(1), 16), b = parseInt(otro.slice(1), 16);
    const c = [16, 8, 0].map(s => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f));
    return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
  }

  function bichito({color, adornos = [], objeto, paleta = {}}) {
    const oscuro = mezclar(color, "#1d1a24", .65);
    return {
      base: BICHO,
      paleta: {O: oscuro, F: oscuro, B: color, L: mezclar(color, "#ffffff", .45), S: mezclar(color, "#000000", .22),
        E: "#1d1a24", W: "#ffffff", C: "#ff8fa3", ...paleta},
      cuadros: {
        quieto: [adornos, [OJOS, ...adornos]],
        caminando: PIES.map(pie => [pie, ...adornos]),
        trabajando: objeto.map(capa => [...adornos, capa]),
        dormido: [[OJOS, ...adornos]],
      },
    };
  }

  const COLORES = ["#ff9f80", "#7fd1ae", "#9db4ff", "#f7c873", "#d59cf2", "#8fd7e8", "#f29fc0", "#b8d97a"];
  function porDefecto(id) {
    const h = Sectores.hash(id);
    return bichito({
      color: COLORES[h % COLORES.length], paleta: {p: "#fbf6ea", l: "#9a9a9a"},
      objeto: [[11, 9, ["pppp", "pllp", "pppp"]], [11, 8, ["pppp", "plpp", "pppp"]]],
    });
  }

  function agregar(id, def) { registro[id] = def; delete cache[id]; }
  const existe = id => Object.hasOwn(registro, id);   // el celular usa uno de respaldo si un personaje no llegó

  // Cuadros ya dibujados para un agente; si su personaje no existe, se le inventa un bichito.
  function cuadros(agente) {
    const clave = registro[agente.personaje] ? agente.personaje : "auto:" + agente.id;
    cache[clave] ||= armar(registro[agente.personaje] || porDefecto(agente.id));
    return cache[clave];
  }

  return {agregar, existe, cuadros, pasos, espejo, andar, cerrados};
})();
