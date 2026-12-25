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
                 ["dear_words.html", 5387, 1, 5450, [5450, 1]]];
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
  assert.equal(obra("dear_poems.html").RELOJ.REGLAS, "DEC.25.2026");
  const HUELLAS = {
    "dear_poems.html": { "-55..-1": "9226e922135c2477333e3f3f889b271a", "1..27": "632b08a073d6fa427cb1b9fdff4dbb3b", "28..539": "1fbb817962083f1d7ac1ef6c56173004" },
    "dear_words.html": { "1..47": "2821d682ee731f015fdf44caae0cef32", "48..439": "31efbf4875804b09ead40d900ea4a88a" },
    "dear_letters.html": { "-72..-1": "6f8a5600a7450dc349790435d66dca9b", "1..872": "ec35c7c6f49bd2235ecc10f665b84ebb" },
    "dear_thoughts.html": { "-30..-1": "3a5a481fde31f98467507219e994e3a8", "1..2851": "8caf015c14c2ff32f6015e8edd388f7c" }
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
  const fin = { "dear_poems.html": [539, "MAR.5.2045"], "dear_words.html": [439, "MAY.28.2041"],
                "dear_letters.html": [872, "DEC.12.2057"], "dear_thoughts.html": [2851, "FEB.9.2126"] };
  const cuantos = { "dear_poems.html": (p) => p.recintos.length, "dear_words.html": (p) => p.palabras.length,
                    "dear_letters.html": (p) => p.letras.length, "dear_thoughts.html": (p) => p.length };
  for (const f of VIVAS) {
    const o = obra(f), { OBRA } = o, [ultima, fecha] = fin[f];
    for (const n of tramo(1, ultima - 1)) assert.ok(cuantos[f](OBRA.pieza(n)) > 0, f + " " + n);
    assert.equal(cuantos[f](OBRA.pieza(ultima)), 0);
    if (f !== "dear_thoughts.html") for (const n of [0, ultima + 1]) assert.equal(cuantos[f](OBRA.pieza(n)), 0);   // en la curva, la siguiente sería otra vez la misma
    assert.equal(OBRA.reloj.piezas(Date.UTC(2130, 0, 1)).length, ultima);
    assert.equal(OBRA.reloj.proxima(Date.UTC(2130, 0, 1)), Infinity);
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

test("Poems: una puerta por muro compartido y otra a la calle por cada grupo de recintos, donde cae su suma", () => {
  const { OBRA, RELOJ, CURVA } = obra("dear_poems.html"), curva = CURVA(OBRA.reloj.genoma, 113);
  const punto = new Map([null].concat(curva.puntos).map((P, i) => [RELOJ.P120[i].join(), P])), parte = 1 / 25;
  const E = 4 * parte;                                      // del eje de la esquina al centro de la puerta: medio muro, un muro y media puerta de 5
  const cae = (S, v, i, j) => i + E + (S[v ? 1 : 0] + 0.5) / 113 * (j - i - 2 * E);
  for (const n of [...tramo(-55, -1), ...tramo(1, 538)]) {
    const { recintos: R, puertas: P } = OBRA.pieza(n), dentro = (x, y) => R.findIndex((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
    const sumar = (L) => L.reduce((s, r) => curva.sumar(s, punto.get(R[r].perm.join())), null) || [0, 0];
    const fuera = new Set(), cola = [[-0.5, -0.5]];         // la calle
    while (cola.length) {
      const [x, y] = cola.pop();
      if (x < -1 || y < -1 || x > 6 || y > 6 || fuera.has(x + "," + y) || dentro(x, y) >= 0) continue;
      fuera.add(x + "," + y);
      cola.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    const une = R.map(() => new Set()), calle = [];
    for (const d of P) {
      const lados = [-0.01, 0.01].map((e) => (d.vertical ? dentro(d.muro + e, d.centro) : dentro(d.centro, d.muro + e))).filter((r) => r >= 0);
      if (lados.length === 2) {
        const [a, b] = lados, [A, B] = [R[a], R[b]];
        une[a].add(b); une[b].add(a);
        const [i, j] = d.vertical ? [Math.max(A.y, B.y), Math.min(A.y + A.h, B.y + B.h)] : [Math.max(A.x, B.x), Math.min(A.x + A.w, B.x + B.w)];
        assert.ok(Math.abs(d.centro - cae(sumar(lados), d.vertical, i, j)) < 1e-9);
      } else calle.push([lados[0], d]);
      for (const r of lados) {                              // entre la puerta y la esquina cabe un muro
        const [i, j] = d.vertical ? [R[r].y, R[r].y + R[r].h] : [R[r].x, R[r].x + R[r].w];
        assert.ok(d.centro >= i + E - 1e-9 && d.centro <= j - E + 1e-9);
      }
    }
    /* Cada grupo de recintos comunicados tiene una puerta a la calle, y solo una. */
    const grupo = (r) => { const g = [r]; for (const x of g) for (const q of une[x]) if (!g.includes(q)) g.push(q); return g.sort((a, b) => a - b); };
    assert.deepEqual(calle.map(([r]) => grupo(r).join()).sort(), [...new Set(R.map((_, r) => grupo(r).join()))].sort(), "pieza " + n);
    for (const [r, d] of calle) {
      const g = grupo(r), S = sumar(g), s = S.map((c) => 5 * (c + 0.5) / 113), lugares = [];
      for (const { x, y, w, h } of g.map((q) => R[q])) for (const [v, muro, f] of [[false, y, -0.5], [false, y + h, 0.5], [true, x, -0.5], [true, x + w, 0.5]]) {
        const [i, j] = v ? [y, y + h] : [x, x + w], libre = (c) => c >= i && c < j && fuera.has(v ? muro + f + "," + (c + 0.5) : c + 0.5 + "," + (muro + f));
        for (let a = i; a < j; a++) if (libre(a) && !libre(a - 1)) {
          let b = a;
          while (libre(b)) b++;
          lugares.push([Math.hypot(s[v ? 0 : 1] - muro, s[v ? 1 : 0] - cae(S, v, a, b)), v, muro, cae(S, v, a, b)]);
        }
      }
      const cerca = Math.min(...lugares.map((l) => l[0]));
      assert.ok(lugares.some((l) => l[0] < cerca + 1e-9 && l[1] === d.vertical && l[2] === d.muro && Math.abs(l[3] - d.centro) < 1e-9), "pieza " + n);
    }
    P.forEach((a, i) => P.slice(i + 1).forEach((b) => assert.ok(a.vertical !== b.vertical || a.muro !== b.muro || Math.abs(a.centro - b.centro) >= 6 * parte - 1e-9)));   // y entre dos puertas, otro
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
    return Object.assign((tipo, at) => svg.hijos.filter((h) => h.tipo === tipo && at in h.at).map((h) => Number(h.at[at])), { hijos: svg.hijos });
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
  /* Una abertura deja pasar una letra, con un muro a cada lado: 5 partes en Poems, 11 en Words. */
  const huecos = poems.hijos.filter((h) => h.at.fill === "#ffffff").map((h) => partes([Math.min(h.at.width, h.at.height), Math.max(h.at.width, h.at.height)]));
  assert.ok(huecos.length > 40 && huecos.every((h) => h[0] === 2 && h[1] === 5));
  const { OBRA: W } = obra("dear_words.html"), abiertas = tramo(1, 9).reduce((s, n) => s + W.pieza(n).aberturas.filter((v) => v !== null).length, 0);
  assert.equal(abiertas, 17);
  const largo = (a, b) => words("line", b).reduce((s, x, i) => s + x - words("line", a)[i], 0);
  assert.ok(Math.abs((largo("x1", "x2") + largo("y1", "y2")) / parte - (9 * 4 * 128 - 11 * abiertas)) < 1e-6);
  assert.deepEqual(partes(poems("text", "font-size")), [3]);
  assert.deepEqual(partes(words("text", "font-size")), [5]);
  assert.deepEqual(partes(letters("text", "font-size")), [5]);
  const y = svg.hijos.filter((h) => h.tipo === "text").map((h) => Number(h.at.y));
  assert.ok(y.slice(1).every((v, i) => [4, 8].includes(partes([v - y[i]])[0])));             // un renglón, o dos si uno está vacío
  /* El campo es el lado corto de la pantalla. Words y Letters dibujan la retícula en el mismo sitio, a una celda del borde; el
     muro de Words, hasta su esquina. La de Poems, a media. Time mide lo mismo que Words, y en Thoughts el cubo no pasa de ahí. */
  for (const f of ["dear_words.html", "dear_letters.html"]) assert.ok(leer(f).includes('<svg id="plan" viewBox="0 0 1680 1680"'));
  for (const f of ["dear_poems.html", "dear_words.html", "dear_letters.html"]) assert.match(leer(f), /#plan \{ display: block; width: 100%; height: 100%; \}/);
  assert.match(leer("dear_time.html"), /width: calc\(500vmin \/ 7\); height: calc\(500vmin \/ 7\);/);
  assert.match(leer("dear_thoughts.html"), /lejos = M \+ M \* 7 \/ 5 \/ corto\(\)/);
  assert.deepEqual(entre(words("line", "x1").concat(words("line", "x2"))).map((x) => Math.round(x * 10) / 10), [225.6, 1454.4]);
  assert.deepEqual(entre(letters("circle", "cx")), [240, 1440]);
  assert.match(leer("dear_poems.html"), /const CELDA = 1600 \/ 6;/);
  assert.ok(leer("dear_poems.html").includes("OBRA.dibujar(plan, actual, CELDA / 2, CELDA / 2, CELDA);"));
  /* Entre dos palabras, o entre una palabra y un muro, cabe un muro; entre dos letras, o entre una letra y una columna, una columna. */
  const aire = (a, b) => Math.hypot(Math.max(Math.abs(a.x - b.x) - (a.w + b.w) / 2, 0), Math.max(Math.abs(a.y - b.y) - (a.h + b.h) / 2, 0));
  const justo = 3 * parte - 1e-6;
  for (const [f, lista, piezas] of [["dear_words.html", "palabras", tramo(1, 438)], ["dear_letters.html", "letras", [...tramo(-72, -1), ...tramo(1, 871)]]]) {
    const { OBRA } = obra(f);
    for (const n of piezas) {
      const L = OBRA.pieza(n)[lista];
      L.forEach((a, i) => L.slice(i + 1).forEach((b) => assert.ok(aire(a, b) >= justo, f + " " + n)));
      for (const a of L) {
        if (lista === "palabras") assert.ok(Math.min(a.x - a.w / 2 - 240, 1440 - a.x - a.w / 2, a.y - a.h / 2 - 240, 1440 - a.y - a.h / 2) >= 1.5 * parte + justo);
        else for (let c = 0; c < 36; c++) assert.ok(aire(a, { x: 240 + c % 6 * 240, y: 240 + Math.floor(c / 6) * 240, w: 0, h: 0 }) >= 1.5 * parte + justo);
      }
    }
  }
});

test("Words: cada palabra sale una vez; el número de su punto es el de la siguiente", () => {
  const { OBRA, CURVA } = obra("dear_words.html"), vistas = new Set(), curva = CURVA(OBRA.reloj.genoma, 5387);
  assert.equal(OBRA.ORDEN.length, 5449);
  let total = 0;
  for (const n of tramo(1, 438)) for (const p of OBRA.palabras(n)) { vistas.add(p); total++; }
  assert.equal(total, 5449);
  assert.equal(vistas.size, 5449);
  assert.equal(OBRA.leidas(1), 0);
  assert.equal(OBRA.leidas(439), 5449);
  assert.deepEqual(Array.from(OBRA.palabras(438)), ["surely", "complicate"]);
  /* Todos los puntos llevan palabra, menos el cero. */
  const alfabeto = [...vistas].sort(), numero = new Map(curva.puntos.map((P, i) => [curva.clave(P), i])), puntos = curva.vueltas()[0].filter(Boolean);
  assert.equal(puntos.length, 5449);
  OBRA.ORDEN.forEach((p, k) => assert.equal(OBRA.ORDEN[(k + 1) % 5449], alfabeto[numero.get(curva.clave(puntos[k]))]));
  /* La curva también da 5.450 en el plano de 5.413; se toma el menor. */
  assert.equal(CURVA(OBRA.reloj.genoma, 5413).puntos.length, 5449);
});

test("Words: cada palabra, una vez, en su forma de diccionario", () => {
  const { OBRA } = obra("dear_words.html"), D = new Set(OBRA.ORDEN);
  /* Las que acaban en -s con su raíz dentro son otra palabra, no su plural ni su tercera persona. */
  const otras = "as ass athletics besides blues craps dynamics economics electronics genetics his its news odds olympics ours outdoors proceeds remains thanks yes yours";
  assert.equal([...D].filter((p) => p.endsWith("s") && D.has(p.slice(0, -1))).sort().join(" "), otras);
  assert.deepEqual([...D].filter((p) => /(ches|shes|sses|xes)$/.test(p) && D.has(p.slice(0, -2)) || p.endsWith("ies") && D.has(p.slice(0, -3) + "y")), []);
  for (const [si, no] of [["accept", "accepts accepted accepting"], ["big", "bigger biggest"], ["good", "better best goods"], ["be", "am is are was were been"], ["child", "children"],
                          ["i", "me"], ["this", "these"], ["color", "colour colours"], ["unite", "united"], ["book", "books"], ["trackback", "trackbacks"], ["go", "gonna went"]]) {
    assert.ok(D.has(si), si);
    for (const p of no.split(" ")) assert.ok(!D.has(p), p);
  }
  for (const p of "building meeting left thought pants news physics phone gym".split(" ")) assert.ok(D.has(p), p);
  for (const p of "amp exec info google owen".split(" ")) assert.ok(!D.has(p), p);
});

test("Words: el vano se abre donde cae la suma, en el muro más cercano de los cerrados; la última pieza no tiene salida", () => {
  const { OBRA, CURVA } = obra("dear_words.html"), curva = CURVA(OBRA.reloj.genoma, 5387), parte = 1200 / 125;
  const [a, b] = [240 + 10 * parte, 1440 - 10 * parte];     // entre la esquina y un vano de 11 partes cabe un muro
  let S = null, entrada = -1;
  for (const n of tramo(1, 438)) {
    const p = OBRA.pieza(n);
    S = p.palabras.reduce((s, c) => curva.sumar(s, c.punto), S);
    assert.ok(S);
    assert.equal(curva.clave(OBRA.vano(n).suma), curva.clave(S));
    assert.equal(p.aberturas.filter((v) => v !== null).length, n === 1 ? 1 : 2, "pieza " + n);
    if (n > 1) assert.equal(p.aberturas[entrada], OBRA.pieza(n - 1).aberturas[entrada]);
    const m = OBRA.vano(n).muro, lejos = [S[1], 5386 - S[0], 5386 - S[1], S[0]];
    assert.ok(m !== entrada && lejos.every((d, x) => x === entrada || d >= lejos[m]));
    assert.ok(Math.abs(p.aberturas[m] - (a + (S[m % 2] + 0.5) / 5387 * (b - a))) < 1e-9);
    entrada = m;
  }
  /* La suma de todas es el único punto que es su propio opuesto. Por ahí salen las últimas, y la pieza vacía no abre otro vano. */
  assert.equal(curva.sumar(S, S), null);
  assert.equal(curva.puntos.filter((P) => curva.sumar(P, P) === null).length, 1);
  const fin = OBRA.pieza(439).aberturas;
  assert.deepEqual(Array.from(fin, (v) => v !== null), [0, 1, 2, 3].map((m) => m === entrada));
  assert.equal(fin[entrada], OBRA.pieza(438).aberturas[entrada]);
  assert.deepEqual(Array.from(OBRA.pieza(440).aberturas), Array.from(fin));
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

test("Thoughts: 27 de las 30 escenas prenatales son las que su autor publicó en octubre", () => {
  /* La huella se tomó en su página del 10 de octubre de 2026 (dfe5967), en diez de las 120 lecturas, con las permutaciones,
     el lugar, la altura y todos los colores. Las otras tres, −9, −8 y −7, llevaban en ella menos glifos de los que pide Φ. */
  const { OBRA } = obra("dear_thoughts.html"), iguales = tramo(-30, -1).filter((n) => ![-9, -8, -7].includes(n));
  const vistas = iguales.map((n) => [0, 1, 2, 7, 23, 24, 59, 60, 88, 119].map((i) => {
    const e = OBRA.escena(OBRA.pieza(n), i);
    return [e.fondo, e.cubo, e.sceneSeed, e.S_global, e.desplazamiento, e.glifos.map((g) => [g.perm, g.color, g.x, g.y, g.z, g.alto])];
  }));
  assert.equal(huella(vistas), "032cc9bf83e00139f5a6acc01fa92312");
});

test("Thoughts: cada escena tiene los glifos que pide Φ, se sostiene en las 120 lecturas y no sale dos veces", () => {
  const { OBRA } = obra("dear_thoughts.html"), vistas = new Set();
  for (const n of [...tramo(-30, -1), ...tramo(1, 2850)]) {
    const P = OBRA.pieza(n), rangos = P.map((p) => p.join("")), escena = rangos.join(" ");
    assert.equal(new Set(rangos).size, OBRA.reloj.phi(n), "pieza " + n);
    assert.deepEqual([...rangos].sort(), rangos);           // por rango
    assert.ok(OBRA.admisible(P));
    assert.ok(!vistas.has(escena), "la escena " + n + " ya había salido");
    vistas.add(escena);
  }
  /* Se acaba cuando cada permutación ha estado sola una vez. El cubo vacío tiene los colores que la página de octubre daba a
     una escena sin permutaciones: #775379 y #5d89be. */
  assert.equal([...vistas].filter((e) => e.length === 5).length, 120);
  assert.equal(OBRA.reloj.phi(2851), 1);
  const { fondo, cubo, glifos } = OBRA.escena(OBRA.pieza(2851), 0);
  assert.deepEqual([fondo, cubo, glifos], [[119, 83, 121], [93, 137, 190], []]);
});

test("Thoughts: cinco amplitudes, cinco velocidades; el tiempo, el de la manecilla más rápida", () => {
  const { OBRA, RELOJ } = obra("dear_thoughts.html"), paso = Math.min(...RELOJ.PASO), vueltas = {};
  /* El ángulo se calcula del instante, no se suma. */
  assert.doesNotMatch(leer("dear_thoughts.html"), /rotation\.y\s*\+=/);
  for (const p of RELOJ.P120) {
    const v = OBRA.velocidad(p), giro = (pasos) => OBRA.angulo(p, pasos * paso) / (2 * Math.PI);
    assert.equal(v, OBRA.amplitud(p) - 1);
    vueltas[v] = 120 / v;
    const casi = (x, y) => { const d = Math.abs(x - y) % 1; assert.ok(Math.min(d, 1 - d) < 1e-6); };
    casi(giro(1), v / 120);                                 // en un paso, tantas partes de 120 como dice su velocidad
    casi(giro(120 / v), 0);                                 // la vuelta dura un número entero de pasos
    casi(giro(120 * 1e6 + 7), 7 * v / 120);
    casi(giro(0), 0);                                       // al nacer, todos de frente
    casi(2 * giro(60), 0);                                  // y cada 60 pasos: la placa tiene dos caras iguales
  }
  assert.deepEqual(vueltas, { 1: 120, 2: 60, 3: 40, 4: 30, 5: 24 });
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
  assert.deepEqual(lista, [["Poems", 539], ["Words", 439], ["Letters", 872], ["Thoughts", 2851]]);
  assert.doesNotMatch(leer("index.html"), /\b4\d\d \* DIA/);   // el plazo sale del reloj
  for (const [nombre, ultima] of lista) assert.ok(leer("dear_" + nombre.toLowerCase() + ".html").includes('RELOJ.obra("Dear: ' + nombre + '", ' + ultima + ")"));
});
