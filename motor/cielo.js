// Día y noche con la hora de Costa Rica (nunca la de la compu): el cielo detrás de las ventanas y afuera del edificio,
// el velo azulado de la noche y las lámparas de cada sector. Para probar: ?hora=21 en la dirección fija la hora.
window.Cielo = (() => {
  const {ANCHO, ALTO, PARED, r, circulo, resplandor, azar, hash} = Sectores;
  const RELOJ = new Intl.DateTimeFormat("en-US", {timeZone: "America/Costa_Rica", hour: "numeric", minute: "numeric", hourCycle: "h23"});
  const FIJA = parseFloat(new URLSearchParams(location.search).get("hora"));
  // Franjas de arriba hacia abajo (pixel art: bandas planas, sin degradados suaves).
  const DIA = ["#0099db", "#0099db", "#0099db", "#2ce8f5", "#2ce8f5", "#c0cbdc"];
  const TARDE = ["#68386c", "#68386c", "#b55088", "#f6757a", "#f77622", "#feae34"];
  const NOCHE = ["#181425", "#181425", "#262b44", "#262b44", "#3a4466", "#3a4466"];
  const detalles = new Map();

  function hora() {
    if (Number.isFinite(FIJA)) return FIJA;
    const p = Object.fromEntries(RELOJ.formatToParts(new Date()).map(x => [x.type, x.value]));
    return (+p.hour % 24) + p.minute / 60;
  }

  const tramo = (h, a, b) => Math.min(1, Math.max(0, (h - a) / (b - a)));
  // 0 de día y 1 de noche: amanece de 5:00 a 6:30 y atardece de 17:15 a 18:30.
  const noche = h => (h < 12 ? 1 - tramo(h, 5, 6.5) : tramo(h, 17.25, 18.5));
  const dormir = h => h >= 22 || h < 6;

  // Estrellas y nubes de cada cuarto: al azar, pero siempre en el mismo lugar para ese cuarto.
  function de(s) {
    if (!detalles.has(s.id)) {
      const v = s.ventanas || [], rnd = azar(hash(s.id)), alto = Math.max(PARED, ...v.map(([, y, , h]) => y + h));
      detalles.set(s.id, {
        alto,
        estrellas: Array.from({length: 36}, () => [Math.floor(rnd() * ANCHO), Math.floor(rnd() * alto), rnd() * 6]),
        nubes: Array.from({length: 4}, () => [rnd() * ANCHO, 2 + Math.floor(rnd() * (alto - 10)), 1.5 + rnd() * 2]),
        luna: v.length ? [v[0][0] + Math.floor(v[0][2] * .65), v[0][1] + 6] : null,
      });
    }
    return detalles.get(s.id);
  }

  function bandas(g, colores, alto, alfa) {
    if (alfa <= 0) return;
    const h = Math.ceil(alto / colores.length);
    g.globalAlpha = alfa;
    colores.forEach((c, i) => r(g, 0, i * h, ANCHO, h, c));
    g.globalAlpha = 1;
  }

  function nubes(g, lista, t, alfa) {
    if (alfa <= 0) return;
    g.globalAlpha = alfa;
    for (const [x0, y, v] of lista) {
      const x = Math.round(((x0 + t * v) % (ANCHO + 24)) - 20);
      r(g, x + 4, y, 8, 2, "#ffffff");
      r(g, x, y + 2, 17, 3, "#ffffff");
      r(g, x + 2, y + 5, 13, 1, "#c0cbdc");
    }
    g.globalAlpha = 1;
  }

  function estrellas(g, d, t, alfa) {
    g.globalAlpha = alfa;
    for (const [x, y, f] of d.estrellas) r(g, x, y, 1, 1, Math.sin(t * 2 + f) > .55 ? "#ffffff" : "#8b9bb4");
    g.globalAlpha = 1;
  }

  function luna(g, [lx, ly], alfa) {
    g.globalAlpha = alfa;
    circulo(g, lx, ly, 4, "#ead4aa");
    r(g, lx - 2, ly - 1, 2, 2, "#e4a672");
    r(g, lx + 1, ly + 1, 1, 1, "#e4a672");
    g.globalAlpha = 1;
  }

  function capa(g, x, y, w, h, c, alfa) {
    if (alfa <= 0) return;
    g.globalAlpha = alfa;
    r(g, x, y, w, h, c);
    g.globalAlpha = 1;
  }

  // Pinta el cielo solo dentro de las ventanas del cuarto (g ya está en el origen del cuarto). El fondo va encima.
  function pintar(g, s, t, n) {
    if (!s.ventanas?.length) return;
    const d = de(s), oscuro = Math.max(0, 2 * n - 1);
    g.save();
    g.beginPath();
    for (const [x, y, w, h] of s.ventanas) g.rect(x, y, w, h);
    g.clip();
    bandas(g, DIA, d.alto, 1);
    nubes(g, d.nubes, t, 1 - n);
    bandas(g, TARDE, d.alto, 1 - Math.abs(2 * n - 1));
    bandas(g, NOCHE, d.alto, oscuro);
    if (oscuro > 0) { estrellas(g, d, t, oscuro); luna(g, d.luna, oscuro); }
    g.restore();
  }

  // Afuera del edificio: el cielo según la hora (con nubes o estrellas repetidas en mosaico) detrás de todo, el techo
  // sobre el último piso y, debajo del primer piso, el césped y la tierra. Lo que queda tapado por los cuartos no se ve.
  function exterior(g, [x0, x1, y0, y1], n, t, {ancho, alto}) {
    const w = x1 - x0, oscuro = Math.max(0, 2 * n - 1), d = de({id: "afuera"});
    capa(g, x0, y0, w, y1 - y0, "#0099db", 1);
    capa(g, x0, y0, w, y1 - y0, "#b55088", 1 - Math.abs(2 * n - 1));
    capa(g, x0, y0, w, y1 - y0, "#181425", oscuro);
    for (let ty = Math.floor(y0 / d.alto); ty * d.alto < Math.min(y1, alto); ty++) {
      for (let tx = Math.floor(x0 / ANCHO) - 1; tx * ANCHO < x1; tx++) {
        g.save();
        g.translate(tx * ANCHO + (ty & 1) * ANCHO / 2, ty * d.alto + ((tx * 37) & 31));   // corrido para que no haga filas
        if (ty % 3 === 0) nubes(g, d.nubes, t, 1 - n);
        if (oscuro > 0) estrellas(g, d, t, oscuro);
        g.restore();
      }
    }
    r(g, -2, -5, ancho + 4, 5, "#3a4466");
    r(g, -2, -5, ancho + 4, 1, "#5a6988");
    if (y1 <= alto) return;
    r(g, x0, alto, w, y1 - alto, "#3e2731");
    r(g, x0, alto, w, 4, "#265c42");
    r(g, x0, alto, w, 1, "#3e8948");
    for (let x = Math.floor(x0 / 12) * 12; x < x1; x += 12) r(g, x + (x % 7), alto + 9 + (x % 5) * 3, 2, 1, "#733e39");
  }

  // De noche: velo azulado sobre lo que se ve y, encima, las luces de cada cuarto encendidas.
  function anochecer(g, visibles, [x0, x1, y0, y1], n, t) {
    if (n <= 0) return;
    capa(g, x0, y0, x1 - x0, y1 - y0, "#262b44", .5 * n);
    for (const s of visibles) {
      for (const [x, y, rad, c] of s.luces || []) resplandor(g, s.ox + x, s.oy + y, rad, c, (.34 + .04 * Math.sin(t * 3 + x)) * n);
    }
  }

  return {hora, noche, dormir, pintar, exterior, anochecer, fija: Number.isFinite(FIJA)};
})();
