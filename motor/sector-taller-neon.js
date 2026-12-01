// Lo que brilla y se mueve en el Taller Neón: letreros de neón, tubos fluorescentes, monitores, racks
// y el centro de operaciones de seguridad. Tiene que cargarse después de sector-taller-muebles.js
// y antes de sector-taller.js.
window.TallerNeon = (() => {
  const {r, resplandor, hash} = Sectores;
  const {linea, marco} = TallerMuebles;
  // Letras de 3x5 (solo las que usan los letreros), fila por fila.
  const LETRAS = {A: "010101111101101", B: "110101110101110", C: "011100100100011", E: "111100110100111",
    F: "111100110100100", I: "111010010010111", L: "100100100100111", O: "010101101101010", R: "110101110101101",
    T: "111010010010010", W: "101101101111101"};
  // Signos inventados que parecen japonés pero no dicen nada.
  const GLIFOS = ["1111000010001000100010000", "0010011111001000101010001", "1111110001111111000111111", "1001011111100101001010110"];
  const TUBOS = [18, 98, 178];

  function matriz(g, bits, ancho, x, y, c) {
    [...bits].forEach((b, i) => { if (b === "1") r(g, x + i % ancho, y + Math.floor(i / ancho), 1, 1, c); });
  }

  function texto(g, s, x, y, c) {
    for (const ch of s) {
      matriz(g, LETRAS[ch === "É" ? "E" : ch] || "", 3, x, y, c);
      if (ch === "É") r(g, x + 1, y - 2, 1, 1, c);
      x += 4;
    }
  }

  // Neón: brillo con sombra difusa; de vez en cuando parpadea como un tubo viejo.
  function neon(g, t, quieto, i, c, dibujo) {
    const falla = !quieto && (Math.floor(t * 30) + i * 97) % 260 < 3;
    g.save();
    g.shadowColor = Paleta.cerca(c);
    g.shadowBlur = falla ? 0 : 6;
    dibujo(falla ? Paleta.sombra(c) : c);
    g.restore();
  }

  function letreros(g, t, quieto) {
    neon(g, t, quieto, 0, "#f6757a", c => { marco(g, 136, 35, 33, 9, c); texto(g, "ABIERTO", 139, 37, c); });
    neon(g, t, quieto, 1, "#2ce8f5", c => texto(g, "CAFÉ", 52, 10, c));
    neon(g, t, quieto, 2, "#63c74d", c => texto(g, "FIREWALL", 218, 4, c));
    neon(g, t, quieto, 3, "#2ce8f5", c => { marco(g, 178, 8, 9, 31, c); GLIFOS.forEach((m, k) => matriz(g, m, 5, 180, 10 + k * 7, c)); });
  }

  function tubos(g, t, quieto) {   // tubos fluorescentes del techo; el del medio a veces titila
    TUBOS.forEach((x, i) => {
      const apagado = !quieto && i === 1 && Math.floor(t * 20) % 97 < 2;
      r(g, x - 1, 0, 34, 1, "#5a6988");
      r(g, x, 1, 32, 2, apagado ? "#8b9bb4" : "#ffffff");
      if (!apagado) resplandor(g, x + 16, 3, 22, "#c0cbdc", .12);
    });
  }

  function monitoresMejora(g, t, ocupado) {   // código que corre; más rápido si mejora está trabajando
    const vel = ocupado ? 6 : 2;
    [[131, "#63c74d"], [146, "#2ce8f5"], [161, "#f6757a"]].forEach(([x, c], i) => {
      for (let k = 0; k < 4; k++) {
        const fila = (k * 2 + Math.floor(t * vel) + i) % 9, largo = 3 + hash(i * 31 + k + Math.floor(t * vel / 9)) % 8;
        r(g, x + 1 + (k % 2) * 2, 45 + fila, largo, 1, c);
      }
    });
  }

  function lucesRack(g, t) {
    for (const [n, x] of [[0, 188], [1, 200]]) {
      for (let y = 12, u = 0; y < 70; y += 5, u++) {
        const v = hash(n * 50 + u * 7 + Math.floor(t * 3 + u * .37));
        r(g, x + 2, y + 1, 1, 1, v % 3 ? "#63c74d" : "#262b44");
        r(g, x + 3, y + 2, 1, 1, v % 7 === 0 ? "#feae34" : "#2ce8f5");
      }
    }
  }

  function redEnPantalla(g, t, x, y) {   // mapa de red: nodos, enlaces, un paquete viajando y un nodo en alerta
    const nodos = [[3, 3], [9, 2], [6, 6], [11, 9], [2, 10], [8, 10]], enlaces = [[0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [0, 1]];
    for (const [a, b] of enlaces) linea(g, x + nodos[a][0], y + nodos[a][1], x + nodos[b][0], y + nodos[b][1], "#124e89");
    nodos.forEach(([nx, ny], i) => r(g, x + nx, y + ny, 1, 1, i === 3 && Math.floor(t * 2) % 2 ? "#e43b44" : "#2ce8f5"));
    const [a, b] = enlaces[Math.floor(t * .8) % enlaces.length], p = (t * .8) % 1;
    r(g, Math.round(x + nodos[a][0] + (nodos[b][0] - nodos[a][0]) * p), Math.round(y + nodos[a][1] + (nodos[b][1] - nodos[a][1]) * p), 1, 1, "#fee761");
  }

  function lluviaVerde(g, t, x, y) {   // líneas de código verdes que caen
    for (let col = 0; col < 6; col++) {
      const cab = Math.floor(t * 7 + hash(col) % 12) % 16;
      ["#63c74d", "#3e8948", "#265c42"].forEach((c, k) => {
        const fy = cab - k * 2;
        if (fy >= 0 && fy < 12) r(g, x + 1 + col * 2, y + fy, 1, 2, c);
      });
    }
  }

  function escudo(g, t, x, y) {   // escudo con candado que late
    const c = Math.sin(t * 2.5) > 0 ? "#63c74d" : "#3e8948";
    [7, 9, 9, 9, 7, 5, 3, 1].forEach((w, k) => r(g, x + 6 - Math.floor(w / 2), y + 2 + k, w, 1, c));
    r(g, x + 5, y + 4, 3, 1, "#181425"); r(g, x + 5, y + 5, 1, 1, "#181425"); r(g, x + 7, y + 5, 1, 1, "#181425");
    r(g, x + 4, y + 6, 5, 3, "#feae34");
  }

  function alertas(g, t, x, y) {   // barras de alertas y un triángulo que parpadea
    ["#e43b44", "#feae34", "#63c74d", "#63c74d"].forEach((c, k) => r(g, x + 1, y + 2 + k * 2, 2 + (hash(k + Math.floor(t * 2)) % 8), 1, c));
    if (Math.floor(t * 3) % 2) {
      for (let k = 0; k < 3; k++) r(g, x + 10 - k, y + 9 + k, 1 + 2 * k, 1, "#feae34");
      r(g, x + 10, y + 9, 1, 2, "#181425");
    }
  }

  function seguridad(g, t, quieto, noche) {   // las cuatro pantallas del centro de seguridad y la baliza que gira
    redEnPantalla(g, t, 218, 13);
    lluviaVerde(g, t, 234, 13);
    escudo(g, t, 218, 28);
    alertas(g, t, 234, 28);
    resplandor(g, 232, 26, 20, "#63c74d", .1 + .1 * noche);
    const a = quieto ? 0 : t * 3, prendida = quieto || Math.cos(a) > 0;
    r(g, 244, 55, 3, 2, prendida ? "#ff0044" : "#a22633");
    resplandor(g, Math.round(245 + Math.cos(a) * 9), Math.round(55 + Math.sin(a) * 3), 9, "#e43b44", .2 + .2 * noche);
  }

  return {letreros, tubos, monitoresMejora, lucesRack, seguridad};
})();
