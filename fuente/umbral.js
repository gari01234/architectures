/* ══════════════════════════════════════════════════════════════════════
   EL UMBRAL

   Lo que rodea a la obra y no es la obra: qué pieza se ve, las flechas, el
   título, el enlace a la serie. Hacia atrás se recorre todo lo nacido; hacia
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
