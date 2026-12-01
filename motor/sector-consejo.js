// Camarote del Capitán: el área administrativa, dentro de un barco pirata. Tablones con vetas, ojos de buey,
// timón, estantería de bitácoras, mesa de mapas, cofre con monedas y faroles que se mecen.
// Los muebles están en sector-consejo-muebles.js (se carga antes que este). El id sigue siendo "consejo".
(() => {
  const {r, circulo, azar, resplandor, PARED, PASO, ANCHO, ALTO} = Sectores;
  const {linea, todos} = ConsejoMuebles;
  const OJOS = [[84, 24], [172, 24]];   // ojos de buey (centro); el vidrio mide 6 de radio
  const FAROLES = [40, 152, 236];        // x de donde cuelga cada farol
  const VELAS = [[150, 52], [99, 92]];

  function tablones(g, rnd) {   // pared de tablones con vetas, juntas y clavos
    r(g, 0, 0, ANCHO, PARED, "#733e39");
    for (let y = 4, fila = 0; y < PARED; y += 6, fila++) {
      r(g, 0, y, ANCHO, 1, "#b86f50");
      r(g, 0, y + 5, ANCHO, 1, "#3e2731");
      for (let i = 0; i < 12; i++) r(g, Math.floor(rnd() * ANCHO), y + 2 + Math.floor(rnd() * 3), 3 + Math.floor(rnd() * 9), 1, "rgba(62,39,49,.6)");
      for (let x = (fila * 37) % 60; x < ANCHO; x += 60) { r(g, x, y, 1, 5, "#3e2731"); r(g, x - 2, y + 2, 1, 1, "#181425"); r(g, x + 2, y + 2, 1, 1, "#181425"); }
    }
    r(g, 0, 0, ANCHO, 4, "#3e2731"); r(g, 0, 3, ANCHO, 1, "#181425");   // viga del techo
    for (const x of [8, 96, 160, 244]) { r(g, x, 0, 4, PARED, "#3e2731"); r(g, x, 0, 1, PARED, "#733e39"); }   // cuadernas
    r(g, 0, PARED - 3, ANCHO, 3, "#3e2731");
  }

  // Ojo de buey: aro de bronce con remaches y el vidrio borrado (el motor pinta el cielo detrás).
  function ojoDeBuey(g, cx, cy) {
    circulo(g, cx, cy, 9, "#733e39"); circulo(g, cx, cy, 8, "#feae34"); circulo(g, cx - 1, cy - 1, 7, "#fee761"); circulo(g, cx, cy, 7, "#f77622");
    for (let dy = -6; dy <= 6; dy++) {
      const w = Math.round(Math.sqrt(36 - dy * dy));
      g.clearRect(cx - w, cy + dy, 2 * w + 1, 1);
    }
    for (const [dx, dy] of [[0, -8], [8, 0], [0, 8], [-8, 0]]) r(g, cx + dx, cy + dy, 1, 1, "#733e39");
  }

  function cubierta(g, rnd) {   // piso de tablones de barco, con alfombra bajo la mesa y una escotilla en el paso
    r(g, 0, PARED, ANCHO, ALTO - PARED, "#b86f50");
    for (let y = PARED, fila = 0; y < ALTO; y += 6, fila++) {
      r(g, 0, y + 5, ANCHO, 1, "#733e39");
      for (let i = 0; i < 6; i++) r(g, Math.floor(rnd() * ANCHO), y + 2 + Math.floor(rnd() * 2), 4 + Math.floor(rnd() * 8), 1, "rgba(115,62,57,.5)");
      for (let x = (fila * 29) % 48; x < ANCHO; x += 48) { r(g, x, y, 1, 5, "#733e39"); r(g, x + 2, y + 2, 1, 1, "#3e2731"); }
    }
    r(g, 0, PARED, ANCHO, 3, "rgba(24,20,37,.4)");
    r(g, 88, 92, 80, 30, "#a22633"); r(g, 90, 94, 76, 26, "#be4a2f"); r(g, 92, 96, 72, 22, "#a22633");
    for (let x = 94; x < 164; x += 6) { r(g, x, 93, 2, 1, "#feae34"); r(g, x, 120, 2, 1, "#feae34"); }
    const y = PASO[0] + 10;
    r(g, 120, y, 18, 12, "#733e39"); r(g, 121, y + 1, 16, 10, "#3e2731");
    for (let k = 0; k < 4; k++) r(g, 122 + k * 4, y + 1, 2, 10, "#733e39");
    r(g, 120, y, 18, 1, "#e4a672");
  }

  function farol(g, x, ang, brillo) {   // farol colgado de la viga; ang = cuánto se mece
    const L = 13, lx = Math.round(x + Math.sin(ang) * L), ly = Math.round(4 + Math.cos(ang) * L);
    linea(g, x, 4, lx, ly - 4, "#3e2731");
    r(g, lx - 2, ly - 4, 5, 1, "#3e2731"); r(g, lx - 3, ly - 3, 7, 8, "#3e2731");
    r(g, lx - 2, ly - 2, 5, 6, "#feae34"); r(g, lx - 1, ly - 1, 3, 4, "#fee761");
    r(g, lx - 2, ly + 5, 5, 1, "#3e2731");
    resplandor(g, lx, ly + 1, 12, "#feae34", brillo);
  }

  function mar(g, t, noche) {   // el mar se ve por la mitad de abajo de los ojos de buey y sube y baja
    const agua = noche > .5 ? "#262b44" : "#124e89", espuma = noche > .5 ? "#3a4466" : "#0099db";
    for (const [cx, cy] of OJOS) {
      const nivel = Math.round(Math.sin(t * .8) * 1.5);
      for (let dy = 1 + nivel; dy <= 6; dy++) {
        const w = Math.round(Math.sqrt(36 - dy * dy));
        r(g, cx - w, cy + dy, 2 * w + 1, 1, agua);
      }
      for (let k = 0; k < 3; k++) {
        const x = cx - 4 + ((k * 4 + Math.floor(t * 2)) % 9), y = cy + 2 + nivel + k;
        if (y <= cy + 5) r(g, x, y, 2, 1, espuma);
      }
    }
  }

  function relojDeArena(g, t) {   // la arena baja y vuelve a empezar
    const p = (t / 20) % 1, arriba = Math.round(3 * (1 - p)), abajo = Math.round(3 * p);
    for (let k = 0; k < arriba; k++) r(g, 26 - k + arriba - 1, 51 - k, 1 + 2 * (k), 1, "#feae34");
    for (let k = 0; k < abajo; k++) r(g, 25 - k + 1, 56 - k, 1 + 2 * (abajo - k), 1, "#feae34");
    if (p < .97) r(g, 26, 52, 1, 3, "#fee761");
  }

  function llama(g, x, y, t, quieto) {
    const alto = quieto ? 2 : 2 + (Math.sin(t * 11 + x) > .3 ? 1 : 0);
    r(g, x, y + 2 - alto, 1, alto, "#feae34"); r(g, x, y + 1, 1, 1, "#fee761");
    resplandor(g, x, y + 1, 7, "#feae34", .25);
  }

  function destellos(g, t) {   // brillitos que saltan entre las monedas del cofre
    const puntos = [[58, 98], [66, 97], [73, 99], [82, 107], [62, 100]];
    const [x, y] = puntos[Math.floor(t * 1.5) % puntos.length], f = (t * 1.5) % 1;
    if (f > .6) return;
    r(g, x, y - 1, 1, 3, "#ffffff"); r(g, x - 1, y, 3, 1, "#ffffff");
  }

  Sectores.agregar({
    id: "consejo", nombre: "Camarote del Capitán",
    puestos: {tiempo: [38, 82], organizador: [128, 84], revisor: [217, 82], finanzas: [32, 124]},
    libres: [[212, 124]],
    zona: [12, 88, 244, 164],
    actividades: [
      {x: 128, y: 126, que: "revisa el mapa", dir: 1},
      {x: 172, y: 68, que: "mira por el ojo de buey", dir: 1},
      {x: 70, y: 126, que: "cuenta monedas", dir: -1},
    ],
    ventanas: OJOS.map(([x, y]) => [x - 6, y - 6, 13, 13]),
    luces: [...FAROLES.map(x => [x, 18, 26, "#feae34"]), [150, 53, 16, "#feae34"], [99, 93, 22, "#feae34"]],
    fondo(g) {
      const rnd = azar(21);
      cubierta(g, rnd);
      tablones(g, rnd);
      for (const [x, y] of OJOS) ojoDeBuey(g, x, y);
      todos(g);
    },
    animar(g, t, quieto, ocupados, noche = 0) {
      mar(g, t, noche);
      relojDeArena(g, t);
      for (const [x, y] of VELAS) llama(g, x, y, t, quieto);
      const aguja = quieto ? 0 : Math.sin(t * .9) * .5;   // la aguja de la brújula tiembla con el barco
      r(g, 150, 103, 1, 1, "#e43b44");
      r(g, Math.round(150 + Math.sin(aguja) * 2), Math.round(103 - Math.cos(aguja) * 2), 1, 1, "#e43b44");
      FAROLES.forEach((x, i) => farol(g, x, quieto ? 0 : Math.sin(t * 1.2 + i * 1.7) * .14, .18 + .2 * noche));
      if (!quieto) destellos(g, t);
    },
  });
})();
