/* Lo que no debe cambiar. Uso:  node --test  */
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { armar } from "../fuente/armar.mjs";
import { obra, letra, huella, tramo, ver, leer, paginas } from "./cargar.mjs";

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

test("una pieza nace en el instante en que las cinco manecillas marcan su genoma, y solo la primera vez", () => {
  for (const f of VIVAS) {
    const { OBRA, RELOJ } = obra(f), g = OBRA.reloj.genoma, marcan = (s, cuantas) => g.every((c, i) => i >= 5 - cuantas ? RELOJ.cifra(i, s) === c : true);
    let antes = -Infinity;
    for (const s of [...OBRA.reloj.prenatales(), ...OBRA.reloj.nacimientos(0, Infinity)]) {
      assert.ok(marcan(s + 1e-4, 5));
      assert.ok(!marcan(s - 1e-3, 5));
      let t = s;                                            // hacia atrás, mientras las cuatro lentas sigan ahí, no había sonado todavía
      for (let i = 0; i < 4 && marcan(t - 1e-3, 4); i++) { t -= RELOJ.PASO[0]; assert.ok(!marcan(t, 5)); }
      assert.ok(!marcan(t - 1e-3, 4));
      assert.ok(s - antes > 5 * RELOJ.PASO[0]);
      antes = s;
    }
    /* Se pregunte desde donde se pregunte, los nacimientos son los mismos: tampoco cambian si se empieza con un estado ya abierto. */
    const todos = [...OBRA.reloj.nacimientos(0, 4e8)];
    for (const s of todos.slice(0, 200)) for (const d of [-1, 0, 0.5, 3, 700, 1800, 9000]) {
      const a = Math.max(0, s + d);
      assert.deepEqual([...OBRA.reloj.nacimientos(a, a + 3e6)], todos.filter((x) => x >= a && x < a + 3e6));
    }
  }
});

