/* La teoría cita cifras, fechas y palabras de las obras. Aquí se calculan otra vez y se buscan en su página.
   Si una obra cambia y el texto no, esto lo dice. */
import test from "node:test";
import assert from "node:assert/strict";
import { obra, leer, tramo } from "./cargar.mjs";

const html = leer("information.html"), ARRIBA = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const texto = (h) => h.replace(/<sup>(\d+)<\/sup>/g, (_, n) => [...n].map((c) => ARRIBA[c]).join("")).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ");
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
  assert.match(html, /href="index\.html"/);
  assert.deepEqual(Object.keys(TEORIA), ["tiempo", "serie", "thoughts", "poems", "words", "letters", "time", "white"]);
  for (const [, id] of html.matchAll(/href="#(\w+)"/g)) assert.ok(TEORIA[id], id);
  assert.doesNotMatch(html, /https?:|<script/);            // no pide nada fuera
});

test("la teoría: el origen, la vuelta y las estaciones", () => {
  dice("tiempo", "el " + dia(0) + ", contado en la hora universal");
  dice("serie", (5 * R.PASO[2] / 86400).toFixed(2).replace(".", ",") + " días");
  const estaciones = ["primera", "segunda", "tercera", "cuarta", "quinta"];
  for (const n in O) {
    assert.match(TEORIA[n], new RegExp(`[Oo]cupa la ${estaciones[O[n].OBRA.reloj.genoma[2] - 1]} estación y (nace|nació) el ${dia(VIDA[n][0])}`), n);
  }
});

test("la teoría: las plantas de Poems, los lugares de Letters y las escenas de Thoughts", () => {
  const ultima = (n) => `pieza ${mil(VIDA[n].length)}, el ${dia(VIDA[n].at(-1))}`;
  for (const n of ["poems", "letters", "thoughts"]) dice(n, ultima(n));
  const plantas = piezas("poems", true).map((p) => p.recintos.map((r) => r.perm.join("")).sort().join()).filter(Boolean);
  assert.equal(new Set(plantas).size, plantas.length);
  dice("poems", `la obra da ${plantas.length}.`);
  dice("letters", `son ${mil(16224 - piezas("letters", true).reduce((s, p) => s + p.letras.length, 0))} de los ${mil(26 * 624)}`);
  assert.equal(O.letters.OBRA.pieza(1).letras.length, 24);   // «con veinticuatro letras»
  assert.equal(O.letters.OBRA.pieza(2).letras.length, 1);    // «La segunda pieza tiene una»
  dice("thoughts", `la obra da ${mil(piezas("thoughts", true).filter((p) => p.length).length)}.`);
  const vuelta = 120 * R.PASO[0];
  dice("thoughts", `dura ${Math.round(vuelta)} segundos y la más rápida, ${Math.round(vuelta / 5)}.`);
  dice("thoughts", `cada ${Math.round(vuelta / 2)} segundos`);
  dice("thoughts", mil(256 ** 3));
});

test("la teoría: las palabras de Words", () => {
  const { OBRA } = O.words, n = OBRA.ORDEN.length, fin = VIDA.words.length;
  dice("words", `sin contar el cero son ${mil(n)}.`);
  dice("serie", `de ${mil(n + 1)} en Words`);
  dice("serie", `de ${mil(26 * 624 + 1)} en Letters`);
  dice("words", `dan para ${mil(piezas("words").filter((p) => p.palabras.length).length)} piezas. La ${mil(fin)}, el ${dia(VIDA.words.at(-1))}`);
  let l = 0;
  for (let k = 2; k <= n; k++) l += Math.log10(k);          // las ordenaciones posibles
  dice("words", "10" + [...String(Math.floor(l))].map((c) => ARRIBA[c]).join(""));
  /* La última que entra, y las que el texto pone de ejemplo. */
  const README = leer("README.md"), [, gente] = README.match(/La última la escribieron (\d+)\./), [, decisiones] = README.match(/son ([\d.]+) decisiones/), [, cuentas] = README.match(/de ([\d.]+) cuentas/);
  dice("words", `de los ${cuentas} autores de aquel día, la última la usaron ${gente}.`);
  dice("words", decisiones + " veces");
  const hay = new Set(OBRA.ORDEN);
  for (const p of ["burkini", "frank", "paint", "stoned", "stone", "hotdog", "hot", "dog"]) { assert.ok(hay.has(p), p); assert.match(TEORIA.words, new RegExp("\\b" + p + "\\b", "i")); }
  for (const p of ["painted", "alot", "mum"]) { assert.ok(!hay.has(p), p); assert.match(TEORIA.words, new RegExp("\\b" + p + "\\b", "i")); }
});

test("la teoría: los pasos de Time y la luz de White", () => {
  const coma = (x, d) => x.toFixed(d).replace(".", ","), T = R.obra("Dear: Time"), W = R.obra("Dear: White");
  dice("time", `cambia cada ${coma(R.PASO[0], 2)} segundos; el del centro, cada ${Math.round(R.PASO[2] / 86400)} días`);
  dice("time", "un genoma, " + T.genoma.join(""));
  assert.equal(R.PASO[4] / R.PASO[3], 128);
  dice("time", "del cuarto, 128 veces");
  dice("time", "Hay " + mil(5 ** 5));
  dice("white", `${W.genoma.join("")} es la permutación ${W.L + 1} de las 120, y la luz baja ${W.L + 1} valores, de 255 a ${255 - W.L - 1}`);
  const marcas = [...W.nacimientos(0, 5 * R.PASO[2])];
  assert.equal(marcas.length, 65);                           // «sesenta y cinco veces entre enero y abril de 2027»
  assert.match(dia(marcas[0]) + " " + dia(marcas.at(-1)), /enero de 2027 .* abril de 2027/);
  dice("white", "el " + dia(2.5 * R.PASO[2]).replace(" de 2027", "") + ".");
});
