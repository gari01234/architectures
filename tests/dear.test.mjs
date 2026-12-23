/* Lo que no debe cambiar. Uso:  node --test  */
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { armar } from "../fuente/armar.mjs";
import { obra, huella, tramo, ver, leer, paginas } from "./cargar.mjs";

const VIVAS = ["dear_poems.html", "dear_words.html", "dear_letters.html", "dear_thoughts.html"];
const dia = (RELOJ, ms) => RELOJ.fecha(ms).texto;

test("cada página se basta a sí misma: scripts válidos y ninguna copia apartada de fuente/", () => {
  for (const f of paginas) {
    const html = leer(f);
    for (const [, codigo] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) if (codigo.trim()) new vm.Script(codigo, { filename: f });
    assert.equal(armar(html), html, f + ": ejecutar node fuente/armar.mjs");
    assert.doesNotMatch(html, /Math\.random/, f);
  }
});

test("el origen se calcula: el primer día de fertilidad 5 desde la referencia", () => {
  const { RELOJ } = obra("dear_poems.html");
  assert.equal(RELOJ.REFERENCIA, "MAY.16.2026");
  assert.equal(RELOJ.NATAL, "JUN.22.2026");
  assert.equal(new Date(RELOJ.ORIGEN).toISOString(), "2026-06-21T22:00:00.000Z");
  assert.deepEqual(Array.from(RELOJ.PASO, (p) => Math.round(5 * Math.log2(p))), [1, 98, 115, 54, 89]);
});

test("cada obra nace cuando le toca", () => {
  const primera = { "dear_poems.html": ["5,3,1,4,2", "JUL.10.2026"], "dear_words.html": ["1,3,2,4,5", "OCT.16.2026"],
                    "dear_letters.html": ["1,5,4,2,3", "JUN.18.2027"], "dear_thoughts.html": ["1,2,5,4,3", "AUG.23.2027"] };
  for (const f of VIVAS) {
    const { OBRA, RELOJ } = obra(f), [genoma, fecha] = primera[f], nace = OBRA.reloj.proxima(RELOJ.ORIGEN);
    assert.equal(OBRA.reloj.genoma.join(","), genoma);
    assert.equal(dia(RELOJ, nace), fecha);
    /* Antes de nacer, prenatales (n ≤ 0); desde que nace, la lista empieza en la pieza 1. */
    const antes = OBRA.reloj.piezas(nace - 1000), despues = OBRA.reloj.piezas(nace + 1000);
    assert.equal(antes.at(-1).n, 0);
    assert.deepEqual(Array.from(despues, (p) => p.n), [1]);
  }
});

test("lo nacido no cambia, y lo que falta por nacer ya está fijado", () => {
  const HUELLAS = {
    "dear_poems.html": { "1..27": "7aa5f5b4c29eb01c612e0354f3ab82cd", "28..400": "0035ff58371b6a7b8adfb2d63ab02e14" },
    "dear_words.html": { "1..47": "e4d974e0e1bc03659ac8552a21f95f2f", "48..641": "091c51ee9e817e8e025a20aa167deb80" },
    "dear_letters.html": { "-71..0": "98e9b7aade1519ad4d698f91a596bfff", "1..400": "312a59c863f5418b34f93a65de3cc528" },
    "dear_thoughts.html": { "-29..0": "ea22cf3fec6cf7f98c57a57cc35ff53f", "1..120": "0205a7c82f8a6b8dbb6043440dbe8769" }
  };
  for (const f of VIVAS) {
    const { OBRA } = obra(f);
    for (const k in HUELLAS[f]) {
      const [a, b] = k.split("..").map(Number);
      assert.equal(huella(tramo(a, b).map((n) => ver[f](OBRA, n))), HUELLAS[f][k], f + " " + k);
    }
  }
});

test("Words: nace con el diccionario entero y ninguna palabra sale dos veces", () => {
  const { OBRA, RELOJ } = obra("dear_words.html"), vistas = new Set();
  assert.equal(OBRA.ORDEN.length, 8066);
  let n = 1, total = 0;
  for (; OBRA.palabras(n).length; n++) for (const p of OBRA.palabras(n)) { vistas.add(p); total++; }
  assert.equal(total, 8066);
  assert.equal(vistas.size, 8066);
  assert.equal(n - 1, 641);
  assert.equal(OBRA.leidas(1), 0);
  assert.equal(OBRA.reloj.piezas(Date.UTC(2026, 11, 23))[0].n, 1);
  assert.equal(dia(RELOJ, RELOJ.ORIGEN + [...OBRA.reloj.nacimientos(0, 25 * 365.25 * 86400)][640] * 1000), "JAN.22.2048");
});

test("Thoughts: la velocidad la fija la firma; el ángulo, el instante", () => {
  const { OBRA, RELOJ } = obra("dear_thoughts.html");
  /* Las cinco velocidades de siempre, en radianes por fotograma. No se cambian. */
  const v = {};
  for (const p of RELOJ.P120) v[OBRA.amplitud(p)] = Number(OBRA.velocidad(p).toFixed(6));
  assert.deepEqual(v, { 2: 0.001, 3: 0.002, 4: 0.003, 5: 0.004, 6: 0.005 });
  /* El ángulo es el que daría sumar un paso por fotograma, a 60 por segundo, desde
     el origen del reloj; pero se calcula, no se suma. */
  assert.doesNotMatch(leer("dear_thoughts.html"), /rotation\.y\s*\+=/);
  for (const p of RELOJ.P120) {
    let suma = 0;
    for (let i = 0; i < 20000; i++) suma += OBRA.velocidad(p);
    const d = Math.abs(OBRA.angulo(p, 20000 / 60) - suma % (2 * Math.PI));
    assert.ok(Math.min(d, 2 * Math.PI - d) < 1e-6);
  }
});

test("Poems: ciento veinte permutaciones, ciento veinte poemas", () => {
  const { OBRA, RELOJ } = obra("dear_poems.html");
  assert.equal(new Set(RELOJ.P120.map((p) => OBRA.poema(p).join("/"))).size, 120);
});
