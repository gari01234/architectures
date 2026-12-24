/* Thoughts dentro de otra página (MINDS la abre en un marco con ?hide=1) y su giro.
   El giro sale del reloj por decisión del autor, 23 de diciembre de 2026: la escena no
   arranca al entrar, está donde está. Sustituye a la rotación por fotograma. */
import test from "node:test";
import assert from "node:assert/strict";
import { leer, obra } from "./cargar.mjs";

const html = leer("dear_thoughts.html");

test("se abre limpia: el panel nace cerrado y solo lo abre su botón", () => {
  assert.doesNotMatch(html, /<body[^>]*class="[^"]*\bui\b/);
  assert.equal((html.match(/classList\.(?:add|toggle)\("ui"/g) || []).length, 1);
  assert.match(html, /\$\("mostrar"\)\.addEventListener\("click"[\s\S]{0,120}classList\.toggle\("ui"\)/);
});

test("no necesita permisos del marco: ni almacenamiento, ni mensajes, ni cookies", () => {
  assert.doesNotMatch(html, /localStorage|sessionStorage|document\.cookie|postMessage/);
});

test("la biblioteca 3D va con la obra; la red es solo la reserva", () => {
  assert.match(html, /<script src="lib\/three-0\.128\.0\.min\.js">/);
  assert.match(html, /<script src="lib\/OrbitControls-0\.128\.0\.js">/);
  assert.match(leer("lib/three-0.128.0.min.js"), /Three\.js Authors/);
});

test("el ángulo se calcula en cada fotograma del instante, no se acumula", () => {
  assert.match(html, /m\.rotation\.y = OBRA\.angulo\(m\.userData\.perm, s\)/);
  assert.match(html, /const s = RELOJ\.segundos\(Date\.now\(\)\)/);
  assert.doesNotMatch(html, /rotation\.y\s*[+-]=/);
});

/* Desde el 23 de diciembre de 2026, por decisión del autor, las escenas no salen del
   generador sino de la curva del genoma: 120 permutaciones × 120 lecturas. */
test("la curva decide qué glifos conviven; el que no cabe espera", () => {
  assert.match(html, /CURVA\.fila\(14400, reloj\.prenatales\(\)\.length, viene, CURVA\.losQueCaben\(reloj\.phi/);
  assert.doesNotMatch(html, /RELOJ\.elegir|RELOJ\.desde/);
  const { OBRA } = obra("dear_thoughts.html");
  assert.equal(OBRA.LECTURAS.length, 120);
  assert.ok(OBRA.admisible([OBRA.glifo(0, 0)]));
});
