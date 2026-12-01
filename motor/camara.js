// Cámara de la oficina (a pantalla completa). Se acerca y se aleja por niveles: el más lejano muestra el edificio
// entero y el más cercano, un cuarto que llena el alto de la pantalla. Cada nivel es una escala entera en pixeles
// del aparato (devicePixelRatio), así el pixel art siempre se ve nítido; en un celular con DPR 3 eso da muchos niveles.
// Acercar: pellizco con dos dedos, doble toque, rueda del mouse (o pellizco del touchpad), teclas + y - y los botones
// + y −. Moverse: arrastrar con un dedo o el mouse, o las flechas. Un toque sin arrastrar abre la ficha.
window.Camara = (() => {
  const {ANCHO, ALTO} = Sectores, {QUIETO} = Mundo;
  const lienzo = document.getElementById("lienzo"), caja = document.getElementById("oficina");
  const TOQUE = 5, DOBLE = 300, CLAVE = "oficina-zoom";
  const TACTIL = matchMedia("(pointer: coarse)").matches;
  const FLECHAS = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
  const MAS_MENOS = {"+": 1, "=": 1, "-": -1, "_": -1};
  // k = pixeles del aparato por pixel del mundo (entero); c = centro de la vista (mundo); oc = a dónde va el centro.
  let casa = null, sectores = [], dpr = 1, k = 1, kMin = 1, kMax = 1, c = [0, 0], oc = [0, 0], iniciada = false;
  let arrastre = null, pellizco = null, gesto = false, ultimoToque = null, rueda = 0;
  let alTocar = () => false, alAcomodar = () => {};
  const dedos = new Map();   // dedos (o mouse) apretados: id → [x, y] en pixeles de pantalla
  const [mas, menos] = botones();

  // Corrimiento en pixeles del aparato, redondeado para que el dibujo no tiemble.
  const desde = () => [Math.round(lienzo.width / 2 - c[0] * k), Math.round(lienzo.height / 2 - c[1] * k)];
  const limitar = n => Math.max(kMin, Math.min(kMax, n));
  function enPantalla(ev) {
    const r = lienzo.getBoundingClientRect();
    return [ev.clientX - r.left, ev.clientY - r.top];
  }
  function aMundoXY([sx, sy]) {
    const [tx, ty] = desde();
    return [(sx * dpr - tx) / k, (sy * dpr - ty) / k];
  }

  function leer() { try { return parseInt(localStorage.getItem(CLAVE), 10); } catch { return NaN; } }
  function guardar() { try { localStorage.setItem(CLAVE, String(k)); } catch { /* sin almacenamiento: no pasa nada */ } }

  // Botoncitos + y − abajo a la derecha (lejos del menú y del reloj). Se crean aquí para el panel y la app a la vez.
  function botones() {
    const grupo = Object.assign(document.createElement("div"), {className: "zoom"});
    grupo.setAttribute("role", "group");
    grupo.setAttribute("aria-label", "Acercar o alejar la oficina");
    for (const [texto, nombre, paso] of [["+", "Acercar", 1], ["−", "Alejar", -1]]) {
      const b = Object.assign(document.createElement("button"), {type: "button", className: "redondo", textContent: texto, title: nombre});
      b.setAttribute("aria-label", nombre);
      b.addEventListener("click", () => zoomEn(k + paso));
      grupo.append(b);
    }
    document.body.append(grupo);
    return grupo.children;
  }

  // Columnas con la forma que mejor calza con la pantalla (4 x 2 acostado, 2 x 4 en celular parado). Un hueco vacío
  // en el último piso resta 30 %, para preferir edificios completos.
  function columnas(W, H) {
    const n = sectores.length;
    let mejor = null;
    for (let i = 1; i <= n; i++) {
      const m = Mundo.medidas(i, n), nota = Math.min(W / m.ancho, H / m.alto) * (m.cols * m.filas > n ? .7 : 1);
      if (!mejor || nota > mejor.nota) mejor = {i, nota};
    }
    return mejor.i;
  }

  // El centro no deja ver más allá del edificio (techo arriba y un poco de césped abajo); si en un eje cabe entero,
  // queda centrado.
  function sujetar([x, y]) {
    const eje = (v, a, b, l) => (v >= b - a ? (a + b) / 2 : Math.min(b - v / 2, Math.max(a + v / 2, l)));
    return [eje(lienzo.width / k, 0, casa.ancho, x), eje(lienzo.height / k, -6, casa.alto + 8, y)];
  }

  // Deja el punto w del mundo debajo del punto de la pantalla (pixeles CSS): así se acerca hacia donde se apunta.
  // (Cada vez que cambia el nivel pasa por aquí, así que aquí se apagan los botones en los extremos.)
  function anclar(w, [sx, sy]) {
    c = oc = sujetar([w[0] - (sx * dpr - lienzo.width / 2) / k, w[1] - (sy * dpr - lienzo.height / 2) / k]);
    mas.disabled = k >= kMax;
    menos.disabled = k <= kMin;
  }

  function zoomEn(nuevo, punto = [lienzo.width / dpr / 2, lienzo.height / dpr / 2]) {
    nuevo = limitar(nuevo);
    if (nuevo === k) return;
    const w = aMundoXY(punto);
    k = nuevo;
    anclar(w, punto);
    guardar();
  }

  // Nivel al abrir: el último que se eligió en este aparato; si no hay, en el celular el ancho del edificio entero y
  // en la compu casi un piso (unos 3 cuartos de ancho).
  function inicial() {
    const guardado = leer();
    if (Number.isFinite(guardado)) return guardado;
    return TACTIL ? Math.floor(lienzo.width / casa.ancho) : Math.round(lienzo.width / (3 * ANCHO));
  }

  // El lienzo se dibuja a la resolución real del aparato; los niveles se recalculan al girar o cambiar la ventana.
  function medir() {
    const W = caja.clientWidth, H = caja.clientHeight;
    if (!W || !H || !sectores.length) return;
    dpr = window.devicePixelRatio || 1;
    Object.assign(lienzo, {width: Math.round(W * dpr), height: Math.round(H * dpr)});
    lienzo.style.width = W + "px";
    lienzo.style.height = H + "px";
    const cols = columnas(W, H), nueva = cols !== casa?.cols;
    if (nueva) {   // cambió la forma del edificio (al abrir, girar el celular u otra ventana): se vuelve al centro
      casa = Mundo.acomodar(sectores, cols);
      alAcomodar();
    }
    kMin = Math.max(1, Math.floor(Math.min(lienzo.width / casa.ancho, lienzo.height / (casa.alto + 14))));
    kMax = Math.max(kMin, Math.floor(lienzo.height / ALTO));
    k = limitar(iniciada ? k : inicial());
    iniciada = true;
    anclar(nueva ? [casa.ancho / 2, casa.alto / 2] : oc, [W / 2, H / 2]);
  }

  // Los cuartos nuevos van al final, así que con las mismas columnas nadie cambia de lugar.
  function armar(lista) {
    sectores = lista;
    if (casa) casa = Mundo.acomodar(lista, casa.cols);
    medir();
  }

  function paso(dt) {
    if (arrastre?.movio || pellizco) return;
    const f = QUIETO ? 1 : 1 - Math.exp(-dt * 8);
    c = Math.hypot(oc[0] - c[0], oc[1] - c[1]) < .2 ? oc : c.map((v, i) => v + (oc[i] - v) * f);
  }

  // Mover la vista por (dx, dy) pixeles de pantalla (flechas).
  const mover = (dx, dy) => { oc = sujetar([oc[0] + dx * dpr / k, oc[1] + dy * dpr / k]); };

  function separacion() {
    const [a, b] = [...dedos.values()];
    return [Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]];
  }

  // Pellizco: el nivel sigue la separación de los dedos (siempre entero) y el punto entre los dedos queda fijo.
  function empezarPellizco() {
    const [d, medio] = separacion();
    arrastre = null;
    gesto = true;   // un pellizco nunca cuenta como toque
    pellizco = {d, k, w: aMundoXY(medio)};
  }
  function pellizcar() {
    const [d, medio] = separacion();
    k = limitar(Math.round(pellizco.k * d / pellizco.d));
    anclar(pellizco.w, medio);
  }

  // Un toque: si es el segundo seguido en el mismo lugar, acerca un nivel ahí; si no, abre la ficha (si hay alguien).
  function tocar(ev) {
    const p = enPantalla(ev), antes = ultimoToque;
    ultimoToque = {p, t: ev.timeStamp};
    if (antes && ev.timeStamp - antes.t < DOBLE && Math.hypot(p[0] - antes.p[0], p[1] - antes.p[1]) < 30) {
      ultimoToque = null;
      return zoomEn(k + 1, p);
    }
    alTocar(ev);
  }

  lienzo.addEventListener("pointerdown", ev => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    dedos.set(ev.pointerId, enPantalla(ev));
    lienzo.setPointerCapture(ev.pointerId);
    if (dedos.size === 2) empezarPellizco();
    else if (dedos.size === 1) arrastre = {p: enPantalla(ev), c: [...c], movio: false};
  });
  lienzo.addEventListener("pointermove", ev => {
    if (!dedos.has(ev.pointerId)) return;
    dedos.set(ev.pointerId, enPantalla(ev));
    if (pellizco) return pellizcar();
    if (!arrastre) return;
    const [x, y] = enPantalla(ev), dx = x - arrastre.p[0], dy = y - arrastre.p[1];
    if (!arrastre.movio && Math.hypot(dx, dy) < TOQUE) return;
    arrastre.movio = true;
    lienzo.classList.add("arrastrando");
    c = oc = sujetar([arrastre.c[0] - dx * dpr / k, arrastre.c[1] - dy * dpr / k]);
  });
  function soltar(ev) {
    if (!dedos.delete(ev.pointerId)) return;
    if (pellizco) { pellizco = null; guardar(); }
    if (dedos.size) return;   // queda un dedo de un pellizco: no se mueve ni cuenta como toque
    const a = arrastre;
    arrastre = null;
    lienzo.classList.remove("arrastrando");
    if (ev.type === "pointerup" && a && !a.movio && !gesto) tocar(ev);
    gesto = false;
  }
  lienzo.addEventListener("pointerup", soltar);
  lienzo.addEventListener("pointercancel", soltar);
  // Rueda del mouse o pellizco del touchpad (llega como rueda con ctrl): un nivel por cada "muesca", hacia el cursor.
  lienzo.addEventListener("wheel", ev => {
    ev.preventDefault();   // también evita que ctrl+rueda agrande la página entera
    rueda += ev.deltaY * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? 800 : 1) * (ev.ctrlKey ? 4 : 1);
    if (Math.abs(rueda) < 50) return;
    zoomEn(k - Math.sign(rueda), enPantalla(ev));
    rueda = 0;
  }, {passive: false});
  lienzo.addEventListener("gesturestart", ev => ev.preventDefault());   // Safari del iPhone: que no agrande la página
  lienzo.addEventListener("keydown", ev => {
    const d = FLECHAS[ev.key], z = MAS_MENOS[ev.key];
    if ((!d && !z) || ev.ctrlKey || ev.metaKey) return;
    ev.preventDefault();
    if (z) zoomEn(k + z);
    else mover(d[0] * lienzo.width / dpr / 4, d[1] * lienzo.height / dpr / 4);
  });
  // Se vuelve a medir cuando cambia el tamaño de la ventana (o se gira el celular).
  new ResizeObserver(medir).observe(caja);

  return {
    armar, paso,
    aMundo: ev => aMundoXY(enPantalla(ev)),
    zoom: () => k / dpr,   // escala en pixeles CSS
    ancho: () => lienzo.width / dpr,
    arrastrando: () => !!arrastre?.movio || !!pellizco,
    // Lo que se ve, en coordenadas del mundo: [x0, x1, y0, y1].
    rango: () => { const [tx, ty] = desde(); return [-tx / k, (lienzo.width - tx) / k, -ty / k, (lienzo.height - ty) / k]; },
    aPantalla: (x, y) => { const [tx, ty] = desde(); return [(x * k + tx) / dpr, (y * k + ty) / dpr]; },
    aplicar: g => { const [tx, ty] = desde(); g.setTransform(k, 0, 0, k, tx, ty); },
    texto: g => g.setTransform(dpr, 0, 0, dpr, 0, 0),   // para los globitos: pixeles CSS con letra nítida
    alTocar: fn => { alTocar = fn; },
    alAcomodar: fn => { alAcomodar = fn; },
  };
})();
