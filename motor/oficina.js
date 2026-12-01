// Motor de la oficina: arma el mundo, mueve y dibuja a los bichitos en cada cuadro y muestra la tarjeta al tocarlos.
// Las piezas: mundo.js (el edificio: cuartos, muros, losas y escalera), camara.js (la vista), cielo.js (día y
// noche), andar.js (a dónde va cada uno) y bichos.js (cómo se dibujan).
window.Oficina = (() => {
  const {ANCHO, ALTO, PARED} = Sectores, {QUIETO} = Mundo;
  const lienzo = document.getElementById("lienzo"), ctx = lienzo.getContext("2d");
  const caja = document.getElementById("oficina"), tarjeta = document.getElementById("tarjeta");
  let sectores = [], bichos = [], firma = "", foco = null, antes = performance.now();

  // Agente sin puesto dibujado: primero los puestos libres del sector y, si se acaban, en filas.
  function sinPuesto(sector, cuenta) {
    const k = cuenta[sector.id] = (cuenta[sector.id] ?? -1) + 1, libres = sector.libres || [], f = k - libres.length;
    return libres[k] || [24 + (f % 9) * 24, PARED + 40 + Math.floor(f / 9) * 14];
  }

  // Puesto en coordenadas del mundo (cambia si el edificio se reacomoda al girar el celular o cambiar la ventana).
  function ubicar(b) {
    b.puesto = [b.sector.ox + b.local[0], b.sector.oy + b.local[1]];
  }

  // Si el edificio cambia de forma, todos aparecen de una vez en su lugar nuevo (en vez de caminar desde el viejo).
  Camara.alAcomodar(() => {
    for (const b of bichos) Object.assign(b, {nuevo: true, modo: null, ruta: []});
    bichos.forEach(ubicar);
  });

  // Los bichitos que ya existían se quedan donde están y caminan a su nuevo lugar (por ejemplo, finanzas al
  // cambiar de zona); los nuevos aparecen ya en su lugar.
  function reconstruir(agentes) {
    sectores = Mundo.armar(agentes);
    Camara.armar(sectores);
    const previos = new Map(bichos.map(b => [b.agente.id, b])), cuenta = {};
    bichos = agentes.map((a, orden) => {   // orden en agentes.json: la cama fija que le toca en el dormitorio
      const sector = sectores.find(s => s.id === (a.sector || "nuevos"));
      const local = sector.puestos[a.id] || sinPuesto(sector, cuenta);
      const b = previos.get(a.id) || {x: sector.ox + local[0], y: sector.oy + local[1], dir: 1, fase: Math.random(), ruta: [], nuevo: true};
      Object.assign(b, {agente: a, sector, local, orden, cuadros: Cuerpo.cuadros(a), modo: null});
      ubicar(b);
      return b;
    });
  }

  function vivir(b, hora, dt) {
    const m = Andar.modo(b, hora);
    if (m !== b.modo) Andar.cambiar(b, m, sectores);
    return {b, m, camina: Andar.paso(b, dt, sectores)};
  }

  function dibujar(ahora) {
    const dt = Math.min(.1, (ahora - antes) / 1000), t = QUIETO ? 0 : ahora / 1000;
    const hora = Cielo.hora(), noche = Cielo.noche(hora);
    antes = ahora;
    Camara.paso(dt);
    const rango = Camara.rango(), [x0, x1, y0, y1] = rango;
    const ve = (x, y, mx, my) => x + mx > x0 && x - mx < x1 && y + my > y0 && y - my < y1;
    const visibles = sectores.filter(s => ve(s.ox + ANCHO / 2, s.oy + ALTO / 2, ANCHO / 2, ALTO / 2));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    Camara.aplicar(ctx);
    Cielo.exterior(ctx, rango, noche, t, Mundo.casa());
    const ocupados = new Set(bichos.filter(b => b.modo === "trabajando").map(b => b.agente.id));
    for (const s of visibles) Mundo.pintar(ctx, s, t, ocupados, noche);
    Mundo.edificio(ctx);
    const globos = [];
    bichos.map(b => vivir(b, hora, dt)).sort((p, q) => p.b.y - q.b.y).forEach(p => {
      p.b.caja = null;   // solo se puede tocar lo que se ve
      if (ve(p.b.x, p.b.y - 16, 40, 40)) Bichos.dibujar(ctx, p, t, globos);
    });
    Cielo.anochecer(ctx, visibles, rango, noche, t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    Bichos.globitos(ctx, globos, Camara.aPantalla, Camara.zoom(), lienzo.width);
    if (foco) llenarTarjeta(foco);
    requestAnimationFrame(dibujar);
  }

  // ---------- tarjeta al pasar el mouse o tocar ----------
  function linea(texto, clase) {
    const p = document.createElement("p");
    p.textContent = texto;
    if (clase) p.className = clase;
    return p;
  }

  let ultimaTarjeta = "";
  function llenarTarjeta(b) {
    const a = b.agente, s = Panel.describir(b.datos);
    const textos = [a.nombre, a.que_hace, "Le toca: " + a.cuando, s.estado, s.orden, s.resumen];
    const clave = textos.join("|") + s.clave;
    if (clave === ultimaTarjeta) return;   // no tocar el DOM si nada cambió
    ultimaTarjeta = clave;
    const titulo = document.createElement("h2");
    titulo.textContent = textos[0];
    tarjeta.replaceChildren(titulo, linea(textos[1], "gris"), linea(textos[2], "gris"), linea(textos[3], "est " + s.clave),
      ...(textos[4] ? [linea(textos[4])] : []), ...(textos[5] ? [linea(textos[5], "resumen")] : []));
  }

  function bichoEn(ev) {
    const [x, y] = Camara.aMundo(ev);
    return [...bichos].sort((p, q) => q.y - p.y).find(b => b.caja && x >= b.caja[0] && x <= b.caja[2] && y >= b.caja[1] && y <= b.caja[3]);
  }

  function mostrar(b, ev) {
    lienzo.style.cursor = b ? "pointer" : "";
    if (!b) { tarjeta.hidden = true; ultimaTarjeta = ""; return; }
    llenarTarjeta(b);
    tarjeta.hidden = false;
    const r = caja.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    const tw = tarjeta.offsetWidth, th = tarjeta.offsetHeight;
    tarjeta.style.left = Math.max(4, x + 14 + tw > r.width ? x - tw - 14 : x + 14) + "px";
    tarjeta.style.top = Math.max(4, y + 14 + th > r.height ? y - th - 14 : y + 14) + "px";
  }

  lienzo.addEventListener("pointermove", ev => {
    if (ev.pointerType !== "mouse") return;
    foco = Camara.arrastrando() ? null : bichoEn(ev);
    mostrar(foco, ev);
  });
  lienzo.addEventListener("pointerleave", () => { foco = null; mostrar(null); });
  // Un toque (sin arrastrar) sobre un personaje abre su ficha.
  Camara.alTocar(ev => {
    const b = bichoEn(ev);
    foco = null;
    mostrar(null);
    if (b) Ficha.abrir(b.agente.id);
    return !!b;
  });

  function aplicar(datos) {
    const nueva = datos.agentes.map(a => [a.id, a.sector, a.personaje].join(":")).join("|");
    if (nueva !== firma) { firma = nueva; reconstruir(datos.agentes); }
    const porId = Object.fromEntries(datos.agentes.map(a => [a.id, a]));
    for (const b of bichos) Object.assign(b, {agente: porId[b.agente.id], datos: datos.estado.agentes[b.agente.id] || {}});
  }

  requestAnimationFrame(dibujar);
  return {aplicar};
})();
