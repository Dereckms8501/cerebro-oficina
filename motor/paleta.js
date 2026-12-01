// Paleta única de todo el panel: Endesga 32 (lospec.com/palette-list/endesga-32).
// Cualquier color que se pida se cambia por el más parecido de la paleta, así los dibujos pueden
// escribir colores "a ojo" y igual quedan dentro de los 32.
window.Paleta = (() => {
  // Cada color con su tono de sombra y de luz (hue shifting: sombras hacia violeta/azul, luces hacia cálido).
  const RAMPAS = {
    "#be4a2f": ["#733e39", "#d77643"], "#d77643": ["#be4a2f", "#e4a672"], "#ead4aa": ["#e4a672", "#ffffff"],
    "#e4a672": ["#b86f50", "#ead4aa"], "#b86f50": ["#733e39", "#e4a672"], "#733e39": ["#3e2731", "#b86f50"],
    "#3e2731": ["#181425", "#733e39"], "#a22633": ["#3e2731", "#e43b44"], "#e43b44": ["#a22633", "#f77622"],
    "#f77622": ["#be4a2f", "#feae34"], "#feae34": ["#f77622", "#fee761"], "#fee761": ["#feae34", "#ffffff"],
    "#63c74d": ["#3e8948", "#fee761"], "#3e8948": ["#265c42", "#63c74d"], "#265c42": ["#193c3e", "#3e8948"],
    "#193c3e": ["#181425", "#265c42"], "#124e89": ["#262b44", "#0099db"], "#0099db": ["#124e89", "#2ce8f5"],
    "#2ce8f5": ["#0099db", "#ffffff"], "#ffffff": ["#c0cbdc", "#ffffff"], "#c0cbdc": ["#8b9bb4", "#ffffff"],
    "#8b9bb4": ["#5a6988", "#c0cbdc"], "#5a6988": ["#3a4466", "#8b9bb4"], "#3a4466": ["#262b44", "#5a6988"],
    "#262b44": ["#181425", "#3a4466"], "#181425": ["#181425", "#262b44"], "#ff0044": ["#a22633", "#f6757a"],
    "#68386c": ["#3e2731", "#b55088"], "#b55088": ["#68386c", "#f6757a"], "#f6757a": ["#b55088", "#e8b796"],
    "#e8b796": ["#c28569", "#ead4aa"], "#c28569": ["#733e39", "#e8b796"],
  };
  const COLORES = Object.keys(RAMPAS);
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const LISTA = COLORES.map(c => [c, rgb(c)]);
  const memo = {};

  // Distancia "redmean": una aproximación barata a cómo el ojo compara colores.
  function distancia([r1, g1, b1], [r2, g2, b2]) {
    const rm = (r1 + r2) / 2, dr = r1 - r2, dg = g1 - g2, db = b1 - b2;
    return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
  }

  function hexCercano(hex) {
    const objetivo = rgb(hex.length === 4 ? "#" + [...hex.slice(1)].map(c => c + c).join("") : hex);
    let mejor = LISTA[0];
    for (const par of LISTA) if (distancia(par[1], objetivo) < distancia(mejor[1], objetivo)) mejor = par;
    return mejor[0];
  }

  // Acepta "#rrggbb", "#rgb" o "rgba(r,g,b,a)" (se respeta la transparencia).
  function cerca(color) {
    if (typeof color !== "string") return color;
    if (memo[color]) return memo[color];
    let fuera = color;
    if (color[0] === "#") fuera = hexCercano(color.toLowerCase());
    const m = color.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);
    if (m) {
      const hex = "#" + m.slice(1, 4).map(v => (+v).toString(16).padStart(2, "0")).join("");
      fuera = `rgba(${rgb(hexCercano(hex)).join(",")},${m[4]})`;
    }
    return (memo[color] = fuera);
  }

  const sombra = c => RAMPAS[cerca(c)][0];
  const luz = c => RAMPAS[cerca(c)][1];
  const OSCUROS = new Set(["#181425", "#262b44", "#3e2731"]);
  return {cerca, sombra, luz, esOscuro: c => OSCUROS.has(cerca(c)), rgb};
})();
