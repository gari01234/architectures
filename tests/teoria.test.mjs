/* La teoría cita cifras, fechas y palabras de las obras. Aquí se calculan otra vez y se buscan en su página.
   Si una obra cambia y el texto no, esto lo dice. */
import test from "node:test";
import assert from "node:assert/strict";
import { obra, leer, paginas, tramo } from "./cargar.mjs";

const html = leer("information.html");
const texto = (h) => h.replace(/<\/?(?:em|b)>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const TEORIA = Object.fromEntries([...html.matchAll(/<section id="(\w+)"[^>]*>([\s\S]*?)<\/section>/g)].map((m) => [m[1], texto(m[2])]));
const dice = (seccion, frase) => assert.ok(TEORIA[seccion].includes(frase), seccion + " no dice: " + frase);

const MES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" ");
const mil = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, "."), coma = (x, d) => x.toFixed(d).replace(".", ",");
const PORTADA = [...leer("index.html").matchAll(/<a href="[Dd]ear_(\w+)\.html">/g)].map((m) => m[1].toLowerCase());
const O = Object.fromEntries(["poems", "words", "color", "letters", "thoughts"].map((n) => [n, obra("dear_" + n + ".html")])), R = O.poems.RELOJ;
const W = obra("Dear_White.html").OBRA, titulo = (n) => "Dear: " + n[0].toUpperCase() + n.slice(1);
const fecha = (s) => R.fecha(R.ORIGEN + s * 1000), dia = (s) => { const f = fecha(s); return `${f.dia} de ${MES[f.mes - 1]} de ${f.anio}`; };
/* Los nacimientos de cada obra, hasta el último. La de Color no se acaba sola: son 1.342.134 (dear.test.mjs). */
const VIDA = Object.fromEntries(Object.entries(O).map(([n, o]) => {
  const lista = []; for (const s of o.OBRA.reloj.nacimientos(0, Infinity)) { lista.push(s); if (n === "color" && lista.length === 1342134) break; }
  return [n, lista];
}));

test("la teoría: enlazada desde la portada, y vuelve a ella", () => {
  assert.match(leer("index.html"), /<h1><a href="information\.html">Architectures<\/a><\/h1>/);
  assert.match(html, /<a href="index\.html"><span class="autor">Edgar M\.I\.<\/span><span>Architectures<\/span><\/a>/);
  /* Diez afirmaciones, las obras en el orden de la portada y, al final, las hipótesis. */
  assert.deepEqual(Object.keys(TEORIA), [...tramo(1, 10).map((n) => "s" + n), ...PORTADA, "hipotesis"]);
  assert.deepEqual([...html.matchAll(/<a class="\w+" href="#(\w+)"/g)].map((m) => m[1]), ["titulo", ...PORTADA, "hipotesis"]);
  assert.match(html, /<h1 id="titulo">/);
  assert.doesNotMatch(html, /https?:|<script/);                                            // no pide nada fuera
  assert.doesNotMatch(html, /==|<mark|\{\w+\}|[Pp]ropuesta/);                              // ni lleva marcas de una propuesta
});

