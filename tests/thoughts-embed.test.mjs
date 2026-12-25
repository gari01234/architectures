/* Thoughts dentro de otra página (MINDS la abre en un marco con ?hide=1) y su giro.
   El giro sale del reloj por decisión del autor, 23 de diciembre de 2026: la escena no
   arranca al entrar, está donde está. Sustituye a la rotación por fotograma. Se cuenta desde
   que nace la pieza, y los colores no se cambian por la dirección: 25 de diciembre. */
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
  assert.match(html, /m\.rotation\.y = paralelos \? 0 : OBRA\.angulo\(m\.userData\.perm, s\)/);
  assert.match(html, /const s = RELOJ\.segundos\(Date\.now\(\)\) - nacida;/);
  assert.match(html, /nacida = RELOJ\.segundos\(p\.ms\)/);
  assert.doesNotMatch(html, /rotation\.y\s*[+-]=/);
});

test("la dirección no cambia los colores: con otro enlace se ve la misma escena", () => {
  assert.deepEqual([...html.matchAll(/\.get\("(\w+)"\)/g)].map((m) => m[1]), ["view"]);
});
