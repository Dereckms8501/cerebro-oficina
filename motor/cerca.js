// Vista ampliada: el personaje de pecho para arriba, enorme y nítido, sobre un fondo tramado del color de su zona
// y, detrás, el entorno de su sector difuminado y oscurecido. Respira y parpadea (menos si se pide poco movimiento).
window.Cerca = (() => {
  const {el} = Dom;
  const dialogo = document.getElementById("cerca"), lienzo = document.getElementById("cerca-lienzo");
  const g = lienzo.getContext("2d"), texto = document.getElementById("cerca-texto");
  const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ZONAS = {consejo: "#68386c", biblioteca: "#3e8948", dojo: "#a22633", mercado: "#124e89", taller: "#b55088"};
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const CELDA = 8, PECHO = .72;   // alto de las celdas del tramado; fracción del sprite que se ve (de pecho para arriba)
  let actual = null, capa = null, escala = 1, cuadro = 0, arriba = 0, filas = 8;

  // Primera fila con pixeles: el bichito automático trae filas vacías arriba y sin esto se recortaba la cara.
  function primeraFila(f) {
    const d = f.lienzo.getContext("2d").getImageData(0, 0, f.w, f.h).data;
    for (let i = 3; i < d.length; i += 4) if (d[i]) return Math.floor((i >> 2) / f.w);
    return 0;
  }

  const lienzoNuevo = (w, h) => Object.assign(document.createElement("canvas"), {width: w, height: h});
  const nube = (x, y) => (Math.sin(x * .9) + Math.sin(y * 1.3 + x * .4) + Math.sin((x + y) * .5) + 3) / 6;

  // Recorte ampliado del sector (160x120) alrededor del puesto del agente, difuminado y oscurecido.
  function entorno(a, W, H) {
    const sector = Sectores.lista.find(s => s.id === a.sector) || Sectores.simple(a.sector || "nuevos", Sectores.nombre(a.sector));
    const fondo = lienzoNuevo(Sectores.ANCHO, Sectores.ALTO);
    sector.fondo(fondo.getContext("2d"));
    const [px, py] = sector.puestos[a.id] || [80, 72];
    let sw = 72, sh = sw * H / W;
    if (sh > Sectores.ALTO) { sh = Sectores.ALTO; sw = sh * W / H; }
    const sx = Math.max(0, Math.min(Sectores.ANCHO - sw, px - sw / 2)), sy = Math.max(0, Math.min(Sectores.ALTO - sh, py - 14 - sh / 2));
    const c = lienzoNuevo(W, H), cg = c.getContext("2d");
    if ("filter" in cg) cg.filter = "blur(5px) brightness(.6)";
    cg.drawImage(fondo, sx, sy, sw, sh, -20, -20, W + 40, H + 40);
    return c;
  }

  // Tramado de celdas (como papel punteado): casi todo el color base, con manchas más claras y más oscuras.
  function textura(c, base) {
    const t = c.getContext("2d"), [osc, cla] = [Paleta.sombra(base), Paleta.luz(base)];
    for (let cy = 0; cy * CELDA < c.height; cy++) {
      for (let cx = 0; cx * CELDA < c.width; cx++) {
        const n = nube(cx * .3, cy * .3) + ((BAYER[cy % 4][cx % 4] + .5) / 16 - .5) * .55;
        if (n > .4 && n < .62) continue;
        t.globalAlpha = .3;
        t.fillStyle = n <= .4 ? osc : cla;
        t.fillRect(cx * CELDA, cy * CELDA, CELDA, CELDA);
      }
    }
    t.globalAlpha = 1;
  }

  function construirCapa(a, W, H) {
    const c = lienzoNuevo(W, H), t = c.getContext("2d"), base = Paleta.cerca(ZONAS[a.sector] || "#3a4466");
    t.fillStyle = base;
    t.fillRect(0, 0, W, H);
    t.globalAlpha = .6;
    t.drawImage(entorno(a, W, H), 0, 0);
    t.globalAlpha = .3;   // velo del color de la zona sobre el entorno
    t.fillRect(0, 0, W, H);
    t.globalAlpha = 1;
    textura(c, base);
    const v = t.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .45, Math.max(W, H) * .75);
    v.addColorStop(0, Paleta.cerca("rgba(24,20,37,0)"));     // viñeta transparente: se deja así a propósito
    v.addColorStop(1, Paleta.cerca("rgba(24,20,37,.65)"));
    t.fillStyle = v;
    t.fillRect(0, 0, W, H);
    return c;
  }

  function medir() {
    const W = lienzo.width = dialogo.clientWidth, H = lienzo.height = dialogo.clientHeight;
    const c = Cuerpo.cuadros(actual).quieto[0];
    arriba = Math.max(0, primeraFila(c) - 1);
    filas = Math.max(8, Math.round((c.h - arriba) * PECHO));
    escala = Math.max(3, Math.floor(Math.min(H * .75 / filas, W * 1.15 / c.w)));   // en celular puede pasarse un poco de los lados
    capa = construirCapa(actual, W, H);
  }

  function dibujar(ms) {
    if (!dialogo.open || !actual) return;
    const t = QUIETO ? 0 : ms / 1000, c = Cuerpo.cuadros(actual);
    const f = !QUIETO && t % 3.7 < .15 ? c.parpadeo[0] : c.quieto[QUIETO ? 0 : Math.floor(t / 1.1) % 2];
    const W = lienzo.width, H = lienzo.height;
    g.drawImage(capa, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(f.lienzo, 0, arriba, f.w, filas, Math.round((W - f.w * escala) / 2), H - filas * escala, f.w * escala, filas * escala);
    if (!QUIETO) cuadro = requestAnimationFrame(dibujar);
  }

  function abrir(id) {
    const a = Dom.agente(id);
    if (!a) return;
    actual = a;
    texto.replaceChildren(el("h2", a.nombre, "", {id: "cerca-nombre"}), Dom.chip(Panel.situacion(Dom.datosDe(id))));
    if (!dialogo.open) dialogo.showModal();
    medir();
    cancelAnimationFrame(cuadro);   // por si ya había un ciclo de dibujo corriendo
    cuadro = requestAnimationFrame(dibujar);
  }

  document.getElementById("cerca-cerrar").addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("close", () => { actual = null; });
  addEventListener("resize", () => { if (dialogo.open && actual) { medir(); if (QUIETO) requestAnimationFrame(dibujar); } });

  return {abrir};
})();
