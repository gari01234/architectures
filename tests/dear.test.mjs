/* Lo que no debe cambiar. Uso:  node --test  */
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { armar } from "../fuente/armar.mjs";
import { obra, huella, tramo, ver, leer, paginas } from "./cargar.mjs";

const VIVAS = ["dear_poems.html", "dear_words.html", "dear_letters.html", "dear_thoughts.html"];
const dia = (RELOJ, ms) => RELOJ.fecha(ms).texto;
/* Fecha de la pieza n de una obra. */
function nace({ OBRA, RELOJ }, n) {
  let i = 0;
  for (const s of OBRA.reloj.nacimientos(0, Infinity)) if (++i === n) return dia(RELOJ, RELOJ.ORIGEN + s * 1000);
}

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
    /* Antes de nacer, prenatales: …, −2, −1. No hay pieza 0. Desde que nace, la lista empieza en la 1. */
    const antes = OBRA.reloj.piezas(nace - 1000), despues = OBRA.reloj.piezas(nace + 1000);
    assert.equal(antes.at(-1).n, -1);
    assert.equal(antes[0].n, -antes.length);
    assert.deepEqual(Array.from(despues, (p) => p.n), [1]);
    assert.equal(OBRA.reloj.phi(1), OBRA.reloj.phi(-1) % 24 + 1);
  }
});

test("la curva: cada genoma tiene, en el plano de su obra, los puntos que la obra necesita", () => {
  const casos = [["dear_poems.html", 113, 1, 120, [120, 1]], ["dear_letters.html", 643, 1, 625, [625, 1]],
                 ["dear_words.html", 8039, 1, 7976, [3988, 2]], ["dear_thoughts.html", 11, 4, 14400, [120, 120]]];
  for (const [f, p, potencia, elementos, [largo, cuantas]] of casos) {
    const { CURVA, OBRA } = obra(f), g = OBRA.reloj.genoma, c = CURVA(g, p, potencia), vueltas = c.vueltas();
    assert.equal(c.puntos.length + 1, elementos, f);
    assert.equal(vueltas.length, cuantas);
    assert.ok(vueltas.every((v) => v.length === largo));
    assert.equal(new Set([].concat(...vueltas).map(c.clave)).size, elementos);
    /* Los puntos cumplen la ecuación (donde basta el resto de una división) y se suman en cualquier orden. */
    if (potencia === 1) for (const [x, y] of c.puntos)
      assert.equal((y * y + g[0] * x * y + g[2] * y) % p, ((x * x % p) * x + g[1] * x * x + g[3] * x + g[4]) % p);
    for (let i = 0; i < 300; i++) {
      const [P, Q, R] = [7919, 104729, 1299709].map((k) => c.puntos[i * k % c.puntos.length]);
      assert.equal(c.clave(c.sumar(c.sumar(P, Q), R)), c.clave(c.sumar(P, c.sumar(Q, R))));
      assert.equal(c.sumar(P, c.opuesto(P)), null);
    }
  }
});

test("lo nacido no cambia, y lo que falta por nacer ya está fijado", () => {
  const HUELLAS = {
    "dear_poems.html": { "1..27": "c787ff1a9f8806ac3da4f46e9d306557", "28..1000": "9706b691eab967835604ebdddeccecda" },
    "dear_words.html": { "1..47": "9a281618edb3417055d3855028c40b08", "48..640": "d971c4691415495ae205b7ea172a6008" },
    "dear_letters.html": { "-72..-1": "fda6fe73068c0fcd0b96a6a60aae610c", "1..1000": "754e1ce38cf4100d6d21704573de17ed" },
    "dear_thoughts.html": { "-30..-1": "997fed15a750336d4af87d5026a68a93", "1..1153": "e45971e96d8d8099b178774d33e38b5d" }
  };
  for (const f of VIVAS) {
    const { OBRA } = obra(f);
    for (const k in HUELLAS[f]) {
      const [a, b] = k.split("..").map(Number);
      assert.equal(huella(tramo(a, b).map((n) => ver[f](OBRA, n))), HUELLAS[f][k], f + " " + k);
    }
  }
});

test("Poems: cada planta tiene los recintos que pide Φ, los coloca su propia suma y no se repite", () => {
  const { OBRA, RELOJ, CURVA } = obra("dear_poems.html"), curva = CURVA(OBRA.reloj.genoma, 113), vistas = new Set();
  const punto = new Map([null].concat(curva.puntos).map((P, i) => [RELOJ.P120[i].join(), P]));
  for (const n of tramo(1, 500)) {
    const { recintos: R, suma } = OBRA.pieza(n);
    assert.equal(R.length, Math.max(1, Math.round(OBRA.reloj.phi(n) * 7 / 24)));
    const S = R.reduce((s, r) => curva.sumar(s, punto.get(r.perm.join())), null);
    assert.equal(curva.clave(S), curva.clave(punto.get(suma.join())));
    R.forEach((a, i) => R.slice(i + 1).forEach((b) => assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)));
    const casa = R.map((r) => r.perm.join("")).sort().join(" ");
    assert.ok(!vistas.has(casa), "la planta " + n + " ya había salido");
    vistas.add(casa);
  }
  const nacidos = [].concat(...tramo(1, 27).map((n) => Array.from(OBRA.pieza(n).recintos, (r) => r.perm.join(""))));
  assert.equal(nacidos.length, 103);
  assert.equal(new Set(nacidos).size, 103);
  assert.equal(new Set(RELOJ.P120.map((p) => OBRA.poema(p).join("/"))).size, 120);
});

