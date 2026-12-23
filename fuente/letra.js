/* ══════════════════════════════════════════════════════════════════════
   LA LETRA

   La composición no se mide en la pantalla. El ancho de cada mayúscula es una
   constante de la obra (milésimas del cuerpo, Futura Bold) y con ella se
   calculan las posiciones: son las mismas en cualquier aparato.

   Al dibujar, la letra instalada se ajusta a esa medida: su altura a la de la
   tabla, y cada letra al centro de su celda. Donde no hay Futura se usa una
   equivalente, incluida aquí: derivada de Jost* (© The Jost Project Authors,
   SIL Open Font License 1.1; véase licencias/).
   ══════════════════════════════════════════════════════════════════════ */
const LETRA = (function () {
  "use strict";
  const ANCHO = {
    A: 803, B: 694, C: 662, D: 785, E: 573, F: 542, G: 885, H: 829, I: 354,
    J: 530, K: 808, L: 529, M: 1038, N: 900, O: 934, P: 672, Q: 946, R: 702,
    S: 646, T: 543, U: 826, V: 787, W: 1129, X: 805, Y: 724, Z: 728
  };
  const ENTRE = 60;       // espacio entre letras
  const CAJA = 1319;      // alto de la caja de un renglón
  const ALTURA = 754;     // altura de la mayúscula
  const BASE = 267;       // línea de base, bajo el centro de la caja

  const PILA = 'Futura, "Futura PT", "Dear Mayuscula", sans-serif';
  const RESERVA = "url(data:font/woff2;base64,/*RESERVA*/)";
  const SVG = "http://www.w3.org/2000/svg";

  /* Ancho de una palabra y alto de su caja, en veces el cuerpo. */
  function ancho(texto) {
    let w = -ENTRE;
    for (const c of texto) w += ANCHO[c] + ENTRE;
    return w / 1000;
  }

  /* La letra instalada: su altura y sus avances reales, medidos una vez. */
  let real = null;
  function medir() {
    const c = document.createElement("canvas").getContext("2d");
    c.font = "700 1000px " + PILA;
    const k = ALTURA / (c.measureText("H").actualBoundingBoxAscent || ALTURA);
    real = { k: k, avance: {} };
    for (const l in ANCHO) real.avance[l] = c.measureText(l).width * k;
  }

  /* Escribe una palabra en mayúsculas con el centro de su caja en (cx, cy). */
  function escribir(svg, texto, cx, cy, cuerpo) {
    if (!real) medir();
    let x = -ancho(texto) * 500;
    const xs = [];
    for (const c of texto) {
      xs.push((cx + (x + (ANCHO[c] - real.avance[c]) / 2) * cuerpo / 1000).toFixed(3));
      x += ANCHO[c] + ENTRE;
    }
    const t = document.createElementNS(SVG, "text");
    t.setAttribute("x", xs.join(" "));
    t.setAttribute("y", (cy + BASE * cuerpo / 1000).toFixed(3));
    t.setAttribute("font-family", PILA);
    t.setAttribute("font-weight", "700");
    t.setAttribute("font-size", (cuerpo * real.k).toFixed(3));
    t.setAttribute("fill", "#000000");
    t.textContent = texto;
    svg.appendChild(t);
    return t;
  }

  /* Lo mismo, con el centro de las mayúsculas en (x, y): lo que se ve, no su caja. */
  function centrar(svg, texto, x, y, cuerpo) { return escribir(svg, texto, x, y + (ALTURA / 2 - BASE) * cuerpo / 1000, cuerpo); }

  /* La reserva se carga desde el propio archivo; al estar lista, se redibuja. */
  function alEstarLista(redibujar) {
    if (typeof FontFace === "undefined") return;
    new FontFace("Dear Mayuscula", RESERVA, { weight: "700" }).load().then(function (f) {
      document.fonts.add(f);
      real = null;
      redibujar();
    }, function () {});
  }

  return { ancho: ancho, altura: ALTURA / 1000, escribir: escribir, centrar: centrar, alEstarLista: alEstarLista, PILA: PILA, RESERVA: RESERVA };
})();
