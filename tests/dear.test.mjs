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

test("Thoughts: el giro sale del instante y no se repite", () => {
  const { OBRA, RELOJ } = obra("dear_thoughts.html");
  assert.doesNotMatch(leer("dear_thoughts.html"), /rotation\.y\s*\+=/);
  const vueltas = {};
  for (const p of RELOJ.P120) vueltas[OBRA.amplitud(p)] = OBRA.vuelta(p);
  assert.deepEqual(Object.keys(vueltas), ["2", "3", "4", "5", "6"]);
  /* 2^(k/5) con k no múltiplo de 5 es irracional: ninguna pareja es conmensurable. */
  const k = Object.values(vueltas).map((v) => Math.round(5 * Math.log2(v)));
  assert.deepEqual(k, [33, 30, 27, 24, 21]);
  for (const a of k) for (const b of k) if (a !== b) assert.notEqual((a - b) % 5, 0);
  const p = RELOJ.P120[86], v = OBRA.vuelta(p);
  assert.equal(OBRA.angulo(p, 0), 0);
  assert.ok(Math.abs(OBRA.angulo(p, 1e7 + v) - OBRA.angulo(p, 1e7)) < 1e-6);
});

test("Poems: ciento veinte permutaciones, ciento veinte poemas", () => {
  const { OBRA, RELOJ } = obra("dear_poems.html");
  assert.equal(new Set(RELOJ.P120.map((p) => OBRA.poema(p).join("/"))).size, 120);
});
