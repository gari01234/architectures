/* ══════════════════════════════════════════════════════════════════════
   LA PANTALLA

   Lo que comparten las siete obras: la salida, la pantalla completa, el paso de una a otra,
   el gesto, el admin y el puntero.
   ══════════════════════════════════════════════════════════════════════ */
const PANTALLA = (function () {
  "use strict";
  const d = document, raiz = d.documentElement, enMarco = window.top !== window.self;   // dentro de otra página

  /* ── La salida ── Una línea, abajo a la derecha: lleva a la portada de la serie. Dentro
     de otra página no se ofrece: la portada se abriría en el marco. */
  if (!enMarco) {
    const a = d.createElement("a");
    a.id = "salida"; a.href = "index.html"; a.setAttribute("aria-label", "Dear: Architectures");
    a.innerHTML = '<svg viewBox="0 0 20 1" fill="currentColor"><path d="M0 0h20v1H0z"/></svg>';
    d.body.appendChild(a);
  }

  /* ── Pantalla completa ── Solo se ofrece donde el navegador la permite. En
     iPhone no existe: allí la vía es "Añadir a pantalla de inicio". */
  const completa = function () { return d.fullscreenElement || d.webkitFullscreenElement; };
  if (d.fullscreenEnabled || d.webkitFullscreenEnabled) {
    const b = d.createElement("button");
    b.id = "pantalla"; b.type = "button"; b.setAttribute("aria-label", "fullscreen");
    b.innerHTML = '<svg viewBox="0 0 13 13" fill="none" stroke="currentColor"><path d="M.5 4V.5H4M9 .5h3.5V4M12.5 9v3.5H9M4 12.5H.5V9"/></svg>';
    b.addEventListener("click", function () {
      if (completa()) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else (raiz.requestFullscreen || raiz.webkitRequestFullscreen).call(raiz);
    });
    d.body.appendChild(b);
    ["fullscreenchange", "webkitfullscreenchange"].forEach(function (e) {
      d.addEventListener(e, function () { raiz.classList.toggle("sola", !!completa()); });
    });
  }

  /* ── De una obra a otra ── En el orden de la portada, que es el de las estaciones, y en
     redondo, como cuenta una manecilla: tras la última, la primera. Dentro de otra página la
     obra se queda, porque allí el gesto es de esa página; en pantalla completa también,
     porque al cambiar de obra el navegador saldría de ella. */
  const OBRAS = ["dear_poems", "dear_words", "dear_color", "Dear_White", "dear_letters", "dear_thoughts", "dear_time"];
  const esta = OBRAS.indexOf(location.pathname.split("/").pop().replace(/\.html$/, ""));
  const otra = enMarco || esta < 0 ? null : function (n) {
    if (!completa()) location.href = OBRAS[(esta + n + OBRAS.length) % OBRAS.length] + ".html";
  };

  /* ── El gesto ── De lado, otra pieza; de abajo arriba, otra obra. Hacia la izquierda o hacia
     arriba, la siguiente; hacia la derecha o hacia abajo, la anterior. Con un dedo, arrastrando
     con el ratón, con dos dedos en el panel táctil, con la rueda o con las flechas. Un gesto,
     un paso. No cuenta el que empieza en un botón o en el panel, ni el que empieza en el borde
     de la pantalla, que es del teléfono.
     Cada obra dice lo suyo: `pieza`, cómo se pasa de pieza, si las tiene; `libre`, si deja ese
     lugar: en Thoughts, el cubo se toca para girarlo; `rueda`, si la usa ella: allí acerca. */
  const obra = { pieza: null, libre: function () { return true; }, rueda: false };
  function mover(eje, n) {
    const f = eje ? otra : obra.pieza;
    if (f) f(n);
  }
  const dentro = function (e, que) { return !!(e.target.closest && e.target.closest(que)); };
  const ajeno = function (e) { return dentro(e, "button, a, select, input, #panel"); };
  let desde = null;
  function empezar(e, x, y) { desde = !ajeno(e) && obra.libre(x, y) ? [x, y] : null; }
  function acabar(x, y) {
    const a = desde;
    desde = null;
    if (!a) return;
    const v = [x - a[0], y - a[1]], eje = Math.abs(v[0]) > Math.abs(v[1]) ? 0 : 1;
    if (Math.abs(v[eje]) >= 40 && Math.abs(v[eje]) > 1.5 * Math.abs(v[1 - eje])) mover(eje, v[eje] < 0 ? 1 : -1);
  }
  const oir = function (tipo, f, activo) { window.addEventListener(tipo, f, { capture: true, passive: !activo }); };
  oir("touchstart", function (e) {
    const t = e.touches[0], ampliada = window.visualViewport && window.visualViewport.scale > 1.01;
    if (e.touches.length === 1) empezar(e, t.clientX, t.clientY);
    if (e.touches.length > 1 || ampliada || t.clientX < 24 || t.clientX > window.innerWidth - 24) desde = null;
  });
  /* La página no se desplaza: arrastrarla hacia abajo es un gesto, y el navegador no la recarga. */
  oir("touchmove", function (e) { if (otra && desde && e.cancelable) e.preventDefault(); }, true);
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
     crecer. Los que llegan de arriba abajo recién abierta la página son la cola del gesto que
     la abrió. */
  let suma = [0, 0], antes = -1, pico = 0, valle = 0, dado = false;
  oir("wheel", function (e) {
    const eje = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? 0 : 1;
    if (ajeno(e) || e.ctrlKey || !(eje ? otra && !obra.rueda : obra.pieza)) return;
    e.preventDefault();                                     // si no, el navegador vuelve a la página anterior
    e.stopPropagation();
    const paso = (eje ? e.deltaY : e.deltaX) * (e.deltaMode ? 20 : 1), fuerza = Math.abs(paso);
    if (antes < 0 || e.timeStamp - antes > 150 || dado && valle < pico / 2 && fuerza > 2 * valle + 10) {
      dado = antes < 0 && eje === 1 && e.timeStamp < 1500;
      suma = [0, 0]; pico = 0;
    }
    antes = e.timeStamp;
    pico = Math.max(pico, fuerza);
    valle = fuerza === pico ? fuerza : Math.min(valle, fuerza);
    suma[eje] += paso;
    if (!dado && Math.abs(suma[eje]) >= 40) { dado = true; mover(eje, suma[eje] > 0 ? 1 : -1); }
  }, true);
  d.addEventListener("keydown", function (e) {
    const t = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [1, -1], ArrowDown: [1, 1] }[e.key];
    if (!t || e.altKey || e.ctrlKey || e.metaKey || dentro(e, "input, select, textarea")) return;
    if (t[0] && (e.repeat || dentro(e, "#panel"))) return;   // una tecla que se queda pulsada no recorre la serie
    mover(t[0], t[1]);
  });

  /* ── Admin ── El panel de las obras, Show UI, no se ofrece a quien mira. Se abre al escribir un
     número, y al escribirlo otra vez se va. En el ordenador se escribe sin más, con la página
     delante. En un teléfono no hay teclado si nada lo pide: lo pide la esquina de arriba a la
     izquierda, donde no se ve nada. Vale mientras dure la pestaña, también al pasar de una obra a
     otra. El número no está aquí, sino lo que el motor da con él. No es una cerradura, porque
     el código es público, pero el panel tampoco guarda nada que cerrar. */
  const HUELLA = 1668050585;
  function probar(escrito) {
    if (Math.floor(RELOJ.desde(escrito)() * 4294967296) !== HUELLA) return false;
    const si = raiz.classList.toggle("admin"), mostrar = d.getElementById("mostrar");
    if (!enMarco) window.name = si ? String(HUELLA) : "";
    if (mostrar && d.body.classList.contains("ui") !== si) mostrar.click();
    return true;
  }
  if (!enMarco && window.name === String(HUELLA)) raiz.classList.add("admin");
  let escrito = "";
  d.addEventListener("keydown", function (e) {
    if (!/^\d$/.test(e.key) || e.repeat || e.altKey || e.ctrlKey || e.metaKey || dentro(e, "input, select, textarea")) return;
    escrito = (escrito + e.key).slice(-6);
    if (probar(escrito)) escrito = "";
  });
  const campo = d.createElement("input");
  campo.id = "numero"; campo.inputMode = "numeric"; campo.autocomplete = "off"; campo.tabIndex = -1; campo.setAttribute("aria-hidden", "true");
  campo.addEventListener("input", function () { if (probar(campo.value.slice(-6))) campo.blur(); });
  campo.addEventListener("blur", function () { campo.value = ""; });
  d.body.appendChild(campo);

  /* ── Reposo ── Tres segundos sin mover el puntero ni tocar, o fuera de la
     ventana, y el puntero desaparece; en Color, en White y en Time, también los botones. Donde la
     obra lleva su propio puntero (#punto), lo sigue. */
  const punto = d.getElementById("punto");
  let reposo = 0;
  function ocultar() { raiz.classList.add("quieto"); }
  function despertar() {
    raiz.classList.remove("quieto");
    clearTimeout(reposo);
    reposo = setTimeout(ocultar, 3000);
  }
  window.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    if (punto) { punto.style.left = e.clientX + "px"; punto.style.top = e.clientY + "px"; }
    despertar();
  });
  window.addEventListener("pointerdown", despertar);
  raiz.addEventListener("mouseleave", ocultar);
  despertar();

  /* Un botón pulsado con el puntero no se queda marcado. */
  d.addEventListener("click", function (e) { if (e.detail && d.activeElement && d.activeElement.tagName === "BUTTON") d.activeElement.blur(); });

  return obra;
})();