test("la curva: cada genoma tiene, en el plano de su obra, los puntos que la obra necesita", () => {
  const casos = [["dear_poems.html", 113, 1, 120, [120, 1]], ["dear_letters.html", 16231, 1, 16225, [16225, 1]],
                 ["dear_words.html", 8059, 1, 8085, [8085, 1]], ["dear_thoughts.html", 11, 4, 14400, [120, 120]]];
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

/* Si cambia una huella, han cambiado las reglas: cambia también su fecha, en fuente/reloj.js. */
test("lo nacido no cambia, y lo que falta por nacer ya está fijado", () => {
  assert.equal(obra("dear_poems.html").RELOJ.REGLAS, "DEC.24.2026");
  const HUELLAS = {
    "dear_poems.html": { "-55..-1": "ce57ec1d861a1f45833891015eb0a67c", "1..27": "cebd20f31adae9a2a9ed02a83aa0b112", "28..539": "561f8eff18ea6cbe78e0c1405eb25b18" },
    "dear_words.html": { "1..47": "59ee7ae8f0b630b88fcfbfaed6b23ec8", "48..649": "fe7b5c3ac6b78276659b486b1ee8f14d" },
    "dear_letters.html": { "-72..-1": "931d56bb70566df2fafc69259f873670", "1..872": "581dc37a0a80abb55def5f0165bdcc59" },
    "dear_thoughts.html": { "-30..-1": "997fed15a750336d4af87d5026a68a93", "1..1128": "21f32297938a7e68cde41a9c68702cb4" }
  };
  for (const f of VIVAS) {
    const { OBRA } = obra(f);
    for (const k in HUELLAS[f]) {
      const [a, b] = k.split("..").map(Number);
      assert.equal(huella(tramo(a, b).map((n) => ver[f](OBRA, n))), HUELLAS[f][k], f + " " + k);
    }
  }
});

test("las cuatro se acaban igual: una última pieza sin nada, y ninguna más", () => {
  const fin = { "dear_poems.html": [539, "MAR.5.2045"], "dear_words.html": [649, "MAR.13.2048"],
                "dear_letters.html": [872, "DEC.12.2057"], "dear_thoughts.html": [1128, "APR.20.2066"] };
  const cuantos = { "dear_poems.html": (p) => p.recintos.length, "dear_words.html": (p) => p.palabras.length,
                    "dear_letters.html": (p) => p.letras.length, "dear_thoughts.html": (p) => p.length };
  for (const f of VIVAS) {
    const o = obra(f), { OBRA } = o, [ultima, fecha] = fin[f];
    for (const n of tramo(1, ultima - 1)) assert.ok(cuantos[f](OBRA.pieza(n)) > 0, f + " " + n);
    assert.equal(cuantos[f](OBRA.pieza(ultima)), 0);
    assert.equal(cuantos[f](OBRA.pieza(ultima + 1)), 0);    // la siguiente sería otra vez la misma
    assert.equal(cuantos[f](OBRA.pieza(0)), 0);
    assert.equal(OBRA.reloj.piezas(Date.UTC(2100, 0, 1)).length, ultima);
    assert.equal(OBRA.reloj.proxima(Date.UTC(2100, 0, 1)), Infinity);
    assert.equal(nace(o, ultima), fecha);
  }
});

test("Poems: cada planta tiene los recintos que pide Φ, los coloca su propia suma y no se repite", () => {
  const { OBRA, RELOJ, CURVA } = obra("dear_poems.html"), curva = CURVA(OBRA.reloj.genoma, 113), vistas = new Set();
  const punto = new Map([null].concat(curva.puntos).map((P, i) => [RELOJ.P120[i].join(), P]));
  for (const n of [...tramo(-55, -1), ...tramo(1, 538)]) {
    const { recintos: R, suma } = OBRA.pieza(n);
    assert.equal(R.length, Math.max(1, Math.round(OBRA.reloj.phi(n) * 7 / 24)));
    const S = R.reduce((s, r) => curva.sumar(s, punto.get(r.perm.join())), null);
    assert.equal(curva.clave(S), curva.clave(punto.get(suma.join())));
    R.forEach((a, i) => R.slice(i + 1).forEach((b) => assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)));
    const casa = R.map((r) => r.perm.join("")).sort().join(" ");
    assert.ok(!vistas.has(casa), "la planta " + n + " ya había salido");
    vistas.add(casa);
  }
  /* Se acaba cuando cada permutación ha sido una vez una planta entera. */
  assert.equal([...vistas].filter((c) => c.length === 5).length, 120);
  const nacidos = [].concat(...tramo(1, 27).map((n) => Array.from(OBRA.pieza(n).recintos, (r) => r.perm.join(""))));
  assert.equal(nacidos.length, 103);
  assert.equal(new Set(nacidos).size, 103);
  assert.equal(new Set(RELOJ.P120.map((p) => OBRA.poema(p).join("/"))).size, 120);
});

test("Poems: una puerta por muro compartido, donde cae la suma de los dos, y ningún recinto sin salida a la calle", () => {
  const { OBRA, RELOJ, CURVA } = obra("dear_poems.html"), curva = CURVA(OBRA.reloj.genoma, 113);
  const punto = new Map([null].concat(curva.puntos).map((P, i) => [RELOJ.P120[i].join(), P])), parte = 1 / 25;
  /* Lo que ocupa cada poema, medido aparte: letra de 3 partes, renglón de 4. */
  const { LETRA } = letra("dear_poems.html");
  const ocupa = (r, vertical) => {
    const t = OBRA.poema(r.perm), escritos = t.map((w, i) => (w ? i : -1)).filter((i) => i >= 0);
    return vertical ? (4 * (Math.max(...escritos) - Math.min(...escritos)) + 3 * 0.754) * parte : Math.max(...t.filter(Boolean).map((w) => 3 * LETRA.ancho(w))) * parte;
  };
  for (const n of [...tramo(-55, -1), ...tramo(1, 538)]) {
    const { recintos: R, puertas: P } = OBRA.pieza(n), dentro = (x, y) => R.findIndex((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
    const fuera = new Set(), cola = [[-0.5, -0.5]];         // la calle
    while (cola.length) {
      const [x, y] = cola.pop();
      if (x < -1 || y < -1 || x > 6 || y > 6 || fuera.has(x + "," + y) || dentro(x, y) >= 0) continue;
      fuera.add(x + "," + y);
      cola.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    const une = R.map(() => new Set()), sale = new Set();
    for (const d of P) {
      const [a, b] = [-0.01, 0.01].map((e) => (d.vertical ? dentro(d.muro + e, d.centro) : dentro(d.centro, d.muro + e)));
      assert.ok(a >= 0 || b >= 0);
      if (a >= 0 && b >= 0) {
        une[a].add(b); une[b].add(a);
        const [A, B] = [R[a], R[b]], S = curva.sumar(punto.get(A.perm.join()), punto.get(B.perm.join())) || [0, 0];
        const [i, j] = d.vertical ? [Math.max(A.y, B.y), Math.min(A.y + A.h, B.y + B.h)] : [Math.max(A.x, B.x), Math.min(A.x + A.w, B.x + B.w)];
        const E = 1.5 * parte + d.ancho / 2;
        assert.ok(Math.abs(d.ancho - 2 * parte - Math.max(ocupa(A, d.vertical), ocupa(B, d.vertical))) < 1e-9);
        assert.ok(Math.abs(d.centro - (i + E + (S[d.vertical ? 1 : 0] + 0.5) / 113 * (j - i - 2 * E))) < 1e-9);
      } else {
        const r = Math.max(a, b), l = a >= 0 ? 0.5 : -0.5, c = Math.floor(d.centro) + 0.5;
        assert.ok(fuera.has(d.vertical ? (d.muro + l) + "," + c : c + "," + (d.muro + l)), "pieza " + n + ": la puerta da a un patio");
        sale.add(r);
      }
    }
    const llega = [...sale];
    for (const r of llega) for (const q of une[r]) if (!llega.includes(q)) llega.push(q);
    assert.equal(llega.length, R.length, "pieza " + n);
    /* Por la puerta de la calle pasan los poemas de todo el grupo. Entre una puerta y la esquina, o entre dos puertas, cabe un muro. */
    for (const d of P) {
      const lados = [-0.01, 0.01].map((e) => (d.vertical ? dentro(d.muro + e, d.centro) : dentro(d.centro, d.muro + e))).filter((r) => r >= 0);
      if (lados.length === 1) {
        const grupo = [lados[0]];
        for (const r of grupo) for (const q of une[r]) if (!grupo.includes(q)) grupo.push(q);
        assert.ok(Math.abs(d.ancho - 2 * parte - Math.max(...grupo.map((r) => ocupa(R[r], d.vertical)))) < 1e-9);
      }
      for (const r of lados) {
        const [i, j] = d.vertical ? [R[r].y, R[r].y + R[r].h] : [R[r].x, R[r].x + R[r].w];
        assert.ok(d.centro - d.ancho / 2 >= i + 1.5 * parte - 1e-9 && d.centro + d.ancho / 2 <= j - 1.5 * parte + 1e-9);
      }
    }
    P.forEach((a, i) => P.slice(i + 1).forEach((b) => assert.ok(a.vertical !== b.vertical || a.muro !== b.muro || Math.abs(a.centro - b.centro) >= (a.ancho + b.ancho) / 2 + parte - 1e-9)));
  }
});

test("las medidas: 125 partes; entre dos cosas que no se tocan cabe un muro", () => {
  /* Un documento mínimo, para leer lo que dibuja cada obra. */
  const nodo = (tipo) => ({ tipo, at: {}, hijos: [], setAttribute(k, v) { this.at[k] = v; }, appendChild(h) { this.hijos.push(h); },
    getContext: () => ({ measureText: () => ({ actualBoundingBoxAscent: 754, width: 0 }) }) });
  globalThis.document = { createElementNS: (_, tipo) => nodo(tipo), createElement: nodo };
  const dibujo = (f, ...lugar) => {
    const { OBRA } = obra(f), svg = nodo("svg");
    for (const n of tramo(1, 9)) OBRA.dibujar(svg, OBRA.pieza(n), ...lugar);
    return (tipo, at) => svg.hijos.filter((h) => h.tipo === tipo && at in h.at).map((h) => Number(h.at[at]));
  };
  const parte = 1200 / 125, partes = (L) => [...new Set(L.map((x) => Math.round(x / parte * 1000) / 1000))], entre = (L) => [Math.min(...L), Math.max(...L)];
  const words = dibujo("dear_words.html"), letters = dibujo("dear_letters.html"), poems = dibujo("dear_poems.html", 200, 200, 240);
  /* Una casa de un solo recinto: los renglones de su poema. */
  const { OBRA: P } = obra("dear_poems.html"), svg = nodo("svg"), una = tramo(1, 24).find((n) => P.pieza(n).recintos.length === 1);
  P.dibujar(svg, P.pieza(una), 200, 200, 240);
  delete globalThis.document;
  assert.deepEqual(partes(poems("rect", "stroke-width")), [1]);
  assert.deepEqual(partes(words("line", "stroke-width")), [3]);
  assert.deepEqual(partes(letters("circle", "r")), [1.5]);
  assert.deepEqual(partes(poems("text", "font-size")), [3]);
  assert.deepEqual(partes(words("text", "font-size")), [5]);
  assert.deepEqual(partes(letters("text", "font-size")), [5]);
  const y = svg.hijos.filter((h) => h.tipo === "text").map((h) => Number(h.at.y));
  assert.ok(y.slice(1).every((v, i) => [4, 8].includes(partes([v - y[i]])[0])));             // un renglón, o dos si uno está vacío
  /* Las tres dibujan la retícula en el mismo sitio; el muro de Words, hasta su esquina. */
  assert.deepEqual(entre(words("line", "x1").concat(words("line", "x2"))).map((x) => Math.round(x * 10) / 10), [185.6, 1414.4]);
  assert.deepEqual(entre(letters("circle", "cx")), [200, 1400]);
  assert.match(leer("dear_poems.html"), /OBRA\.dibujar\(plan, actual, 200, 200, 240\);/);
  assert.match(leer("dear_poems.html"), /OBRA\.dibujar\(g, actual, 200, 200, 240\);/);        // y en la lámina
  /* Entre dos palabras, o entre una palabra y un muro, cabe un muro; entre dos letras, o entre una letra y una columna, una columna. */
  const aire = (a, b) => Math.hypot(Math.max(Math.abs(a.x - b.x) - (a.w + b.w) / 2, 0), Math.max(Math.abs(a.y - b.y) - (a.h + b.h) / 2, 0));
  const justo = 3 * parte - 1e-6;
  for (const [f, lista, piezas] of [["dear_words.html", "palabras", tramo(1, 648)], ["dear_letters.html", "letras", [...tramo(-72, -1), ...tramo(1, 871)]]]) {
    const { OBRA } = obra(f);
    for (const n of piezas) {
      const L = OBRA.pieza(n)[lista];
      L.forEach((a, i) => L.slice(i + 1).forEach((b) => assert.ok(aire(a, b) >= justo, f + " " + n)));
      for (const a of L) {
        if (lista === "palabras") assert.ok(Math.min(a.x - a.w / 2 - 200, 1400 - a.x - a.w / 2, a.y - a.h / 2 - 200, 1400 - a.y - a.h / 2) >= 1.5 * parte + justo);
        else for (let c = 0; c < 36; c++) assert.ok(aire(a, { x: 200 + c % 6 * 240, y: 200 + Math.floor(c / 6) * 240, w: 0, h: 0 }) >= 1.5 * parte + justo);
      }
    }
  }
});

test("Words: cada palabra sale una vez; el número de su punto es el de la siguiente", () => {
  const { OBRA, CURVA } = obra("dear_words.html"), vistas = new Set(), curva = CURVA(OBRA.reloj.genoma, 8059);
  assert.equal(OBRA.ORDEN.length, 8084);
  let total = 0;
  for (const n of tramo(1, 648)) for (const p of OBRA.palabras(n)) { vistas.add(p); total++; }
  assert.equal(total, 8084);
  assert.equal(vistas.size, 8084);
  assert.equal(OBRA.leidas(1), 0);
  assert.equal(OBRA.leidas(649), 8084);
  assert.deepEqual(Array.from(OBRA.palabras(648)), ["gallery", "minimize", "herein"]);
  const alfabeto = [...vistas].sort(), numero = new Map(curva.puntos.map((P, i) => [curva.clave(P), i])), puntos = [].concat(...curva.vueltas()).filter(Boolean);
  OBRA.ORDEN.forEach((p, k) => assert.equal(OBRA.ORDEN[(k + 1) % 8084], alfabeto[numero.get(curva.clave(puntos[k]))]));
});

test("Words: el vano se abre donde cae la suma y por él pasan las palabras que salen y las que entran; la suma acaba en cero", () => {
  const { OBRA, CURVA } = obra("dear_words.html"), curva = CURVA(OBRA.reloj.genoma, 8059), parte = 1200 / 125;
  let S = null;
  for (const n of tramo(1, 649)) {
    const p = OBRA.pieza(n), abiertos = p.aberturas.filter(Boolean);
    S = p.palabras.reduce((s, c) => curva.sumar(s, c.punto), S);
    assert.equal(curva.clave(OBRA.vano(n).suma), curva.clave(S));
    assert.equal(S === null, n >= 648);
    assert.equal(abiertos.length, n === 1 || n === 648 ? 1 : n === 649 ? 0 : 2, "pieza " + n);
    if (S) {                                                // sin girar y sin tocar: un muro a cada lado
      const m = OBRA.vano(n).muro, pasan = [...p.palabras, ...OBRA.pieza(n + 1).palabras].map((c) => (m % 2 ? c.h : c.w));
      assert.ok(Math.abs(p.aberturas[m].ancho - Math.max(...pasan) - 6 * parte) < 1e-9);
      assert.ok(p.aberturas[m].ancho > 5 * parte);          // nunca menos que una letra
    }
    if (n > 1 && n < 649) assert.deepEqual(p.aberturas[OBRA.vano(n - 1).muro], OBRA.pieza(n - 1).aberturas[OBRA.vano(n - 1).muro]);
    for (const v of abiertos) assert.ok(v.centro - v.ancho / 2 >= 200 + 4.5 * parte && v.centro + v.ancho / 2 <= 1400 - 4.5 * parte);
  }
});

test("Letters: cada letra en 624 lugares; ninguno vuelve, tampoco los de las prenatales", () => {
  const { OBRA, CURVA } = obra("dear_letters.html"), lugares = new Set(), curva = CURVA(OBRA.reloj.genoma, 16231);
  assert.equal(curva.puntos.length, 26 * (25 * 25 - 1));
  for (const n of [...tramo(-72, -1), ...tramo(1, 871)]) {
    const L = OBRA.pieza(n).letras;
    if (n < 864) assert.equal(L.length, OBRA.reloj.phi(n));
    assert.equal(new Set(L.map((c) => c.texto)).size, L.length);
    for (const c of L) { const k = c.x + "," + c.y; assert.ok(!lugares.has(k), "pieza " + n); lugares.add(k); }
  }
  assert.equal(lugares.size, 11722);
});

test("Thoughts: cada permutación en cada lectura, una vez, contando las prenatales; glifo y color suman el fondo", () => {
  const { OBRA } = obra("dear_thoughts.html"), vistos = new Set();
  let total = 0;
  for (const n of [...tramo(-30, -1), ...tramo(1, 1127)]) {
    const G = OBRA.pieza(n);
    if (n !== 1122 && n !== 1127) assert.equal(G.length, OBRA.reloj.phi(n));
    for (const g of G) { vistos.add(g.lectura * 120 + g.rango); total++; }
  }
  assert.equal(total, 14400);
  assert.equal(vistos.size, 14400);
  /* Un glifo solo es blanco; el cubo tiene el matiz del fondo. */
  for (const n of tramo(1, 200)) {
    const e = OBRA.escena(OBRA.pieza(n), 0);
    if (OBRA.pieza(n).length === 1) assert.deepEqual(Array.from(e.glifos[0].color), [255, 255, 255]);
    const matiz = ([r, g, b]) => (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180 / Math.PI + 360) % 360, d = Math.abs(matiz(e.fondo) - matiz(e.cubo));
    assert.ok(Math.min(d, 360 - d) < 8, "escena " + n);
  }
  /* Sin glifos, el cubo es blanco sobre blanco. */
  const vacia = OBRA.escena(OBRA.pieza(1128), 0);
  assert.deepEqual([Array.from(vacia.fondo), Array.from(vacia.cubo), vacia.glifos.length], [[255, 255, 255], [255, 255, 255], 0]);
});

test("Thoughts: la velocidad es la amplitud de la firma; el tiempo, el de la manecilla más rápida", () => {
  const { OBRA, RELOJ } = obra("dear_thoughts.html"), paso = Math.min(...RELOJ.PASO), vueltas = {};
  /* El ángulo se calcula del instante, no se suma. */
  assert.doesNotMatch(leer("dear_thoughts.html"), /rotation\.y\s*\+=/);
  for (const p of RELOJ.P120) {
    const a = OBRA.amplitud(p), giro = (pasos) => OBRA.angulo(p, pasos * paso) / (2 * Math.PI);
    vueltas[a] = 120 / a;
    const casi = (x, y) => { const d = Math.abs(x - y) % 1; assert.ok(Math.min(d, 1 - d) < 1e-6); };
    casi(giro(1), a / 120);                                 // en un paso, tantos de los 120 como mide su amplitud
    casi(giro(120 / a), 0);                                 // la vuelta dura un número entero de pasos
    casi(giro(120 * 1e6 + 7), 7 * a / 120);
    casi(giro(0), 0);                                       // en el origen, todos paralelos
  }
  assert.deepEqual(vueltas, { 2: 60, 3: 40, 4: 30, 5: 24, 6: 20 });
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
  assert.deepEqual(lista, [["Poems", 539], ["Words", 649], ["Letters", 872], ["Thoughts", 1128]]);
  assert.doesNotMatch(leer("index.html"), /\b4\d\d \* DIA/);   // el plazo sale del reloj
  for (const [nombre, ultima] of lista) assert.ok(leer("dear_" + nombre.toLowerCase() + ".html").includes('RELOJ.obra("Dear: ' + nombre + '", ' + ultima + ")"));
});
