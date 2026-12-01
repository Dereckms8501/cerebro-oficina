// Escena de la ficha: el cuarto del personaje, nítido, recortado alrededor de su puesto y a escala entera, con el
// personaje de cuerpo entero parado en el piso (quieto, parpadeando o trabajando), una viñeta suave y un marco de
// pixel art con el color de su sector. La usan Ficha (tarjeta con todos los datos) y Cerca (vista ampliada).
window.FichaFondo = (() => {
  const {ANCHO, ALTO} = Sectores, C = Paleta.cerca;
  const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORES = {dojo: "#a22633", biblioteca: "#3e8948", consejo: "#68386c", mercado: "#124e89", taller: "#b55088",
    arcade: "#0099db", cafe: "#b86f50", dormitorio: "#feae34"};
  const PIES = .74;        // a qué altura del cuadro quedan los pies (así el personaje ocupa la mitad del alto)
  const FORMA = .78;       // alto del cuadro respecto a su ancho
  // Adornos del marco (una letra = una unidad): k contorno, l luz, c color del sector, s sombra.
  const ESQUINA = ["kkkkk", "kllck", "klcsk", "kcssk", "kkkkk"], GEMA = [".k.", "klk", ".k."];
  const cuartos = new Map(), montajes = new Map();

  const lienzoNuevo = (w, h) => Object.assign(document.createElement("canvas"), {width: w, height: h});
  const entre = (v, a, b) => Math.min(b, Math.max(a, v));

  // El cuarto de un agente (su sector, o uno sencillo y decorado si no tiene) con el fondo ya dibujado una vez.
  function cuarto(a) {
    const id = a.sector || "nuevos";
    if (!cuartos.has(id)) {
      const s = Sectores.lista.find(x => x.id === id) || Sectores.simple(id, Sectores.nombre(a.sector));
      const fondo = lienzoNuevo(ANCHO, ALTO);
      s.fondo(fondo.getContext("2d"));
      const sala = lienzoNuevo(ANCHO, ALTO);
      cuartos.set(id, {s, fondo, sala, g: sala.getContext("2d")});
    }
    return cuartos.get(id);
  }

  // Los pies del personaje: su puesto, o un puesto libre, o el centro del piso del cuarto.
  function pies(s, a) {
    if (s.puestos[a.id]) return s.puestos[a.id];
    if (s.libres?.[0]) return s.libres[0];
    const [x0, y0, x1, y1] = s.zona || [16, 100, ANCHO - 16, ALTO - 10];
    return [(x0 + x1) >> 1, Math.round(y0 + (y1 - y0) * .6)];
  }

  function cuadroDe(a, t, trabaja) {
    const c = Cuerpo.cuadros(a);
    if (QUIETO) return c.quieto[0];
    if (trabaja) return c.trabajando[Math.floor(t * 3) % c.trabajando.length];
    return t % 3.7 < .15 ? c.parpadeo[0] : c.quieto[Math.floor(t * 2) % 2];
  }

  // Cuarto completo a su tamaño real (cielo, fondo, lo que se mueve, el personaje y, de noche, el velo y las luces).
  function pintarCuarto(m, t) {
    const {s, fondo, g} = m.cuarto, a = m.a, noche = Cielo.noche(Cielo.hora());
    const trabaja = Panel.situacion(Dom.datosDe(a.id)).clave === "trabajando", [x, y] = m.pies;
    const c = cuadroDe(a, t, trabaja);
    g.clearRect(0, 0, ANCHO, ALTO);
    Cielo.pintar(g, s, t, noche);
    g.drawImage(fondo, 0, 0);
    s.animar?.(g, t, QUIETO, new Set(trabaja ? [a.id] : []), noche);
    g.fillStyle = C("rgba(24,20,37,.35)");   // sombra transparente: se deja así a propósito
    g.fillRect(x - 5, y - 1, 10, 2);
    g.drawImage(c.lienzo, x - c.ax, y - c.ay);
    Cielo.anochecer(g, [{ox: 0, oy: 0, luces: s.luces}], [0, ANCHO, 0, ALTO], noche, t);
  }

  function pegar(g, filas, paleta, x, y, u) {
    filas.forEach((fila, j) => [...fila].forEach((ch, i) => {
      if (ch === ".") return;
      g.fillStyle = C(paleta[ch]);
      g.fillRect(x + i * u, y + j * u, u, u);
    }));
  }

  // Viñeta suave y marco (tres capas de color y adornos en las esquinas), todo en una capa que se arma al medir.
  function capaMarco(W, H, S, sector) {
    const c = lienzoNuevo(W, H), g = c.getContext("2d"), u = Math.max(2, Math.round(S * .7));
    const color = C(COLORES[sector] || "#5a6988"), tono = {k: "#181425", l: Paleta.luz(color), c: color, s: Paleta.sombra(color)};
    const v = g.createRadialGradient(W / 2, H * .5, H * .3, W / 2, H * .5, Math.max(W, H) * .72);
    v.addColorStop(0, C("rgba(24,20,37,0)"));     // viñeta transparente: se deja así a propósito
    v.addColorStop(1, C("rgba(24,20,37,.6)"));
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
    [tono.k, color, tono.s].forEach((col, i) => {
      g.strokeStyle = C(col);
      g.lineWidth = u;
      g.strokeRect(u * i + u / 2, u * i + u / 2, W - u * (2 * i + 1), H - u * (2 * i + 1));
    });
    for (const [x, y] of [[0, 0], [W - 5 * u, 0], [0, H - 5 * u], [W - 5 * u, H - 5 * u]]) pegar(g, ESQUINA, tono, x, y, u);
    for (const y of [0, H - 3 * u]) pegar(g, GEMA, tono, Math.round((W - 3 * u) / 2), y, u);
    return c;
  }

  // Ancho útil del lugar donde va el lienzo (la tarjeta cambia con la ventana).
  function disponible(lienzo) {
    const p = lienzo.parentElement, e = getComputedStyle(p);
    return p.clientWidth - parseFloat(e.paddingLeft) - parseFloat(e.paddingRight);
  }

  // Escala entera según el ancho (y sin pasarse de la mitad del alto de la ventana); recorte centrado en el puesto.
  function medir(lienzo, m, w) {
    const S = entre(Math.floor(w / 80), 3, 6);
    const cw = Math.max(40, Math.min(Math.floor(w / S), Math.floor(innerHeight * .5 / (FORMA * S)), ANCHO - 12));
    const ch = Math.min(ALTO, Math.round(cw * FORMA)), [px, py] = m.pies;
    Object.assign(m, {ancho: w, cw, ch, sx: Math.round(entre(px - cw / 2, 0, ANCHO - cw)), sy: Math.round(entre(py - ch * PIES, 0, ALTO - ch))});
    lienzo.width = cw * S;
    lienzo.height = ch * S;
    m.capa = capaMarco(lienzo.width, lienzo.height, S, m.a.sector);
  }

  function fotograma(lienzo, m, t) {
    const w = disponible(lienzo);
    if (w !== m.ancho) medir(lienzo, m, w);
    pintarCuarto(m, t);
    const g = lienzo.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.drawImage(m.cuarto.sala, m.sx, m.sy, m.cw, m.ch, 0, 0, lienzo.width, lienzo.height);
    g.drawImage(m.capa, 0, 0);
  }

  // Empieza a dibujar la escena del agente `a` en el lienzo mientras activo() sea verdadero.
  function montar(lienzo, a, activo) {
    cancelAnimationFrame(montajes.get(lienzo)?.raf);
    const cu = cuarto(a), m = {a, cuarto: cu, pies: pies(cu.s, a), ancho: 0, raf: 0};
    montajes.set(lienzo, m);
    const paso = ms => {
      if (!activo()) return;
      fotograma(lienzo, m, ms / 1000);
      if (!QUIETO) m.raf = requestAnimationFrame(paso);
    };
    m.activo = activo;
    m.paso = paso;
    paso(performance.now());
  }

  // Con movimiento reducido no hay animación: al cambiar el tamaño de la ventana se vuelve a dibujar una vez.
  addEventListener("resize", () => { if (QUIETO) montajes.forEach(m => m.activo() && m.paso(0)); });

  // Tocar afuera de la tarjeta (en el fondo oscuro) cierra el diálogo.
  function cerrarAfuera(dialogo) {
    dialogo.addEventListener("click", ev => {
      const r = dialogo.getBoundingClientRect();   // el target es el diálogo también con el fondo; se mira dónde cayó
      if (ev.target === dialogo && (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)) dialogo.close();
    });
  }

  return {montar, cerrarAfuera};
})();
