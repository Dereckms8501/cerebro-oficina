// Taller Neón: garaje cyberpunk ordenado (sin carro). Paredes de paneles metálicos, ventana con ciudad,
// luz mezclada (tubos fluorescentes, lámpara de trabajo cálida y neón rosado y celeste), estante de cajas,
// máquina de café, banco de soldar, racks y el rincón de ciberseguridad del sabueso.
// Usa sector-taller-muebles.js y sector-taller-neon.js (los dos se cargan antes que este).
(() => {
  const {r, resplandor, hash, PARED, PASO, ANCHO, ALTO} = Sectores;
  const {cinta, todos} = TallerMuebles;
  const N = TallerNeon;
  const VENTANA = [129, 7, 46, 26];
  const EDIFICIOS = [[129, 18, 8], [137, 23, 6], [143, 13, 7], [151, 22, 8], [159, 16, 7], [166, 20, 9]];   // x, techo, ancho

  function pared(g) {
    r(g, 0, 0, ANCHO, PARED, "#3a4466");
    for (let x = 0; x < ANCHO; x += 32) {
      r(g, x, 0, 1, PARED, "#262b44"); r(g, x + 1, 0, 1, PARED, "#5a6988");
      for (const y of [6, 26, 46]) { r(g, x + 3, y, 1, 1, "#8b9bb4"); r(g, x + 28, y, 1, 1, "#8b9bb4"); }
    }
    r(g, 0, 0, ANCHO, 4, "#181425");
    r(g, 0, 44, ANCHO, 3, "#5a6988"); r(g, 0, 44, ANCHO, 1, "#8b9bb4");   // tubería
    for (const x of [40, 160, 228]) r(g, x, 43, 3, 5, "#e43b44");          // válvulas
    r(g, 70, 4, 2, PARED - 4, "#5a6988"); r(g, 70, 4, 1, PARED - 4, "#8b9bb4");
    r(g, 0, PARED - 3, ANCHO, 3, "#181425");
  }

  // Ventana: se borra el vidrio (el motor pinta el cielo) y encima van los edificios de la ciudad.
  function ventana(g) {
    const [x, y, w, h] = VENTANA;
    r(g, x - 2, y - 2, w + 4, h + 4, "#5a6988"); r(g, x - 2, y - 2, w + 4, 1, "#8b9bb4");
    g.clearRect(x, y, w, h);
    for (const [bx, techo, bw] of EDIFICIOS) {
      r(g, bx, techo, bw, y + h - techo, "#262b44"); r(g, bx, techo, bw, 1, "#3a4466");
      for (const [vx, vy] of ventanitas(bx, techo, bw)) r(g, vx, vy, 1, 1, "#3a4466");
    }
    r(g, 143 + 3, 9, 1, 4, "#5a6988");   // antena
    r(g, x + w / 2, y, 1, h, "#5a6988"); r(g, x, y + 12, w, 1, "#5a6988");
  }

  function ventanitas(bx, techo, bw) {   // ventanitas de un edificio (siempre las mismas)
    const lista = [];
    for (let vy = techo + 2; vy < 32; vy += 3) for (let vx = bx + 1; vx < bx + bw - 1; vx += 2) lista.push([vx, vy]);
    return lista;
  }

  function piso(g) {   // concreto pulido con juntas, una mancha de aceite y el carril del paso pintado
    r(g, 0, PARED, ANCHO, ALTO - PARED, "#262b44");
    for (let x = 0; x < ANCHO; x += 32) r(g, x, PARED, 1, ALTO - PARED, "#3a4466");
    for (let y = PARED + 16; y < ALTO; y += 24) r(g, 0, y, ANCHO, 1, "#3a4466");
    r(g, 0, PARED, ANCHO, 3, "rgba(24,20,37,.5)");
    r(g, 112, 84, 10, 3, "rgba(24,20,37,.6)"); r(g, 114, 83, 6, 1, "rgba(24,20,37,.6)");
    const [y0, y1] = PASO;
    for (let x = 0; x < ANCHO; x += 8) { r(g, x, y0 + 2, 5, 1, "#feae34"); r(g, x, y1 - 3, 5, 1, "#feae34"); }
    for (let x = 30; x < ANCHO; x += 64) { flecha(g, x, y0 + 9, 1); flecha(g, x + 32, y0 + 20, -1); }
    cinta(g, 186, 74, 28, 2);
  }

  function flecha(g, x, y, dir) {   // flecha pintada en el piso (dir 1 = a la derecha)
    r(g, dir > 0 ? x - 7 : x + 1, y + 3, 7, 2, "#8b9bb4");
    for (let k = 0; k < 4; k++) r(g, x + dir * k, y + k, 1, 8 - 2 * k, "#8b9bb4");
  }

  function lucesCiudad(g, t, noche) {   // de noche se prenden ventanitas en los edificios
    for (const [bx, techo, bw] of EDIFICIOS) {
      ventanitas(bx, techo, bw).forEach(([vx, vy], i) => {
        const v = hash(bx * 31 + i + Math.floor(t / 4 + i * .13));
        if (v % 3 === 0) r(g, vx, vy, 1, 1, v % 2 ? "#fee761" : "#2ce8f5");
      });
    }
    g.globalAlpha = 1 - noche;   // de día se apagan de a poco
    for (const [bx, techo, bw] of EDIFICIOS) for (const [vx, vy] of ventanitas(bx, techo, bw)) r(g, vx, vy, 1, 1, "#3a4466");
    g.globalAlpha = 1;
  }

  function chispas(g, t) {   // chispas del cautín en el banco de trabajo, a ratos
    if (t % 2.6 > 1.1) return;
    for (let k = 0; k < 6; k++) {
      const v = hash(k * 13 + Math.floor(t * 12)), dx = v % 9 - 4, dy = -((v >> 4) % 6);
      r(g, 100 + dx, 50 + dy, 1, 1, k % 2 ? "#fee761" : "#ffffff");
    }
    resplandor(g, 100, 50, 8, "#2ce8f5", .35);
  }

  Sectores.agregar({
    id: "taller", nombre: "Taller Neón",
    puestos: {descargas: [27, 86], mejora: [152, 86], depurador: [47, 126], seguridad: [230, 88]},
    libres: [[134, 126]],
    zona: [12, 90, 244, 164],
    actividades: [
      {x: 100, y: 86, que: "suelda", dir: -1},
      {x: 200, y: 88, que: "revisa el rack", dir: 1},
      {x: 60, y: 88, que: "toma café", dir: -1},
    ],
    ventanas: [VENTANA],
    luces: [[34, 3, 34, "#c0cbdc"], [114, 3, 34, "#c0cbdc"], [194, 3, 34, "#c0cbdc"], [118, 44, 22, "#feae34"],
      [59, 32, 22, "#2ce8f5"], [152, 39, 24, "#f6757a"], [182, 24, 18, "#2ce8f5"], [232, 26, 24, "#63c74d"],
      [244, 55, 14, "#e43b44"]],
    fondo(g) {
      piso(g);
      pared(g);
      ventana(g);
      todos(g);
    },
    animar(g, t, quieto, ocupados, noche = 0) {
      lucesCiudad(g, t, noche);
      N.tubos(g, t, quieto);
      N.letreros(g, t, quieto);
      N.monitoresMejora(g, t, ocupados?.has("mejora"));
      N.lucesRack(g, t);
      N.seguridad(g, t, quieto, noche);
      resplandor(g, 118, 46, 16, "#feae34", .18);                                // cono de la lámpara de trabajo
      resplandor(g, 57, 33, 14, "#2ce8f5", .12 + (quieto ? 0 : .04 * Math.sin(t * 2)));   // vidrio de la máquina de café
      if (!quieto) chispas(g, t);
    },
  });
})();
