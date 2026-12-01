// Sectores de la oficina: herramientas de dibujo y la lista de sectores.
// Los sectores son cuartos de un solo mundo, uno al lado del otro (en el orden de los <script> de plantilla.html),
// unidos por puertas: el motor dibuja encima de cada unión un muro delgado (8 px) con la puerta abierta en la
// franja de paso. Personajes: unos 32 px de alto y hasta 24 de ancho, con los pies en el punto que se da.
// Cada sector mide ANCHO x ALTO (256 x 176) y se registra con Sectores.agregar({...}):
//   id, nombre        → el id es el que va en "sector" de agentes.json
//   fondo(g)          → lo que no se mueve (se dibuja una sola vez). Pared del fondo hasta y = PARED.
//                       Reglas: los 6 px de cada lado quedan tapados por el muro de la unión; la franja de paso
//                       (y de PASO[0] a PASO[1], todo el ancho) queda libre de muebles altos (alfombras sí).
//                       Las ventanas se dejan transparentes (g.clearRect) y se anotan en `ventanas`.
//   animar(g, t, quieto, ocupados, noche) → lo que se mueve (faroles, pantallas, pétalos...); t = segundos;
//                       quieto = true si la persona pidió menos movimiento (sin partículas);
//                       ocupados = Set con los ids de los agentes que están trabajando;
//                       noche = 0 de día a 1 de noche (hora de Costa Rica), para prender lámparas y pantallas
//   puestos {id: [x, y]} → dónde trabaja cada agente (sus pies)
//   libres [[x, y], ...] → (opcional) puestos vacíos para agentes nuevos de ese sector, en orden
//   zona [x0, y0, x1, y1] → dónde puede pasear (piso libre)
//   actividades [{x, y, que, dir}] → (opcional) lugares donde un agente libre hace algo propio del cuarto
//                       (que: texto corto, p. ej. "lee", "pesas", "juega"; dir: 1 mira a la derecha, -1 a la izquierda)
//   camas [[x, y], ...] → (opcional) dónde duermen de noche los agentes de ese sector (si falta, en su puesto)
//   ventanas [[x, y, w, h], ...] → (opcional) huecos transparentes del fondo; el motor pinta detrás el cielo
//                       según la hora de Costa Rica (día, atardecer, noche con estrellas)
//   luces [[x, y, radio, "#color"], ...] → (opcional) lámparas, velas y neones que el motor enciende de noche
window.Sectores = (() => {
  const ANCHO = 256, ALTO = 176, PARED = 52, PASO = [138, 168];
  const lista = [];

  // Todo color pasa por Paleta.cerca: los sectores quedan siempre dentro de Endesga 32.
  const r = (g, x, y, w, h, c) => { g.fillStyle = Paleta.cerca(c); g.fillRect(x, y, w, h); };

  // Luz cálida suave (faroles, velas): degradado radial sumado con "lighter".
  function resplandor(g, x, y, rad, hex, alfa = .25) {
    const [cr, cg, cb] = Paleta.rgb(Paleta.cerca(hex));
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${cr},${cg},${cb},${alfa})`);
    gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    g.save();
    g.globalCompositeOperation = "lighter";
    g.fillStyle = gr;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    g.restore();
  }

  // Mueble visto en 3/4: cara de arriba, frente más oscuro y sombrita.
  function mueble(g, x, y, w, h, arriba, frente, alto = 3) {
    r(g, x, y, w, h, arriba);
    r(g, x, y + h, w, alto, frente);
    r(g, x + 1, y + h + alto, w - 2, 1, "rgba(0,0,0,.35)");
  }

  // Línea de pixeles entre dos puntos (escaleras, plumas, cables, patas).
  function linea(g, x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) r(g, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1, c);
  }

  function circulo(g, cx, cy, rad, c) {
    for (let dy = -rad; dy <= rad; dy++) {
      const w = Math.round(Math.sqrt(rad * rad - dy * dy));
      r(g, cx - w, cy + dy, 2 * w + 1, 1, c);
    }
  }

  // Números al azar pero siempre iguales para la misma semilla (el dibujo no cambia en cada carga).
  function azar(semilla) {
    let a = semilla >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash(texto) {
    let h = 2166136261;
    for (const ch of String(texto)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    return h >>> 0;
  }

  function baldosas(g, x, y, w, h, tw, th, c1, c2, desfase = 0) {
    for (let fy = 0; fy * th < h; fy++) {
      const corre = (fy % 2) * desfase;
      for (let fx = -1; fx * tw < w; fx++) {
        r(g, x + fx * tw + corre, y + fy * th, tw, th, (fx + fy) % 2 ? c1 : c2);
      }
    }
  }

  // Sector genérico para un sector que no existe todavía (o para "Nuevos").
  const TONOS = [["#3d4a6b", "#56658c", "#4b5a80"], ["#5b3d5e", "#7a5480", "#6c4a72"], ["#2f5a50", "#3f7568", "#376a5d"],
    ["#5e4a2f", "#806640", "#735b39"], ["#4a3d6b", "#64558f", "#5a4c82"]];
  function simple(id, nombre) {
    const [pared, piso1, piso2] = TONOS[hash(id) % TONOS.length];
    return {
      id, nombre, puestos: {}, zona: [16, 100, ANCHO - 16, ALTO - 10],
      fondo(g) {
        r(g, 0, 0, ANCHO, ALTO, piso1);
        baldosas(g, 0, PARED, ANCHO, ALTO - PARED, 16, 16, piso1, piso2);
        r(g, 0, 0, ANCHO, PARED, pared);
        r(g, 0, PARED - 3, ANCHO, 3, "rgba(0,0,0,.25)");
        for (let x = 12; x < ANCHO - 20; x += 30) mueble(g, x, 46, 20, 6, "#a0683a", "#6b3f22");
        r(g, 64, 8, 32, 14, "#e8dcc0");
        r(g, 66, 10, 28, 10, "#f7efdc");
      },
    };
  }

  // Nombre visible de un sector: el suyo si está dibujado; si no, el id con mayúscula (o "Nuevos" si no tiene).
  const nombre = id => lista.find(s => s.id === id)?.nombre || (id ? id[0].toUpperCase() + id.slice(1) : "Nuevos");

  const agregar = s => lista.push(s);
  return {ANCHO, ALTO, PARED, PASO, lista, agregar, nombre, simple, r, mueble, linea, circulo, azar, hash, resplandor, baldosas};
})();
