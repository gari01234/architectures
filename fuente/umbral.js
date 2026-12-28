/* ══════════════════════════════════════════════════════════════════════
   EL UMBRAL

   Lo que rodea a la obra y no es la obra: qué pieza se ve, el título, el enlace a la
   serie. De una pieza a otra se pasa deslizando o con las teclas. Hacia atrás se recorre
   todo lo nacido; hacia adelante, nada.
   ══════════════════════════════════════════════════════════════════════ */
function UMBRAL(obra) {
  "use strict";
  const reloj = obra.reloj;
  function crear(tipo, id, contenido, atributos) {
    const e = document.createElement(tipo);
    e.id = id;
    e.innerHTML = contenido;
    Object.assign(e, atributos || {});
    document.body.appendChild(e);
    return e;
  }

  const titulo = crear("header", "titulo", "");
  crear("a", "serie", "Dear: Architectures", { href: "index.html" });

  /* ── Qué pieza se ve ── La que da el reloj, al entrar y con la página abierta: la segunda
     manecilla más rápida pasa de una a otra. Quien desliza la cambia a mano, y vale hasta que
     el reloj da otra. */
  let piezas = [], proxima = 0, paso = NaN, aqui = 0;

  function marcar() {
    const p = piezas[aqui];
    titulo.textContent = document.title = obra.titulo + " — piece " + String(p.n).replace(/^-/, "−") +
      (p.n < 0 ? " (prenatal)" : "") + " · " + RELOJ.fecha(p.ms).texto;
  }
  function ver(i) {
    aqui = Math.max(0, Math.min(piezas.length - 1, i));
    marcar();
    obra.mostrar(piezas[aqui], piezas[aqui + 1] || null);
  }
  function mover(d) { if (piezas[aqui + d]) ver(aqui + d); }

  /* ── Deslizar ── Hacia la izquierda, la pieza siguiente; hacia la derecha, la anterior.
     El gesto lo reconoce la pantalla. */
  PANTALLA.pieza = mover;
  if (obra.libre) PANTALLA.libre = obra.libre;

  /* `quieta` dice si la obra está detenida o enseña algo hecho a mano, como puede estar
     Thoughts: entonces no cambia. */
  function dar() {
    const ahora = Date.now();
    if (RELOJ.pasos(ahora) === paso && ahora < proxima + 20) return;
    if (piezas.length && obra.quieta && obra.quieta()) return;
    piezas = reloj.piezas(ahora);
    proxima = reloj.proxima(ahora);
    paso = RELOJ.pasos(ahora);
    ver(reloj.vista(piezas, ahora));
  }
  setInterval(dar, 1000);

  dar();
  return { ver: ver, mover: mover, redibujar: function () { ver(aqui); }, pieza: function () { return piezas[aqui]; } };
}
