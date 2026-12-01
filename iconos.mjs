// Dibuja los íconos de la app con la cara del zorrito, usando el mismo motor de la oficina (motor/cuerpo.js y
// motor/zorrito.js), así el ícono sale idéntico al personaje. Sin librerías. Lo corre armar.py: node iconos.mjs
import {mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {crc32, deflateSync} from "node:zlib";
import vm from "node:vm";

const AQUI = new URL(".", import.meta.url);
const FONDO = "#262b44";

// Lienzo de mentira: Cuerpo solo pinta pixeles sueltos con fillRect(x, y, 1, 1); aquí se anotan en un mapa.
function lienzo() {
  const px = new Map();
  const g = {fillStyle: "", fillRect(x, y) { px.set(`${x},${y}`, g.fillStyle); }};
  return {width: 0, height: 0, px, getContext: () => g};
}

function caraDelZorrito() {
  const ctx = {document: {createElement: lienzo}};
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of ["paleta.js", "cuerpo.js", "zorrito.js"]) vm.runInContext(readFileSync(new URL("motor/" + f, AQUI), "utf8"), ctx);
  const c = ctx.Cuerpo.cuadros({id: "zorrito", personaje: "kitsune"}).quieto[0];
  return {px: c.lienzo.px, lado: Math.min(c.w, c.h)};   // como Dom.cara: el cuadrado de arriba del sprite
}

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

function png(tam, {px, lado}) {
  const escala = Math.floor(tam * 0.62 / lado), borde = Math.floor((tam - lado * escala) / 2);
  const filas = Buffer.alloc(tam * (tam * 3 + 1));
  for (let y = 0; y < tam; y++) {
    for (let x = 0; x < tam; x++) {
      const sx = Math.floor((x - borde) / escala), sy = Math.floor((y - borde) / escala);
      const dentro = sx >= 0 && sy >= 0 && sx < lado && sy < lado;
      filas.set(rgb((dentro && px.get(`${sx},${sy}`)) || FONDO), y * (tam * 3 + 1) + 1 + x * 3);
    }
  }
  const trozo = (tipo, datos) => {
    const largo = Buffer.alloc(4), crc = Buffer.alloc(4), td = Buffer.concat([Buffer.from(tipo), datos]);
    largo.writeUInt32BE(datos.length);
    crc.writeUInt32BE(crc32(td));
    return Buffer.concat([largo, td, crc]);
  };
  const cab = Buffer.alloc(13);
  cab.writeUInt32BE(tam, 0); cab.writeUInt32BE(tam, 4); cab.set([8, 2, 0, 0, 0], 8);   // 8 bits, RGB
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo("IHDR", cab),
    trozo("IDAT", deflateSync(filas, {level: 9})), trozo("IEND", Buffer.alloc(0))]);
}

const cara = caraDelZorrito();
mkdirSync(new URL("iconos/", AQUI), {recursive: true});
for (const [tam, nombre] of [[192, "icono-192.png"], [512, "icono-512.png"], [180, "apple-touch-icon.png"]]) {
  writeFileSync(new URL("iconos/" + nombre, AQUI), png(tam, cara));
}
console.log("Íconos listos.");
