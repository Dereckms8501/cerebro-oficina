// El zorrito (kitsune): personaje original, el organizador y capitán de la oficina. Es el único personaje que va
// en la app pública del celular; los demás llegan aparte con los datos privados.
// Se dibuja por mitades con Cuerpo.espejo: 32 filas, cabeza de 16 y cuerpo de 16, pies en la columna 10.
(() => {
  const {agregar, espejo, andar, cerrados} = Cuerpo;

  const ZORRO = espejo([
    "......HHHH", ".o..HHHHHH", ".oo.HHHHyy", ".oco.HHHyp",
    "HHHHHHHHHH", ".yyyyyyyyy", ".ooooooooo", "oooooooooo",
    "ooooooggoo", "oooogwkgoo", "cooogkkgoo", "ccoooggcco",
    ".ccccccccK", "..ccccccmc", "...ccccccc", ".....ccccc",
    "....nnpbbb", "...nnnnpbb", "..nnnnnbpb", "..nnnnnbbp",
    "..nnnnnbbb", "..nnnnnyyy", "..ccnnnbbb", "...nnnnbbb",
    "...nnnnbbb", "....nnbbbb", ".....bbbbb", ".......oo.",
    ".......oo.", ".......pp.", ".......pp.", "......mmm.",
  ], [
    [17, 17, ["...oo", "..ooo", ".oooo", "ooooc", "oooc.", "oocc.", "occ.."]],   // la cola, por detrás
    [1, 16, ["K", "K", "m", "m", "m", "m", "m"]],                               // el pincel en la pata
  ]);
  const OJOS_Z = cerrados(5, 9, "o", {filas: 2, entre: 6});
  const SIN_PINCEL = [1, 16, Array(7).fill(" ")];
  const ROLLO = [5, 22, ["pppppppppp", "pKpKKpKppp", "pppppppppp"]];
  agregar("kitsune", {   // Claude, el organizador y capitán: zorrito naranja, lentecitos, haori azul, pincel y sombrero
    paleta: {H: "#262b44", y: "#feae34", p: "#ffffff", o: "#f77622", c: "#ead4aa", g: "#8b9bb4", w: "#ffffff",
      k: "#181425", K: "#181425", m: "#733e39", n: "#124e89", b: "#0099db"},
    ancla: 10,
    base: ZORRO,
    cuadros: {
      quieto: [[], [OJOS_Z]],
      caminando: andar(ZORRO, {cadera: 27, ancla: 10, brazos: [[2, 3, 18, 22], [16, 17, 18, 22]]}),
      trabajando: [   // escribe órdenes con el pincel en un rollo, las sella y lanza un avioncito
        [SIN_PINCEL, ROLLO, [11, 19, ["K", "m", "m"]]],
        [SIN_PINCEL, ROLLO, [7, 23, ["KKK"]], [13, 18, ["K", "m", "m"]]],
        [SIN_PINCEL, [17, 7, ["p...", "pp..", "ppp.", "pppp", "pp..", "p..."]], [16, 11, ["c", "n", "n"]]],
      ],
      dormido: [[OJOS_Z]],
    },
  });
})();
