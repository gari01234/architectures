/* ══════════════════════════════════════════════════════════════════════
   EL UMBRAL

   Lo que rodea a la obra y no es la obra: qué pieza se ve, las flechas, deslizar,
   el título, el enlace a la serie. Hacia atrás se recorre todo lo nacido; hacia
   adelante, nada.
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
  const flechas = crear("nav", "flechas",
    '<button type="button" aria-label="previous piece">&#8249;</button>' +
    '<button type="button" aria-label="next piece">&#8250;</button>');
  const atras = flechas.children[0], adelante = flechas.children[1];

  /* ── Qué pieza se ve ── Se entra siempre en la vigente. */
  let piezas = reloj.piezas(Date.now());
  let proxima = reloj.proxima(Date.now());
  let aqui = piezas.length - 1;

  function marcar() {
    const p = piezas[aqui];
    titulo.textContent = document.title = obra.titulo + " — piece " + String(p.n).replace(/^-/, "−") +
      (p.n < 0 ? " (prenatal)" : "") + " · " + RELOJ.fecha(p.ms).texto;
    atras.classList.toggle("fin", aqui === 0);
    adelante.classList.toggle("fin", aqui === piezas.length - 1);
  }
  function ver(i) {
    aqui = Math.max(0, Math.min(piezas.length - 1, i));
    marcar();
    obra.mostrar(piezas[aqui], piezas[aqui + 1] || null);
  }
  function mover(d) { if (piezas[aqui + d]) ver(aqui + d); }

  atras.addEventListener("click", function () { mover(-1); });
  adelante.addEventListener("click", function () { mover(1); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" || e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || "")) return;
    mover(e.key === "ArrowRight" ? 1 : -1);
  });

  /* ── Deslizar ── Hacia la izquierda, la pieza siguiente; hacia la derecha, la anterior.
     Con un dedo, arrastrando con el ratón o con dos dedos en el panel táctil. Un gesto, una
     pieza. No cuenta el que empieza en un botón o en el panel, ni el que empieza en el borde
     de la pantalla, que es del teléfono. `libre` dice si la obra deja ese lugar: en Thoughts,
     el cubo se toca para girarlo. */
  const libre = obra.libre || function () { return true; };
  const ajeno = function (e) { return !!(e.target.closest && e.target.closest("button, a, select, input, #panel")); };
  let desde = null;
  function empezar(e, x, y) { desde = !ajeno(e) && libre(x, y) ? { x: x, y: y } : null; }
  function acabar(x, y) {
    const a = desde;
    desde = null;
    if (a && Math.abs(x - a.x) >= 40 && Math.abs(x - a.x) > 1.5 * Math.abs(y - a.y)) mover(x < a.x ? 1 : -1);
  }
  const oir = function (tipo, f, activo) { window.addEventListener(tipo, f, { capture: true, passive: !activo }); };
  oir("touchstart", function (e) {
    const t = e.touches[0], ampliada = window.visualViewport && window.visualViewport.scale > 1.01;
    if (e.touches.length === 1) empezar(e, t.clientX, t.clientY);
    if (e.touches.length > 1 || ampliada || t.clientX < 24 || t.clientX > window.innerWidth - 24) desde = null;
  });
  oir("touchend", function (e) { if (!e.touches.length) acabar(e.changedTouches[0].clientX, e.changedTouches[0].clientY); });
  oir("touchcancel", function () { desde = null; });
  oir("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    empezar(e, e.clientX, e.clientY);
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) desde = null;
  });
  oir("pointerup", function (e) { if (e.pointerType === "mouse") acabar(e.clientX, e.clientY); });
  /* El panel táctil no avisa de que se levantan los dedos: sigue mandando impulsos, cada vez
     más débiles. El gesto siguiente empieza cuando callan o cuando, ya en bajada, vuelven a
     crecer. */
  let suma = 0, antes = 0, pico = 0, valle = 0, dado = false;
  oir("wheel", function (e) {
    if (ajeno(e) || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();                                     // si no, el navegador vuelve a la página anterior
    e.stopPropagation();
    const d = e.deltaX * (e.deltaMode ? 20 : 1), fuerza = Math.abs(d);
    if (e.timeStamp - antes > 150 || dado && valle < pico / 2 && fuerza > 2 * valle + 10) { suma = pico = 0; dado = false; }
    antes = e.timeStamp;
    pico = Math.max(pico, fuerza);
    valle = fuerza === pico ? fuerza : Math.min(valle, fuerza);
    suma += d;
    if (!dado && Math.abs(suma) >= 40) { dado = true; mover(suma > 0 ? 1 : -1); }
  }, true);

  /* ── Nacimientos con la página abierta ── Quien mira la última pieza pasa a la
     nueva; quien recorre las anteriores no se mueve. */
  setInterval(function () {
    if (Date.now() < proxima + 20) return;
    const n = piezas[aqui].n, enLaUltima = aqui === piezas.length - 1;
    piezas = reloj.piezas(Date.now());
    proxima = reloj.proxima(Date.now());
    const i = piezas.findIndex(function (p) { return p.n === n; });
    if (enLaUltima || i < 0) ver(piezas.length - 1);
    else { aqui = i; marcar(); }
  }, 1000);

  ver(aqui);
  return { ver: ver, mover: mover, redibujar: function () { ver(aqui); }, pieza: function () { return piezas[aqui]; } };
}
