/* La teoría cita cifras, fechas y palabras de las obras. Aquí se calculan otra vez y se buscan en su página.
   Si una obra cambia y el texto no, esto lo dice. */
import test from "node:test";
import assert from "node:assert/strict";
import { obra, leer, tramo } from "./cargar.mjs";

const html = leer("information.html");
const texto = (h) => h.replace(/<sup>(\d+)<\/sup>/g, "$1").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const TEORIA = Object.fromEntries([...html.matchAll(/<section id="(\w+)">([\s\S]*?)<\/section>/g)].map((m) => [m[1], texto(m[2])]));
const dice = (seccion, frase) => assert.ok(TEORIA[seccion].includes(frase), seccion + " no dice: " + frase);

const MES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" ");
const mil = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".");
const O = Object.fromEntries(["poems", "words", "letters", "thoughts"].map((n) => [n, obra("dear_" + n + ".html")])), R = O.poems.RELOJ;
const dia = (s) => { const f = R.fecha(R.ORIGEN + s * 1000); return `${f.dia} de ${MES[f.mes - 1]} de ${f.anio}`; };
const VIDA = Object.fromEntries(Object.entries(O).map(([n, o]) => [n, [...o.OBRA.reloj.nacimientos(0, Infinity)]]));
/* Lo que hay en cada pieza, también en las prenatales que cuentan para la ley. */
const piezas = (n, prenatales) => [...(prenatales ? tramo(-O[n].OBRA.reloj.prenatales().length, -1) : []), ...tramo(1, VIDA[n].length)].map((k) => O[n].OBRA.pieza(k));

test("la teoría está enlazada desde la portada, y vuelve a ella", () => {
  assert.match(leer("index.html"), /<a class="info" href="information\.html">Information<\/a>/);
  assert.match(html, /<a href="index\.html">/);
  const portada = [...leer("index.html").matchAll(/<a href="[Dd]ear_(\w+)\.html">/g)].map((m) => m[1].toLowerCase());
  assert.deepEqual(Object.keys(TEORIA), ["tiempo", "serie", ...portada]);                  // las obras, en el orden de la portada
  assert.deepEqual([...html.matchAll(/<a class="\w+" href="#(\w+)"/g)].map((m) => m[1]), Object.keys(TEORIA));
  assert.doesNotMatch(html, /https?:|<script/);                                            // no pide nada fuera
  assert.doesNotMatch(html, /==|<mark/);                                                   // ni lleva marcas de una propuesta
});

test("la teoría: el origen, la vuelta, las estaciones y las fechas de cada obra", () => {
  dice("tiempo", "el " + dia(0) + ", contado en la hora universal");
  dice("tiempo", `los ${Math.floor(5 * R.PASO[2] / 86400)} días que tarda en dar la vuelta la manecilla más lenta`);
  assert.equal(Math.max(...R.PASO), R.PASO[2]);
  const estaciones = ["primera", "segunda", "tercera", "cuarta", "quinta"];
  for (const n in O) {
    assert.match(TEORIA[n], new RegExp(`[Oo]cupa la ${estaciones[O[n].OBRA.reloj.genoma[2] - 1]} estación\\. (Nace|Nació) el ${dia(VIDA[n][0])} y termina el ${dia(VIDA[n].at(-1))}, en`), n);
  }
  const W = R.obra("Dear: White");                                                         // en la suya, el reloj marca su genoma y no nace nada
  assert.match(TEORIA.white, new RegExp(`ocupa la ${estaciones[W.genoma[2] - 1]} estación`));
  assert.ok([...W.nacimientos(0, 5 * R.PASO[2])].length > 0);
});

test("la teoría: lo que dice de Poems, de Letters y de Thoughts", () => {
  const P = O.poems.OBRA, poemas = R.P120.map((p) => P.poema(p).map((t) => t.toLowerCase()));
  assert.equal(new Set(poemas.map(String)).size, 120);                                     // «los ciento veinte poemas»
  assert.ok(poemas.every((p) => p.length === 5 && p.filter((t) => !t).length === 1));      // «uno de los cinco renglones […] está vacío»
  for (const t of ["bone", "fold"]) assert.ok(poemas.some((p) => p.includes("kitchen") && p.includes(t)), t);
  const letras = piezas("letters", true).map((p) => p.letras.map((l) => l.texto));
  assert.ok(letras.every((l) => new Set(l).size === l.length && l.length < 26));           // «nunca están las veintiséis a la vez»
  const T = O.thoughts.OBRA;
  assert.equal(T.LADO, 30); dice("thoughts", "su total es siempre 30");
  assert.ok(R.P120.every((p) => p.reduce((s, c, i) => s + c + p[(i + 1) % 5], 0) === T.LADO));
  assert.equal(T.LECTURAS.length, 120); dice("thoughts", "ciento veinte apariciones");
});

test("la teoría: las palabras de Words", () => {
  dice("words", `El recinto le da uno, ${mil(O.words.OBRA.ORDEN.length)}.`);
  dice("words", "el 22 de junio de 2022");
});

test("la teoría: los pasos de Time y la luz de White", () => {
  const coma = (x, d) => x.toFixed(d).replace(".", ","), W = obra("Dear_White.html").OBRA;
  dice("time", `cambia cada ${coma(R.PASO[0], 2)} segundos; el del centro, cada ${Math.round(R.PASO[2] / 86400)} días`);
  /* «ningún valor dura menos de 35 horas»: en una vuelta entera, minuto a minuto */
  let menos = Infinity, desde = null, v = W.luz(0);
  for (let s = 60; s < W.VUELTA; s += 60) if (W.luz(s) !== v) { if (desde !== null) menos = Math.min(menos, s - desde); desde = s; v = W.luz(s); }
  assert.equal(Math.floor(menos / 3600), 35); dice("white", "ningún valor dura menos de 35 horas");
});