test("Words: cada palabra sale una vez; los vanos son la suma, y la suma acaba en cero", () => {
  const o = obra("dear_words.html"), { OBRA } = o, vistas = new Set();
  assert.equal(OBRA.ORDEN.length, 7975);
  assert.equal(OBRA.reloj.piezas(Date.UTC(2100, 0, 1)).length, 640);
  let total = 0;
  for (const n of tramo(1, 640)) for (const p of OBRA.palabras(n)) { vistas.add(p); total++; }
  assert.equal(total, 7975);
  assert.equal(vistas.size, 7975);
  assert.equal(OBRA.palabras(641).length, 0);
  assert.deepEqual(Array.from(OBRA.palabras(640)), ["ending"]);
  assert.equal(OBRA.leidas(1), 0);
  assert.equal(nace(o, 640), "JAN.22.2048");
  const abiertos = tramo(1, 640).map((n) => OBRA.pieza(n).aberturas.filter((v) => v !== null).length);
  assert.deepEqual([abiertos[0], abiertos[639]], [1, 1]);
  assert.ok(abiertos.slice(1, 639).every((v) => v === 2));
  assert.equal(OBRA.vano(640).suma, null);
});

test("Letters: ninguna letra vuelve al mismo lugar en 26 vueltas, y ninguna pieza es el espejo de otra", () => {
  const { OBRA } = obra("dear_letters.html"), pares = new Set(), lugares = new Map();
  for (const n of [...tramo(-72, -1), ...tramo(1, 900)]) {
    const L = OBRA.pieza(n).letras;
    assert.equal(L.length, OBRA.reloj.phi(n));
    assert.equal(new Set(L.map((c) => c.texto)).size, L.length);
    if (n > 0) for (const c of L) { const k = c.texto + c.x + "," + c.y; assert.ok(!pares.has(k)); pares.add(k); }
    lugares.set(n, new Set(L.map((c) => c.x + "," + c.y)));
  }
  /* El paso vuelve a ser el mismo cada 25 vueltas, unas 970 piezas. Antes, dos piezas no comparten ni la mitad de sus lugares. */
  const S = [...lugares].filter(([n]) => n <= 880).map(([, l]) => l);
  S.forEach((A, i) => S.slice(i + 1).forEach((B) => {
    const m = Math.min(A.size, B.size);
    if (m >= 10) assert.ok([...A].filter((x) => B.has(x)).length < m / 2);
  }));
});

test("Thoughts: cada permutación en cada lectura, una vez; glifo y color suman el fondo", () => {
  const o = obra("dear_thoughts.html"), { OBRA, CURVA } = o, vistos = new Set();
  let total = 0;
  for (const n of tramo(1, 1153)) {
    const G = OBRA.pieza(n);
    if (n < 1152) assert.equal(G.length, OBRA.reloj.phi(n));
    for (const g of G) { vistos.add(g.lectura * 120 + g.rango); total++; }
  }
  assert.equal(total, 14400);
  assert.equal(vistos.size, 14400);
  assert.equal(OBRA.pieza(1153).length, 1);
  assert.equal(OBRA.pieza(1154).length, 0);
  assert.equal(OBRA.reloj.piezas(Date.UTC(2100, 0, 1)).length, 1153);
  assert.equal(nace(o, 1153), "JUN.3.2067");
  /* Un glifo solo es blanco; el cubo tiene el matiz del fondo. */
  for (const n of tramo(1, 200)) {
    const e = OBRA.escena(OBRA.pieza(n), 0);
    if (OBRA.pieza(n).length === 1) assert.deepEqual(Array.from(e.glifos[0].color), [255, 255, 255]);
    const matiz = ([r, g, b]) => (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180 / Math.PI + 360) % 360, d = Math.abs(matiz(e.fondo) - matiz(e.cubo));
    assert.ok(Math.min(d, 360 - d) < 8, "escena " + n);
  }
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

test("White: de 255 a 150, los 105 valores del número de su genoma", () => {
  const { OBRA } = obra("Dear_White.html"), V = OBRA.VUELTA;
  const luces = tramo(0, 2000).map((i) => OBRA.luz(V * i / 2000));
  assert.deepEqual([Math.max(...luces), Math.min(...luces), OBRA.luz(V / 2), OBRA.luz(-1)], [255, 150, 150, 0]);
});

test("el calendario anuncia el final de las obras que se acaban", () => {
  const lista = [...leer("index.html").matchAll(/\["(\w+)"(?:, (\d+))?\]/g)].map((m) => [m[1], Number(m[2] || 0)]);
  assert.deepEqual(lista, [["Poems", 0], ["Words", 640], ["Letters", 0], ["Thoughts", 1153]]);
});
