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
    "dear_words.html": { "1..47": "08faede2796169cfbce093ce9b30d02a", "48..639": "340c0ff5db721d780239adccfb7754e0" },
    "dear_letters.html": { "-72..-1": "898605357e272c4b809158892c71e304", "1..1056": "d269ff90006f9b880731552fa6b011d5" },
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

test("las medidas: el lado de la retícula son 125 partes; el muro, 1 o 3; la letra, 5", () => {
  /* Un documento mínimo, para leer lo que dibuja cada obra. */
  const nodo = (tipo) => ({ tipo, at: {}, hijos: [], setAttribute(k, v) { this.at[k] = v; }, appendChild(h) { this.hijos.push(h); },
    getContext: () => ({ measureText: () => ({ actualBoundingBoxAscent: 754, width: 0 }) }) });
  globalThis.document = { createElementNS: (_, tipo) => nodo(tipo), createElement: nodo };
  const dibujo = (f, ...lugar) => {
    const { OBRA } = obra(f), svg = nodo("svg");
    for (const n of tramo(1, 9)) OBRA.dibujar(svg, OBRA.pieza(n), ...lugar);
    return (tipo, at) => svg.hijos.filter((h) => h.tipo === tipo && at in h.at).map((h) => Number(h.at[at]));
  };
  const partes = (L) => [...new Set(L.map((x) => Math.round(x * 125 / 1200 * 1000) / 1000))], entre = (L) => [Math.min(...L), Math.max(...L)];
  const words = dibujo("dear_words.html"), letters = dibujo("dear_letters.html"), poems = dibujo("dear_poems.html", 200, 200, 240);
  delete globalThis.document;
  assert.deepEqual(partes(poems("rect", "stroke-width")), [1]);
  assert.deepEqual(partes(words("line", "stroke-width")), [3]);
  assert.deepEqual(partes(letters("circle", "r")), [1.5]);
  assert.deepEqual(partes(words("text", "font-size")), [5]);
  assert.deepEqual(partes(letters("text", "font-size")), [5]);
  /* Las tres dibujan la retícula en el mismo sitio. */
  assert.deepEqual(entre(words("line", "x1").concat(words("line", "x2"))), [200, 1400]);
  assert.deepEqual(entre(letters("circle", "cx")), [200, 1400]);
  assert.match(leer("dear_poems.html"), /OBRA\.dibujar\(plan, actual, 200, 200, 240\);/);
  assert.match(leer("dear_poems.html"), /OBRA\.dibujar\(g, actual, 200, 200, 240\);/);        // y en la lámina
});

test("Words: cada palabra sale una vez; los vanos son la suma, y la suma acaba en cero", () => {
  const o = obra("dear_words.html"), { OBRA } = o, vistas = new Set();
  assert.equal(OBRA.ORDEN.length, 7975);
  assert.equal(OBRA.reloj.piezas(Date.UTC(2100, 0, 1)).length, 639);
  let total = 0;
  for (const n of tramo(1, 639)) for (const p of OBRA.palabras(n)) { vistas.add(p); total++; }
  assert.equal(total, 7975);
  assert.equal(vistas.size, 7975);
  assert.equal(OBRA.palabras(640).length, 0);
  assert.deepEqual(Array.from(OBRA.palabras(639)), ["part"]);
  assert.equal(OBRA.leidas(1), 0);
  assert.equal(nace(o, 639), "JAN.22.2048");
  /* Dos vanos en todas, menos donde la suma es cero: antes de la primera, tras la 454 y al final. */
  const unVano = tramo(1, 639).filter((n) => OBRA.pieza(n).aberturas.filter((v) => v !== null).length !== 2);
  assert.deepEqual(unVano, [1, 454, 455, 639]);
  assert.deepEqual(tramo(1, 639).filter((n) => OBRA.vano(n).suma === null), [454, 639]);
});

test("Letters: ninguna letra vuelve al mismo lugar en 26 vueltas, y ninguna pieza es el espejo de otra", () => {
  const o = obra("dear_letters.html"), { OBRA } = o, pares = new Set(), lugares = new Map();
  for (const n of [...tramo(-72, -1), ...tramo(1, 900)]) {
    const L = OBRA.pieza(n).letras;
    assert.equal(L.length, OBRA.reloj.phi(n));
    assert.equal(new Set(L.map((c) => c.texto)).size, L.length);
    if (n > 0) for (const c of L) { const k = c.texto + c.x + "," + c.y; assert.ok(!pares.has(k)); pares.add(k); }
    lugares.set(n, new Set(L.map((c) => c.x + "," + c.y)));
  }
  /* Se acaba cuando cada letra ha pasado por cada lugar en el que cabe. */
  for (const n of tramo(901, 1056)) for (const c of OBRA.pieza(n).letras) { const k = c.texto + c.x + "," + c.y; assert.ok(!pares.has(k)); pares.add(k); }
  assert.equal(pares.size, 13149);
  assert.equal(OBRA.pieza(1057).letras.length, 0);
  assert.equal(OBRA.reloj.piezas(Date.UTC(2100, 0, 1)).length, 1056);
  assert.equal(nace(o, 1056), "JUN.28.2064");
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

test("Time: las cifras son 255, el blanco de White, sobre 0", () => {
  assert.match(leer("dear_time.html"), /:root \{ --tinta: 255,255,255; --k: 1; \}\nhtml, body \{ background: #000000;/);
});

test("White: de 255 a 150, los 105 valores del número de su genoma", () => {
  const { OBRA } = obra("Dear_White.html"), V = OBRA.VUELTA;
  const luces = tramo(0, 2000).map((i) => OBRA.luz(V * i / 2000));
  assert.deepEqual([Math.max(...luces), Math.min(...luces), OBRA.luz(V / 2), OBRA.luz(-1)], [255, 150, 150, 0]);
});

test("el calendario anuncia el final de las obras que se acaban", () => {
  const lista = [...leer("index.html").matchAll(/\["(\w+)"(?:, (\d+))?\]/g)].map((m) => [m[1], Number(m[2] || 0)]);
  assert.deepEqual(lista, [["Poems", 0], ["Words", 639], ["Letters", 1056], ["Thoughts", 1153]]);
});
