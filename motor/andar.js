// Vida de los bichitos: a dónde va cada uno según su estado y la hora de Costa Rica, y cómo camina por el edificio.
// Para pasar a otro cuarto baja a la franja PASO (libre de muebles) y cruza las puertas; para cambiar de piso camina
// hasta la escalera de la izquierda, sube o baja y sale en el piso de su destino.
window.Andar = (() => {
  const {PASO, hash} = Sectores, {QUIETO, HUECO} = Mundo;
  const TRES_MIN = 3 * 60e3, VISITAS = ["cafe"];
  const EN_PUESTO = ["trabajando", "trabado", "error", "celebra", "espera"];
  const metas = new Map();     // id del agente → a dónde va (o dónde está parado)
  const tomados = new Map();   // actividad reservada → id del agente: así dos no se paran en el mismo punto
  const azar = (a, b) => a + Math.random() * (b - a);
  const uno = lista => lista[Math.floor(Math.random() * lista.length)];
  const entre = (v, a, b) => Math.min(b, Math.max(a, v));

  // De noche duermen todos menos los que trabajan y los que esperan el permiso del usuario (eso hay que verlo).
  function modo(b, hora) {
    const s = Panel.situacion(b.datos);
    if (["trabajando", "trabado", "espera"].includes(s.clave)) return s.clave;
    if (Cielo.dormir(hora)) return "duerme";
    if (s.clave === "error") return "error";
    return s.clave === "ok" && s.ms < TRES_MIN ? "celebra" : "libre";
  }

  function soltar(b) {
    if (b.lugar) tomados.delete(b.lugar);
    b.lugar = null;
  }

  // Reserva para b una actividad libre de un cuarto; null si están todas ocupadas.
  function reservar(b, s) {
    const libres = (s.actividades || []).map((p, i) => [s.id + i, p]).filter(([k]) => !tomados.has(k));
    if (!libres.length) return null;
    const [clave, p] = uno(libres);
    tomados.set(clave, b.agente.id);
    b.lugar = clave;
    return {x: s.ox + p.x, y: s.oy + p.y, dir: p.dir, hace: true};
  }

  // Punto al azar del piso libre del cuarto, lejos (si se puede) de donde van los demás, para que no se encimen.
  function enZona(b, s) {
    const otros = [...metas].filter(([id]) => id !== b.agente.id).map(([, m]) => m);
    let p;
    for (let i = 0; i < 8; i++) {
      p = {x: s.ox + azar(s.zona[0], s.zona[2]), y: s.oy + azar(s.zona[1], s.zona[3])};
      if (otros.every(m => Math.hypot(m.x - p.x, (m.y - p.y) * 2) > 20)) break;
    }
    return p;
  }

  function llegar(b) {
    [b.x, b.y] = [b.destino.x, b.destino.y];
    b.ruta = [];
    if (b.destino.dir) b.dir = b.destino.dir;
    b.hace = !!b.destino.hace;
    b.acostado = b.destino.cama || null;
  }

  // Camino entre dos cuartos: baja a su carril (dentro de la franja PASO, que cruza todas las puertas), si cambia de
  // piso va a la escalera y sube o baja, camina por el carril del piso de destino y al final sube derecho a su lugar.
  function cruzar(b, A, B, destino) {
    const k = hash(b.agente.id), carril = s => s.oy + PASO[0] + 5 + k % (PASO[1] - PASO[0] - 9);
    const subida = HUECO / 2 + 2 + (k % 7) - 3;   // cada uno por su lado de la escalera, para no encimarse
    const ruta = A ? [[b.x, carril(A)]] : [];
    if (Mundo.fila(A ? A.oy : b.y) !== B.fila) ruta.push([subida, A ? carril(A) : b.y], [subida, carril(B)]);
    return [...ruta, [destino.x, carril(B)], [destino.x, destino.y]];
  }

  // Dentro del mismo cuarto el camino va por piso libre: si los dos puntos están en la zona, derecho; si no, baja
  // (o sube) a la zona, camina de lado y al final sube derecho (puestos y actividades quedan junto a muebles).
  function ir(b, destino) {
    const A = Mundo.cuartoEn(b.x, b.y), B = Mundo.cuartoEn(destino.x, destino.y) || b.sector;
    if (A === B) {
      const y0 = A.oy + A.zona[1], y1 = A.oy + A.zona[3], libre = y => y >= y0 && y <= y1, piso = entre(b.y, y0, y1);
      b.ruta = libre(b.y) && libre(destino.y) ? [[destino.x, destino.y]] : [[b.x, piso], [destino.x, piso], [destino.x, destino.y]];
    } else b.ruta = cruzar(b, A, B, destino);
    b.destino = destino;
    metas.set(b.agente.id, destino);
    b.hace = false;
    b.acostado = null;
    if (QUIETO || b.nuevo) llegar(b);   // sin animación, o recién abierta la página: aparece ya en su lugar
  }

  // Cama fija en el dormitorio según el orden en agentes.json (camas[0] el primero, y así). Camina hasta el pie de su
  // litera (enfrente, a la altura del nivel de abajo) y al llegar aparece acostado: no hace falta animar la subida.
  function dormitorio(b, sectores) {
    const s = sectores.find(x => x.id === "dormitorio"), cama = s?.camas?.[b.orden];
    if (!cama) return null;
    const abajo = Math.max(...s.camas.filter(([x]) => Math.abs(x - cama[0]) < 4).map(([, y]) => y));
    return {x: s.ox + cama[0] + 18, y: s.oy + entre(abajo + 10, s.zona[1], s.zona[3]), cama: [s.ox + cama[0], s.oy + cama[1]]};
  }

  // Al cambiar de estado se suelta lo reservado y se elige a dónde ir: trabajando, con error, celebrando o esperando
  // permiso, a su puesto; de noche, a su cama del dormitorio (si no hay dormitorio, se queda en su puesto).
  function cambiar(b, m, sectores) {
    soltar(b);
    Object.assign(b, {modo: m, ruta: [], hace: false, fuera: false, espera: b.nuevo ? azar(0, 4) : .5});
    const puesto = {x: b.puesto[0], y: b.puesto[1], dir: 1};
    if (EN_PUESTO.includes(m)) ir(b, puesto);
    else if (m === "duerme") ir(b, dormitorio(b, sectores) || puesto);
    else if (m === "libre" && b.nuevo) ir(b, enZona(b, b.sector));
    b.nuevo = false;
  }

  // Libre: pasea por su cuarto, hace una actividad del cuarto o, de vez en cuando, va al
  // café (aunque quede en otro piso) a hacer algo de allá; después de una visita siempre vuelve a su cuarto.
  function vagar(b, dt, sectores) {
    if ((b.espera -= dt) > 0) return;
    soltar(b);
    const suerte = Math.random(), visitas = sectores.filter(s => VISITAS.includes(s.id) && s !== b.sector);
    let destino = null;
    if (b.fuera) b.fuera = false;
    else if (suerte < .15 && visitas.length) b.fuera = !!(destino = reservar(b, uno(visitas)));
    else if (suerte < .5) destino = reservar(b, b.sector);
    b.espera = destino ? azar(8, 16) : azar(2, 6);
    ir(b, destino || enZona(b, b.sector));
  }

  function caminar(b, dt) {
    const [mx, my] = b.ruta[0], dx = mx - b.x, dy = my - b.y, d = Math.hypot(dx, dy);
    const v = (b.modo !== "libre" ? 40 : b.ruta.length > 1 ? 28 : 16) * dt;
    if (Math.abs(dx) > .3) b.dir = dx < 0 ? -1 : 1;
    if (d > v) {
      b.x += dx / d * v;
      b.y += dy / d * v;
      return true;
    }
    [b.x, b.y] = [mx, my];
    b.ruta.shift();
    if (!b.ruta.length) llegar(b);
    return true;
  }

  // Un paso de vida; devuelve true si está caminando.
  function paso(b, dt, sectores) {
    if (b.ruta.length) return caminar(b, dt);
    if (b.modo === "libre") vagar(b, dt, sectores);
    return false;
  }

  return {modo, cambiar, paso};
})();