test("la teoría: la tabla, con el genoma, las fechas y la última pieza de cada obra", () => {
  const corta = (s) => { const f = fecha(s); return `${f.dia} ${MES[f.mes - 1].slice(0, 3)} ${f.anio}`; };
  const tabla = Object.fromEntries([...html.matchAll(/<tr><th scope="row">(\w+)<\/th><td class="g">(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)].map((m) => [m[1].toLowerCase(), m.slice(2)]));
  assert.deepEqual(Object.keys(tabla), PORTADA.filter((n) => n !== "time"));
  for (const n in tabla) {
    const [a, b, c, d, e] = R.obra(titulo(n)).genoma;
    assert.equal(tabla[n][0], `${a}${b}<b>${c}</b>${d}${e}`);
    assert.equal(tabla[n][1], VIDA[n] ? corta(VIDA[n][0]) + "<br>" + corta(VIDA[n].at(-1)) : "sin piezas");
  }
  const final = { poems: ["la hoja en blanco", (p) => [...p.recintos, ...p.puertas]], words: ["el recinto cerrado", (p) => [...p.palabras, ...p.aberturas.filter((v) => v !== null)]],
                  color: ["ningún color", (p) => p], letters: ["las columnas solas", (p) => p.letras], thoughts: ["el cubo solo", (p) => p] };
  for (const n in final) {
    assert.equal(tabla[n][2], final[n][0]);
    assert.equal(final[n][1](O[n].OBRA.pieza(VIDA[n].length)).length, 0, n);
  }
});

test("la teoría: seis estaciones ocupadas; la da la cifra central del genoma", () => {
  dice("s10", `una de las cinco partes en que la manecilla más lenta divide su vuelta de ${Math.floor(5 * R.PASO[2] / 86400)} días`);
  assert.equal(Math.max(...R.PASO), R.PASO[2]);
  dice("s10", "Seis obras ocupan una estación cada una"); dice("s10", "Time no ocupa ninguna");
  for (const n in VIDA) for (const s of VIDA[n].slice(0, 2000)) assert.equal(Math.floor((s + 0.01) / R.PASO[2]) % 5 + 1, R.obra(titulo(n)).genoma[2], n);
});

test("la teoría: el ritmo, los años y el comienzo", () => {
  const ANIO = 365.2425 * 86400, anios = (n) => (VIDA[n].at(-1) - VIDA[n][0]) / ANIO;
  let menos = Infinity, mas = 0;
  for (const n in VIDA) {
    assert.ok(Math.abs(VIDA[n].length / anios(n) - 29) < 1, n);
    for (let i = 1; i < VIDA[n].length; i++) { const x = VIDA[n][i] - VIDA[n][i - 1]; menos = Math.min(menos, x); mas = Math.max(mas, x); }
  }
  dice("s4", "unas veintinueve al año");
  assert.equal(Math.round(anios("words")), 43); dice("s4", "las palabras de un día miden cuarenta y tres; los colores de una pantalla, " + mil(anios("color")) + ".");
  assert.equal(Math.round(menos / 3600), 2); assert.ok(mas > ANIO); dice("s6", "pueden pasar dos horas o más de un año");
  dice("s6", "el " + dia(0) + ".");                                                        // que es el primero que da cinco lo comprueba dear.test.mjs
});

test("la teoría: el título decide", () => {
  assert.notDeepEqual(R.obra("Dear: Colors").genoma, R.obra("Dear: Color").genoma); dice("s5", "con una letra más, Dear: Color sería otra obra");
  assert.equal(paginas.filter((f) => leer(f).includes('<script data-modulo="curva.js">')).length, 4); dice("s5", "En cuatro obras es la ecuación de una curva");
});

test("la teoría: lo que dice de Poems, de Words, de Letters y de Thoughts", () => {
  const P = O.poems.OBRA, poemas = R.P120.map((p) => P.poema(p).map((t) => t.toLowerCase()));
  assert.equal(new Set(poemas.map(String)).size, 120); dice("poems", "Los ciento veinte poemas");
  assert.ok(poemas.every((p) => p.length === 5 && p.filter((t) => !t).length === 1)); dice("poems", "En cada uno hay un renglón vacío");
  assert.ok(poemas.some((p) => p.includes("kitchen") && p.includes("bone"))); dice("poems", "Kitchen aparece junto a bone");
  dice("words", `aquí tiene uno, ${mil(O.words.OBRA.ORDEN.length)}.`); dice("words", "el 22 de junio de 2022");
  const letras = VIDA.letters.map((_, i) => O.letters.OBRA.pieza(i + 1).letras.map((l) => l.texto));
  assert.ok(letras.every((l) => new Set(l).size === l.length && l.length < 26)); dice("letters", "nunca están las veintiséis a la vez");
  assert.match(leer("dear_letters.html"), /for \(let f = 0; f <= 5; f\+\+\) for \(let c = 0; c <= 5; c\+\+\) COLUMNAS\.push/); dice("letters", "treinta y seis columnas");
  const T = O.thoughts.OBRA;
  assert.equal(T.LADO, 30); dice("thoughts", "su total es siempre 30, lo que mide el lado del cubo");
  assert.ok(R.P120.every((p) => p.reduce((s, c, i) => s + c + p[(i + 1) % 5], 0) === T.LADO));
  assert.equal(T.LECTURAS.length, 120); dice("thoughts", "ciento veinte apariciones");
});

test("la teoría: lo que dice de Color", () => {
  const { OBRA } = O.color, G = OBRA.reloj, L = OBRA.LUCES.map((l) => l.length), mcd = (a, b) => (b ? mcd(b, a % b) : a);
  dice("color", "Son " + mil(2 ** 24) + ".");                                              // que están todos, y una vez, lo comprueba dear.test.mjs
  assert.equal(Math.round(OBRA.PARTE), 74); dice("color", "Cada uno tarda setenta y cuatro segundos");
  dice("color", `vueltas de ${L[0]}, ${L[1]} y ${L[2]} pasos, números sin divisores comunes`);
  assert.deepEqual([mcd(L[0], L[1]), mcd(L[1], L[2]), mcd(L[0], L[2])], [1, 1, 1]);
  /* El blanco: cuántos colores hay hasta él, en qué pieza cae y qué día nace. Allí la luz del centro no añade nada. */
  const blanco = (c) => c !== null && c !== undefined && c.every((v) => v === 255);
  let j = 0, n = 0;
  for (let k = 0; ; k++) { const c = OBRA.viene(k); if (c) j++; if (blanco(c)) break; }
  for (let q = j; q > 0; q -= G.phi(n)) n++;
  assert.ok(OBRA.pieza(n).some(blanco)); dice("color", "llega el " + dia(VIDA.color[n - 1]) + ".");
  assert.equal(Math.max(...tramo(0, 1000).map((i) => W.luz(i / 1000 * W.VUELTA))), 255);
});

test("la teoría: los pasos de Time y la luz de White", () => {
  dice("time", `El primero cambia cada ${coma(R.PASO[0], 2)} segundos; el del centro, cada ${Math.round(R.PASO[2] / 86400)} días.`);
  /* «Ningún valor dura menos de 35 horas»: en una vuelta entera, minuto a minuto */
  let menos = Infinity, desde = null, v = W.luz(0);
  for (let s = 60; s < W.VUELTA; s += 60) if (W.luz(s) !== v) { if (desde !== null) menos = Math.min(menos, s - desde); desde = s; v = W.luz(s); }
  dice("white", `Ningún valor dura menos de ${Math.floor(menos / 3600)} horas.`);
  assert.ok(Math.abs(W.VUELTA - 5 * R.PASO[2]) < 1); dice("white", "baja y vuelve en una vuelta de la manecilla más lenta");
  assert.ok([...R.obra("Dear: White").nacimientos(0, 5 * R.PASO[2])].length > 0); dice("white", "Cuando las manecillas marcan su genoma no nace nada.");
});
