/* Carga las reglas de una obra sin navegador: el reloj, la curva, la letra y la obra. */
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

export const raiz = fileURLToPath(new URL("..", import.meta.url));
export const paginas = readdirSync(raiz).filter((f) => f.endsWith(".html"));
export const leer = (f) => readFileSync(raiz + f, "utf8");

export function obra(archivo) {
  const reglas = [...leer(archivo).matchAll(/<script (?:data-modulo="(?:reloj|curva|letra)\.js"|id="obra")>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  return vm.runInThisContext("(function () {" + reglas.join("\n") + "\n;return { OBRA: OBRA, RELOJ: RELOJ, CURVA: typeof CURVA === 'undefined' ? null : CURVA }; })()");
}

/* La letra, para medir aparte lo que mide la obra. */
export function letra(archivo) {
  return vm.runInThisContext("(function () {" + leer(archivo).match(/<script data-modulo="letra\.js">([\s\S]*?)<\/script>/)[1] + "\n;return { LETRA: LETRA }; })()");
}

/* La huella de una lista de piezas: cambia si cambia una sola letra, un color o
   una posición. No dice qué contiene: sirve también para lo que no ha nacido. */
export function huella(piezas) {
  const redondo = (_, v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v);
  return createHash("sha256").update(JSON.stringify(piezas, redondo)).digest("hex").slice(0, 32);
}
export const tramo = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const ver = {
  "dear_poems.html": (o, n) => { const p = o.pieza(n); return [p.recintos.map((r) => [r.x, r.y, r.w, r.h, o.poema(r.perm)]), p.puertas.map((d) => [d.vertical, d.muro, d.centro])]; },
  "dear_words.html": (o, n) => { const p = o.pieza(n); return [p.aberturas, p.palabras.map((c) => [c.texto, c.x, c.y])]; },
  "dear_color.html": (o, n) => o.pieza(n),
  "dear_letters.html": (o, n) => o.pieza(n).letras.map((c) => [c.texto, c.x, c.y]),
  "dear_thoughts.html": (o, n) => { const p = o.pieza(n); return [0, 57, 119].map((i) => { const e = o.escena(p, i); return [e.fondo, e.cubo, e.glifos.map((g) => [g.perm, g.x, g.y, g.z, g.alto, g.color])]; }); }
};
