// Dibujo de los bichitos: el cuadro según lo que hacen, su sombra, los efectos (!, ?, zzz, estrellitas) y los
// globitos con lo que están haciendo. Todo se ubica según el alto real del cuadro (los personajes miden unos 32 px).
window.Bichos = (() => {
  const {QUIETO} = Mundo;
  const GLIFOS = {"!": ["x", "x", "x", ".", "x"], "?": ["xxx", "..x", ".x.", "...", ".x."], z: ["xxx", "..x", ".x.", "xxx"]};
  const TINTA = Paleta.cerca("#181425"), C = Paleta.cerca, {r} = Sectores;

  // Cada uno parpadea con su propio reloj (cada 2 a 6 s, a veces doble) para que no lo hagan todos juntos.
  function parpadea(b, t) {
    if (QUIETO) return false;
    b.parpadeo ??= t + 1 + Math.random() * 4;
    if (t < b.parpadeo) return false;
    if (t < b.parpadeo + .15) return true;
    b.parpadeo = t + (Math.random() < .2 ? .3 : 2 + Math.random() * 4);
    return false;
  }

  // Haciendo una actividad del cuarto usa sus cuadros de trabajando.
  function cuadroDe(b, m, camina, t) {
    const c = b.cuadros;
    if (camina) return c.caminando[Math.floor(t * 6) % c.caminando.length];
    if (m === "trabajando" || b.hace) return c.trabajando[Math.floor(t * 3 + b.fase) % c.trabajando.length];
    if (m !== "duerme" && parpadea(b, t)) return c.parpadeo[0];
    const respira = QUIETO ? 0 : Math.floor(t * 2 + b.fase * 2) % 2;
    return (m === "duerme" ? c.dormido : c.quieto)[respira];
  }

  // Primera fila con pixeles: algunos cuadros traen filas vacías arriba y el globito quedaría flotando. Los pixeles
  // se guardan para no volver a leer el mismo lienzo (leerlo dos veces es lento y el navegador lo advierte).
  function tope(c) {
    if (c.tope === undefined) {
      const d = c.pixeles = c.lienzo.getContext("2d").getImageData(0, 0, c.w, c.h).data;
      let i = 3;
      while (i < d.length && !d[i]) i += 4;
      c.tope = i < d.length ? Math.floor((i >> 2) / c.w) : 0;
    }
    return c.tope;
  }

  function glifo(g, letra, x, y, color) {
    const filas = GLIFOS[letra];
    for (const [ox, oy, c] of [[-1, 0, TINTA], [1, 0, TINTA], [0, -1, TINTA], [0, 1, TINTA], [0, 0, color]]) {
      g.fillStyle = C(c);
      filas.forEach((f, j) => [...f].forEach((ch, i) => { if (ch === "x") g.fillRect(x + i + ox, y + j + oy, 1, 1); }));
    }
  }

  function efectos(g, m, x, arriba, t) {
    if (m === "error") {
      glifo(g, "!", x, arriba - 8 + Math.round(Math.sin(t * 6)), "#e43b44");
      for (let i = 0; i < 3; i++) {   // humito
        const f = (t * .7 + i / 3) % 1;
        g.globalAlpha = .7 * (1 - f);
        g.fillStyle = C("#8b9bb4");
        g.fillRect(Math.round(x - 4 + i * 4 + Math.sin(t * 2 + i) * 2), Math.round(arriba - 2 - f * 10), 2 + (i % 2), 2);
      }
      g.globalAlpha = 1;
    } else if (m === "trabado") glifo(g, "?", x - 1, arriba - 8 + Math.round(Math.sin(t * 3)), "#fee761");
    else if (m === "duerme") for (let i = 0; i < 2; i++) glifo(g, "z", x + 4 + i * 4, Math.round(arriba - 4 - i * 5 - ((t * 2) % 3)), "#c0cbdc");
    else if (m === "celebra") {
      for (let i = 0; i < 5; i++) {   // estrellitas
        const a = t * 2 + i * 1.26, sx = Math.round(x + Math.cos(a) * 13), sy = Math.round(arriba + 8 + Math.sin(a) * 9);
        g.fillStyle = C("#fee761");
        g.fillRect(sx - 1, sy, 3, 1);
        g.fillRect(sx, sy - 1, 1, 3);
      }
    }
  }

  // Color principal del personaje (la ropa a la altura del pecho, sin contar contornos ni sombras) para su cobija.
  function ropa(b) {
    const c = b.cuadros.quieto[0];
    if (!c.ropa) {
      const y = Math.round(tope(c) + (c.h - tope(c)) * .62), d = c.pixeles, cuenta = {};
      for (let i = (y * c.w + c.ax - 3) * 4, fin = i + 28; i < fin; i += 4) {
        const hex = C("#" + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, "0")).join(""));
        if (d[i + 3] && !Paleta.esOscuro(hex)) cuenta[hex] = (cuenta[hex] || 0) + 1;
      }
      c.ropa = Object.keys(cuenta).sort((p, q) => cuenta[q] - cuenta[p])[0] || C("#3a4466");
    }
    return c.ropa;
  }

  // Dormido en su litera: solo la cabeza (la parte de arriba del cuadro "dormido", girada 90°) sobre la almohada y,
  // encima del cuerpo, una cobija de su color hacia la derecha. b.acostado es el centro de la almohada.
  function acostado(g, b, c, t) {
    const [x, y] = b.acostado.map(Math.round), color = ropa(b);
    g.save();
    g.translate(x, y);
    g.rotate(-Math.PI / 2);
    g.drawImage(c.lienzo, 0, tope(c), c.w, 12, -(c.w >> 1), -6, c.w, 12);
    g.restore();
    r(g, x + 6, y - 4, 24, 8, color);
    r(g, x + 6, y - 4, 24, 1, Paleta.luz(color));
    r(g, x + 6, y + 3, 24, 1, Paleta.sombra(color));
    r(g, x + 6, y - 3, 3, 6, Paleta.luz(color));   // borde doblado de la cobija junto a la cara
    b.caja = [x - 6, y - 6, x + 30, y + 5];
    g.globalAlpha = .6;   // zzz suaves
    efectos(g, "duerme", x - 4, y - 4, t);
    g.globalAlpha = 1;
  }

  // Dibuja al bichito (g en coordenadas del mundo), guarda su caja para tocarlo y anota su globito si trabaja
  // o si espera el permiso del usuario.
  function dibujar(g, {b, m, camina}, t, globos) {
    const c = cuadroDe(b, m, camina, t);
    if (m === "duerme" && b.acostado && !camina) return acostado(g, b, c, t);
    const salto = m === "celebra" && !QUIETO ? -Math.abs(Math.round(Math.sin(t * 7) * 4)) : 0;
    const x = Math.round(b.x), y = Math.round(b.y), sombra = Math.max(8, Math.round(c.w * .5));
    g.fillStyle = C("rgba(24,20,37,.35)");   // sombra transparente: se deja así a propósito
    g.fillRect(x - (sombra >> 1), y - 1, sombra, 2);
    g.save();
    g.translate(x, y + salto);
    if (b.dir < 0) g.scale(-1, 1);
    g.drawImage(c.lienzo, -c.ax, -c.ay);
    g.restore();
    const izq = b.dir < 0 ? x - (c.w - c.ax) : x - c.ax, arriba = y - c.ay + tope(c) + salto;
    b.caja = [izq, arriba, izq + c.w, y + 1];
    if (!(camina && m === "duerme")) efectos(g, m, x, arriba, t);
    if (m === "trabajando") globos.push({texto: b.datos.orden || "Trabajando…", x, y: arriba});
    if (m === "espera" && !camina) globos.push({texto: "Esperando tu permiso", x, y: arriba});
  }

  // Globitos en la pantalla (letra nítida), sin taparse entre ellos.
  function globitos(g, lista, aPantalla, z, ancho) {
    const f = z >= 3 ? 13 : 11, h = f + 10, puestos = [];
    g.font = `600 ${f}px system-ui, "Segoe UI", sans-serif`;
    g.textBaseline = "middle";
    for (const gl of lista.map(p => ({...p, xy: aPantalla(p.x, p.y)})).sort((a, b) => b.xy[1] - a.xy[1])) {
      const [gx, gy] = gl.xy, texto = gl.texto.length > 30 ? gl.texto.slice(0, 29).trimEnd() + "…" : gl.texto;
      const w = Math.ceil(g.measureText(texto).width) + 12;
      const x = Math.max(4, Math.min(ancho - w - 4, Math.round(gx - w / 2)));
      let y = gy - h - 10;
      while (puestos.some(p => x < p.x + p.w + 2 && x + w + 2 > p.x && y < p.y + p.h + 2 && y + h + 2 > p.y)) y -= 4;
      y = Math.max(4, y);
      puestos.push({x, y, w, h, texto, cola: Math.round(gx), pie: gy});
    }
    g.fillStyle = TINTA;   // primero las colitas, para que ningún globito quede tachado
    for (const p of puestos) g.fillRect(p.cola - 1, p.y + p.h, 2, Math.max(0, p.pie - p.y - p.h - 2));
    for (const p of puestos) {
      g.fillStyle = TINTA;
      g.fillRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4);
      g.fillStyle = C("#ead4aa");
      g.fillRect(p.x, p.y, p.w, p.h);
      g.fillStyle = TINTA;
      g.fillText(p.texto, p.x + 6, p.y + p.h / 2 + 1);
    }
  }

  return {dibujar, globitos};
})();
