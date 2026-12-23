/* ══════════════════════════════════════════════════════════════════════
   LA PANTALLA

   Pantalla completa y puntero: lo único que comparten las seis obras.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  const d = document, raiz = d.documentElement;

  /* ── Pantalla completa ── Solo se ofrece donde el navegador la permite. En
     iPhone no existe: allí la vía es "Añadir a pantalla de inicio". */
  if (d.fullscreenEnabled || d.webkitFullscreenEnabled) {
    const activa = function () { return d.fullscreenElement || d.webkitFullscreenElement; };
    const b = d.createElement("button");
    b.id = "pantalla"; b.type = "button"; b.setAttribute("aria-label", "fullscreen");
    b.innerHTML = '<svg viewBox="0 0 13 13" fill="none" stroke="currentColor"><path d="M.5 4V.5H4M9 .5h3.5V4M12.5 9v3.5H9M4 12.5H.5V9"/></svg>';
    b.addEventListener("click", function () {
      if (activa()) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else (raiz.requestFullscreen || raiz.webkitRequestFullscreen).call(raiz);
    });
    d.body.appendChild(b);
    ["fullscreenchange", "webkitfullscreenchange"].forEach(function (e) {
      d.addEventListener(e, function () { raiz.classList.toggle("sola", !!activa()); });
    });
  }

  /* ── Puntero ── Donde la obra lleva el suyo (#punto), lo sigue. Desaparece tras
     tres segundos quieto y al salir de la ventana: nada queda encima de la obra. */
  const punto = d.getElementById("punto");
  let reposo = 0;
  function ocultar() { raiz.classList.add("quieto"); }
  window.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    if (punto) { punto.style.left = e.clientX + "px"; punto.style.top = e.clientY + "px"; }
    raiz.classList.remove("quieto");
    clearTimeout(reposo);
    reposo = setTimeout(ocultar, 3000);
  });
  raiz.addEventListener("mouseleave", ocultar);
  if (punto) ocultar();

  /* Un botón pulsado con el puntero no se queda marcado. */
  d.addEventListener("click", function (e) { if (e.detail && d.activeElement && d.activeElement.tagName === "BUTTON") d.activeElement.blur(); });
})();
