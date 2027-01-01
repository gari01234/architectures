/* Lo que no debe cambiar. Uso:  node --test  */
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { armar } from "../fuente/armar.mjs";
import { obra, letra, huella, tramo, ver, leer, paginas } from "./cargar.mjs";

const VIVAS = ["dear_poems.html", "dear_words.html", "dear_color.html", "dear_letters.html", "dear_thoughts.html"];
/* Hasta cuándo se miran sus nacimientos: los de Color duran 46.549 años. */
const hasta = (f) => (f === "dear_color.html" ? 1e9 : Infinity);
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
    assert.doesNotMatch(html, /Europe\/|timeZone|toLocale/, f + ": las fechas van en la hora universal");
  }
});

test("el origen se calcula: el primer día de fertilidad 5 desde la referencia", () => {
  const { RELOJ } = obra("dear_poems.html");
  assert.equal(RELOJ.REFERENCIA, "MAY.16.2026");
  assert.equal(RELOJ.NATAL, "JUN.22.2026");
  assert.equal(new Date(RELOJ.ORIGEN).toISOString(), "2026-06-22T00:00:00.000Z");      // en la hora universal
  assert.deepEqual(Array.from(RELOJ.PASO, (p) => Math.round(5 * Math.log2(p))), [1, 98, 115, 54, 89]);
});

test("cada obra nace cuando le toca", () => {
  const primera = { "dear_poems.html": ["5,3,1,4,2", "JUL.10.2026"], "dear_words.html": ["1,3,2,4,5", "OCT.16.2026"],
                    "dear_letters.html": ["1,5,4,2,3", "JUN.18.2027"], "dear_thoughts.html": ["1,2,5,4,3", "AUG.23.2027"],
                    "dear_color.html": ["1,2,3,4,5", "JAN.3.2027"] };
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
    for (const s of [...OBRA.reloj.prenatales(), ...OBRA.reloj.nacimientos(0, hasta(f))]) {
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

test("qué pieza se ve lo da la segunda manecilla más rápida: al nacer una, ella; en cada paso, la anterior", () => {
  for (const f of VIVAS) {
    const { OBRA, RELOJ } = obra(f), R = OBRA.reloj, orden = [...RELOJ.PASO].sort((a, b) => a - b), P = orden[1] * 1000;
    assert.equal(Math.round(P / 6000) / 10, 29.7, "minutos por paso");
    const vivas = [...R.nacimientos(0, hasta(f))].map((s, i) => ({ n: i + 1, ms: RELOJ.ORIGEN + s * 1000 }));
    const ve = (ms) => { const l = R.piezas(ms); return l[R.vista(l, ms)].n; };
    /* El número del paso, contado aparte: la cifra que enseña Time es ese número, de cinco en cinco. */
    const i = RELOJ.PASO.indexOf(orden[1]);
    for (const ms of [0.5, 7.25, 1234.5].map((k) => RELOJ.ORIGEN + k * P)) assert.equal(RELOJ.cifra(i, RELOJ.segundos(ms)), RELOJ.pasos(ms) % 5 + 1);
    /* Con las que hay hoy y con las que habrá: al nacer se ve ella, también al final del mismo paso; después, una por paso hacia atrás, y ninguna sin nacer. */
    for (const k of [1, 2, Math.min(27, vivas.length - 1), vivas.length - (hasta(f) < Infinity)]) {
      const nace = vivas[k - 1].ms, otra = k < vivas.length ? vivas[k].ms : Infinity, empieza = RELOJ.ORIGEN + RELOJ.pasos(nace) * P;
      assert.equal(ve(nace + 20), k, f); assert.equal(ve(empieza + P - 50), k, f);
      for (const j of [1, 2, 3, k - 1, k, k + 1, 2 * k + 1]) { const ms = empieza + (j + 0.5) * P; if (ms < otra) assert.equal(ve(ms), k - j % k, f + " pieza " + k + ", paso " + j); }
    }
  }
  /* Antes de la primera, las prenatales, con la misma regla: de la más próxima hacia atrás, y en una vuelta salen todas. */
  const { OBRA, RELOJ } = obra("dear_letters.html"), R = OBRA.reloj, l = R.piezas(RELOJ.ORIGEN), P = [...RELOJ.PASO].sort((a, b) => a - b)[1] * 1000;
  const vistas = tramo(0, l.length - 1).map((k) => l[R.vista(l, RELOJ.ORIGEN + (k + 0.5) * P)].n);
  assert.equal(new Set(vistas).size, l.length);
  assert.ok(vistas.slice(1).every((n, k) => n === vistas[k] - 1 || (vistas[k] === -l.length && n === -1)));
  /* Y es lo que la página enseña al entrar y con la página abierta. */
  const umbral = leer("fuente/umbral.js");
  assert.match(umbral, /ver\(reloj\.vista\(piezas, ahora\)\)/);
  assert.doesNotMatch(umbral, /aqui = piezas\.length - 1/);
});

test("quien tiene la página abierta ve cada nacimiento, la mire cuando la mire", () => {
  /* Lo que hace la página: mira el reloj una vez por segundo, y vuelve a contar si la manecilla ha dado un paso o si ya ha nacido la que esperaba. */
  assert.match(leer("fuente/umbral.js"), /if \(RELOJ\.pasos\(ahora\) === paso && ahora < proxima \+ 20\) return;/);
  for (const f of VIVAS) {
    const { OBRA, RELOJ } = obra(f), R = OBRA.reloj;
    for (const s of [...R.nacimientos(0, 1e8)].slice(0, 12)) for (let fase = -20; fase <= 20; fase++) {
      const nace = RELOJ.ORIGEN + s * 1000;
      let paso = NaN, proxima = 0, n = 0;
      for (let k = -7; k <= 7; k++) {
        const ahora = Math.floor(nace) + fase + 1000 * k;
        if (RELOJ.pasos(ahora) === paso && ahora < proxima + 20) continue;
        const l = R.piezas(ahora);
        paso = RELOJ.pasos(ahora); proxima = R.proxima(ahora); n = l[R.vista(l, ahora)].ms;
      }
      assert.ok(Math.abs(n - nace) < 1, f + " " + new Date(nace).toISOString() + " " + fase);
    }
  }
});

test("la curva: cada genoma tiene, en el plano de su obra, los puntos que la obra necesita", () => {
  const casos = [["dear_poems.html", 113, 120, 120], ["dear_letters.html", 16231, 16225, 16225], ["dear_words.html", 1079633, 1078125, 15625],
                 ["dear_color.html", 4133, 4112, 257], ["dear_color.html", 769, 774, 258], ["dear_color.html", 1021, 1036, 259]];
  for (const [f, q, elementos, largo] of casos) {
    const { CURVA, OBRA } = obra(f), g = OBRA.reloj.genoma, c = CURVA(g, q), v = c.vuelta(largo);
    assert.equal(c.puntos.length + 1, elementos, f);        // con el cero
    assert.equal(v.length, largo - 1);
    assert.equal(c.sumar(v.at(-1), v[0]), null);
    assert.equal(new Set(v.map(c.clave)).size, largo - 1);
    /* Los puntos cumplen la ecuación y se suman en cualquier orden. */
    for (const [x, y] of c.puntos)
      assert.equal((y * y + g[0] * x * y + g[2] * y) % q, ((x * x % q) * x + g[1] * x * x + g[3] * x + g[4]) % q);
    for (let i = 0; i < 300; i++) {
      const [P, Q, R] = [7919, 104729, 1299709].map((k) => c.puntos[i * k % c.puntos.length]);
      assert.equal(c.clave(c.sumar(c.sumar(P, Q), R)), c.clave(c.sumar(P, c.sumar(Q, R))));
      assert.equal(c.sumar(P, c.opuesto(P)), null);
    }
  }
});

test("la curva: ningún plano menor de lado primo da la vuelta que la obra necesita", () => {
  for (const [f, plano, largo] of [["dear_poems.html", 113, 120], ["dear_words.html", 1079633, 15625], ["dear_letters.html", 16231, 16225],
                                    ["dear_color.html", 4133, 257], ["dear_color.html", 769, 258], ["dear_color.html", 1021, 259]]) {
    const { CURVA, OBRA } = obra(f), G = OBRA.reloj.genoma, [a, b, c, d, e] = G, hay = [];
    const compuesto = new Uint8Array(plano + 1), primo = (n) => !compuesto[n], divisores = tramo(2, largo).filter((k) => largo % k === 0 && tramo(2, Math.floor(Math.sqrt(k))).every((j) => k % j));
    for (let k = 2; k * k <= plano; k++) if (primo(k)) for (let j = k * k; j <= plano; j += k) compuesto[j] = 1;
    for (let p = 5; p <= plano; p++) {
      /* Una curva tiene entre (√p − 1)² y (√p + 1)² puntos: ahí ha de caer un múltiplo del largo. */
      const [menos, mas] = [-1, 1].map((k) => (Math.sqrt(p) + k) ** 2 / largo), posibles = tramo(Math.max(1, Math.ceil(menos)), Math.floor(mas)).map((k) => k * largo);
      if (!primo(p) || !posibles.length) continue;
      const curva = CURVA(G, p), veces = (n, P) => { let R = null; for (; n; n = Math.floor(n / 2), P = curva.sumar(P, P)) if (n % 2) R = curva.sumar(R, P); return R; };
      /* La de Words pasa por (−2, 1) en todos los planos. Si tuviera N puntos, N veces ese sería el cero: así se descartan casi todos sin contar. */
      if (f === "dear_words.html" && posibles.every((N) => veces(N, [p - 2, 1]))) continue;
      /* Para cada x, y² + (ax + c)·y = f(x) tiene tantas soluciones como raíces tiene (ax + c)² + 4·f(x). */
      const raices = new Uint8Array(p);
      for (let t = 0; t < p; t++) raices[t * t % p]++;
      let puntos = 1;
      for (let x = 0; x < p; x++) { const h = (a * x + c) % p, g = ((((x + b) * x + d) % p) * x + e) % p; puntos += raices[(h * h + 4 * g) % p]; }
      if (puntos % largo) continue;
      /* No basta que sean tantos: ha de haber uno cuya vuelta mida justo eso. */
      if (curva.puntos.some((P) => !veces(largo, P) && divisores.every((k) => veces(largo / k, P)))) hay.push(p);
    }
    assert.deepEqual(hay, [plano], f);
  }
});

/* Si cambia una huella, han cambiado las reglas: cambia también su fecha, en fuente/reloj.js. */
test("lo nacido no cambia, y lo que falta por nacer ya está fijado", () => {
  assert.equal(obra("dear_poems.html").RELOJ.REGLAS, "DEC.28.2026");
  const HUELLAS = {
    "dear_poems.html": { "-55..-1": "b3fba5be0c0bb0dc7fc3403161ffe471", "1..27": "57812fbf55f4c039693ac17297712e65", "28..539": "f2553333e00d3ca80419b730ce63bbc7" },
    "dear_words.html": { "1..47": "cd0b4ed58bdcd75ba617b3a0a2f5b8ca", "48..1258": "902b644c89a861513e3d4cb90dbbf0af" },
    "dear_color.html": { "-49..-1": "b42bddcad55bf6d790bdc9f6d2bdecdc", "1..53": "186754593cec00ebb6425c4e722b89c1", "54..5000": "96ecc6027ca14915f6aa1f165e89c149" },
    "dear_letters.html": { "-72..-1": "d885e30f8e307134620debfe464c7d41", "1..641": "1a906f878f9eb3a275e76608d127cf77" },
    "dear_thoughts.html": { "-30..-1": "572f781e2d1d29705d5796fac1b606dd", "1..2851": "20c99a12c6f41debddfe2ef63a561017" }
  };
  for (const f of VIVAS) {
    const { OBRA } = obra(f);
    for (const k in HUELLAS[f]) {
      const [a, b] = k.split("..").map(Number);
      assert.equal(huella(tramo(a, b).map((n) => ver[f](OBRA, n))), HUELLAS[f][k], f + " " + k);
    }
  }
});

test("se acaban igual: una última pieza sin nada, y ninguna más", () => {
  const fin = { "dear_poems.html": [539, "MAR.5.2045", (p) => p.recintos.length], "dear_words.html": [1258, "JUN.18.2069", (p) => p.palabras.length],
                "dear_letters.html": [641, "NOV.19.2049", (p) => p.letras.length], "dear_thoughts.html": [2851, "FEB.9.2126", (p) => p.length] };
  for (const f in fin) {
    const o = obra(f), { OBRA } = o, [ultima, fecha, cuantos] = fin[f];
    for (const n of tramo(1, ultima - 1)) assert.ok(cuantos(OBRA.pieza(n)) > 0, f + " " + n);
    assert.equal(cuantos(OBRA.pieza(ultima)), 0);
    if (f !== "dear_thoughts.html") for (const n of [0, ultima + 1]) assert.equal(cuantos(OBRA.pieza(n)), 0);   // en la curva, la siguiente sería otra vez la misma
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

test("Poems: una puerta por muro compartido y otra al exterior por cada grupo de recintos, en su lado más largo, donde cae la suma", () => {
  const { OBRA, RELOJ, CURVA } = obra("dear_poems.html"), curva = CURVA(OBRA.reloj.genoma, 113);
  const punto = new Map([null].concat(curva.puntos).map((P, i) => [RELOJ.P120[i].join(), P])), parte = 1 / 25;
  const E = 4 * parte;                                      // del eje de la esquina al centro de la puerta: medio muro, un muro y media puerta de 5
  const cae = (S, v, i, j) => i + E + (S[v ? 1 : 0] + 0.5) / 113 * (j - i - 2 * E);
  for (const n of [...tramo(-55, -1), ...tramo(1, 538)]) {
    const { recintos: R, puertas: P } = OBRA.pieza(n), dentro = (x, y) => R.findIndex((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
    const sumar = (L) => L.reduce((s, r) => curva.sumar(s, punto.get(R[r].perm.join())), null) || [0, 0];
    const fuera = new Set(), cola = [[-0.5, -0.5]];         // el exterior
    while (cola.length) {
      const [x, y] = cola.pop();
      if (x < -1 || y < -1 || x > 6 || y > 6 || fuera.has(x + "," + y) || dentro(x, y) >= 0) continue;
      fuera.add(x + "," + y);
      cola.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    const une = R.map(() => new Set()), salidas = [];
    for (const d of P) {
      const lados = [-0.01, 0.01].map((e) => (d.vertical ? dentro(d.muro + e, d.centro) : dentro(d.centro, d.muro + e))).filter((r) => r >= 0);
      if (lados.length === 2) {
        const [a, b] = lados, [A, B] = [R[a], R[b]];
        une[a].add(b); une[b].add(a);
        const [i, j] = d.vertical ? [Math.max(A.y, B.y), Math.min(A.y + A.h, B.y + B.h)] : [Math.max(A.x, B.x), Math.min(A.x + A.w, B.x + B.w)];
        assert.ok(Math.abs(d.centro - cae(sumar(lados), d.vertical, i, j)) < 1e-9);
      } else salidas.push([lados[0], d]);
      for (const r of lados) {                              // entre la puerta y la esquina cabe un muro
        const [i, j] = d.vertical ? [R[r].y, R[r].y + R[r].h] : [R[r].x, R[r].x + R[r].w];
        assert.ok(d.centro >= i + E - 1e-9 && d.centro <= j - E + 1e-9);
      }
    }
    /* Cada grupo de recintos comunicados tiene una puerta al exterior, y solo una. */
    const grupo = (r) => { const g = [r]; for (const x of g) for (const q of une[x]) if (!g.includes(q)) g.push(q); return g.sort((a, b) => a - b); };
    assert.deepEqual(salidas.map(([r]) => grupo(r).join()).sort(), [...new Set(R.map((_, r) => grupo(r).join()))].sort(), "pieza " + n);
    for (const [r, d] of salidas) {
      const g = grupo(r), S = sumar(g), s = S.map((c) => 5 * (c + 0.5) / 113), lugares = [];
      for (const { x, y, w, h } of g.map((q) => R[q])) for (const [v, muro, f] of [[false, y, -0.5], [false, y + h, 0.5], [true, x, -0.5], [true, x + w, 0.5]]) {
        const [i, j] = v ? [y, y + h] : [x, x + w], libre = (c) => c >= i && c < j && fuera.has(v ? muro + f + "," + (c + 0.5) : c + 0.5 + "," + (muro + f));
        for (let a = i; a < j; a++) if (libre(a) && !libre(a - 1)) {
          let b = a;
          while (libre(b)) b++;
          lugares.push([Math.hypot(s[v ? 0 : 1] - muro, s[v ? 1 : 0] - cae(S, v, a, b)), v, muro, cae(S, v, a, b), b - a]);
        }
      }
      const largo = Math.max(...lugares.map((l) => l[4])), largos = lugares.filter((l) => l[4] === largo), cerca = Math.min(...largos.map((l) => l[0]));
      assert.ok(largos.some((l) => l[0] < cerca + 1e-9 && l[1] === d.vertical && l[2] === d.muro && Math.abs(l[3] - d.centro) < 1e-9), "pieza " + n);
    }
    P.forEach((a, i) => P.slice(i + 1).forEach((b) => assert.ok(a.vertical !== b.vertical || a.muro !== b.muro || Math.abs(a.centro - b.centro) >= 6 * parte - 1e-9)));   // y entre dos puertas, otro
  }
});

test("las medidas: 125 partes; entre dos palabras o dos letras, la medida de una letra", () => {
  /* Un documento mínimo, para leer lo que dibuja cada obra. */
  const nodo = (tipo) => ({ tipo, at: {}, hijos: [], setAttribute(k, v) { this.at[k] = v; }, appendChild(h) { this.hijos.push(h); },
    getContext: () => ({ measureText: () => ({ actualBoundingBoxAscent: 754, width: 0 }) }) });
  globalThis.document = { createElementNS: (_, tipo) => nodo(tipo), createElement: nodo };
  const dibujo = (f, ...lugar) => {
    const { OBRA } = obra(f), svg = nodo("svg");
    for (const n of tramo(1, 9)) OBRA.dibujar(svg, OBRA.pieza(n), ...lugar);
    return Object.assign((tipo, at) => svg.hijos.filter((h) => h.tipo === tipo && at in h.at).map((h) => Number(h.at[at])), { hijos: svg.hijos });
  };
  const parte = 1200 / 125, alto = 0.754 * 5, partes = (L) => [...new Set(L.map((x) => Math.round(x / parte * 1000) / 1000))], entre = (L) => [Math.min(...L), Math.max(...L)];
  const words = dibujo("dear_words.html"), letters = dibujo("dear_letters.html"), poems = dibujo("dear_poems.html", 200, 200, 240);
  /* Una casa de un solo recinto: los renglones de su poema. */
  const { OBRA: P } = obra("dear_poems.html"), svg = nodo("svg"), una = tramo(1, 24).find((n) => P.pieza(n).recintos.length === 1);
  P.dibujar(svg, P.pieza(una), 200, 200, 240);
  delete globalThis.document;
  assert.deepEqual(partes(poems("rect", "stroke-width")), [1]);
  assert.deepEqual(partes(words("line", "stroke-width")), [alto]);              // el muro, lo que alza la letra
  assert.deepEqual(partes(letters("circle", "r")), [alto / 2]);
  /* Una abertura deja pasar una letra, con un muro a cada lado: 5 partes en Poems, 12,54 en Words. */
  const huecos = poems.hijos.filter((h) => h.at.fill === "#ffffff").map((h) => partes([Math.min(h.at.width, h.at.height), Math.max(h.at.width, h.at.height)]));
  assert.ok(huecos.length > 40 && huecos.every((h) => h[0] === 2 && h[1] === 5));
  const { OBRA: W } = obra("dear_words.html"), abiertas = tramo(1, 9).reduce((s, n) => s + W.pieza(n).aberturas.filter((v) => v !== null).length, 0);
  assert.equal(abiertas, 17);
  const largo = (a, b) => words("line", b).reduce((s, x, i) => s + x - words("line", a)[i], 0);
  assert.ok(Math.abs((largo("x1", "x2") + largo("y1", "y2")) / parte - (9 * 4 * (125 + alto) - (5 + 2 * alto) * abiertas)) < 1e-6);
  assert.deepEqual(partes(poems("text", "font-size")), [3]);
  assert.deepEqual(partes(words("text", "font-size")), [5]);
  assert.deepEqual(partes(letters("text", "font-size")), [5]);
  const y = svg.hijos.filter((h) => h.tipo === "text").map((h) => Number(h.at.y));
  assert.ok(y.slice(1).every((v, i) => [4, 8].includes(partes([v - y[i]])[0])));             // un renglón, o dos si uno está vacío
  /* El campo es el lado corto de la pantalla. Words y Letters dibujan la retícula en el mismo sitio, a una celda del borde; el
     muro de Words, hasta su esquina. La de Poems, a media. Time mide lo mismo que Words, y su cifra, la celda. */
  for (const f of ["dear_words.html", "dear_letters.html"]) assert.ok(leer(f).includes('<svg id="plan" viewBox="0 0 1680 1680"'));
  for (const f of ["dear_poems.html", "dear_words.html", "dear_letters.html"]) assert.match(leer(f), /#plan \{ display: block; width: 100%; height: 100%; \}/);
  assert.match(leer("dear_time.html"), /width: calc\(500vmin \/ 7\); height: calc\(500vmin \/ 7\);/);
  assert.match(leer("dear_time.html"), /\n  font: 400 calc\(100vmin \/ 7 \* var\(--k\)\)\/1 /);
  /* Entre dos letras no hay más aire que el suyo: una palabra mide lo que sus letras. */
  const { ancho } = letra("dear_words.html").LETRA;
  assert.ok(["SILENCE", "WAVE", "KNOWLEDGE"].every((p) => Math.abs(ancho(p) - [...p].reduce((s, c) => s + ancho(c), 0)) < 1e-12));
  assert.deepEqual(entre(words("line", "x1").concat(words("line", "x2"))).map((x) => Math.round(x * 10) / 10), [221.9, 1458.1]);
  assert.deepEqual(entre(letters("circle", "cx")), [240, 1440]);
  assert.match(leer("dear_poems.html"), /const CELDA = 1600 \/ 6;/);
  assert.ok(leer("dear_poems.html").includes("OBRA.dibujar(plan, actual, CELDA / 2, CELDA / 2, CELDA);"));
  /* Entre dos palabras, entre dos letras, y entre ellas y un muro o una columna, queda la medida de una letra. */
  const aire = (a, b) => Math.hypot(Math.max(Math.abs(a.x - b.x) - (a.w + b.w) / 2, 0), Math.max(Math.abs(a.y - b.y) - (a.h + b.h) / 2, 0));
  const justo = 5 * parte - 1e-6;
  for (const [f, lista, piezas] of [["dear_words.html", "palabras", tramo(1, 1257)], ["dear_letters.html", "letras", [...tramo(-72, -1), ...tramo(1, 640)]]]) {
    const { OBRA } = obra(f);
    for (const n of piezas) {
      const L = OBRA.pieza(n)[lista];
      L.forEach((a, i) => L.slice(i + 1).forEach((b) => assert.ok(aire(a, b) >= justo, f + " " + n)));
      for (const a of L) {
        if (lista === "palabras") assert.ok(Math.min(a.x - a.w / 2 - 240, 1440 - a.x - a.w / 2, a.y - a.h / 2 - 240, 1440 - a.y - a.h / 2) >= alto / 2 * parte + justo);
        else for (let c = 0; c < 36; c++) assert.ok(aire(a, { x: 240 + c % 6 * 240, y: 240 + Math.floor(c / 6) * 240, w: 0, h: 0 }) >= alto / 2 * parte + justo);
      }
    }
  }
});

test("Words: cada palabra sale una vez; de izquierda a derecha, los puntos las llevan por su número", () => {
  const { OBRA, RELOJ, CURVA } = obra("dear_words.html"), vistas = new Set(), curva = CURVA(OBRA.reloj.genoma, 1079633), N = 15624;
  assert.equal(OBRA.ORDEN.length, N);
  let total = 0;
  for (const n of tramo(1, 1258)) for (const p of OBRA.palabras(n)) { vistas.add(p); total++; }
  assert.equal(total, N);
  assert.equal(vistas.size, N);
  assert.equal(OBRA.leidas(1), 0);
  assert.equal(OBRA.leidas(1258), N);
  assert.deepEqual(Array.from(OBRA.palabras(1257)), ["vanguard", "blind"]);
  /* Son los puntos de un cuadrado de 125 × 125 partes, menos el cero. Cada punto de la vuelta lleva una palabra. El número de una palabra es el primero de la secuencia que dan el
     genoma y ella misma: no depende de la lista ni del alfabeto. */
  const puntos = curva.vuelta(N + 1), numero = (p) => RELOJ.desde("1,3,2,4,5#" + p.toUpperCase())();
  assert.equal(N, 125 * 125 - 1);
  assert.equal(puntos.length, N);
  assert.equal(new Set(OBRA.ORDEN.map(numero)).size, N);
  const lleva = puntos.map((P, k) => [P, numero(OBRA.ORDEN[k])]).sort((A, B) => A[0][0] - B[0][0] || A[0][1] - B[0][1]);
  assert.ok(lleva.every((x, i) => i === 0 || x[1] > lleva[i - 1][1]));
});

test("Words: cada palabra, una vez", () => {
  const { OBRA } = obra("dear_words.html"), { LETRA } = letra("dear_words.html"), D = new Set(OBRA.ORDEN);
  assert.ok(OBRA.ORDEN.every((p) => /^[a-zñé]+$/.test(p) && (p.length > 1 || p === "a" || p === "i")));
  assert.deepEqual(OBRA.ORDEN.filter((p) => /[ñé]/.test(p)).sort(), ["fiancé", "fiancée", "jalapeño", "piñata", "sauté", "touché"].sort());   // las que la mayoría escribe con acento
  assert.ok(OBRA.ORDEN.every((p) => LETRA.ancho(p.toUpperCase()) > 0));
  /* Las que acaban en -s con su raíz dentro son otra palabra, no su plural ni su tercera persona. */
  const otras = "academics aids amends arms as ass athletics ballistics balls bananas bangs belongings besides bios blues boxers braces briefs caps cheers corps customs damages dues economics electronics ergonomics financials genetics goods graphics greens grounds guts hers his hiss hives honors indoors insides its linguistics manners means mechanics news nuts odds optics ours outdoors peeps premises proceeds props puss quarters regards remains res robotics scrubs semantics shorts smarts socials sometimes statistics teens thanks theirs tights tops trunks vitals whoops wits woods yes yours";
  assert.equal([...D].filter((p) => p.endsWith("s") && D.has(p.slice(0, -1))).sort().join(" "), otras);
  assert.deepEqual([...D].filter((p) => /(ches|shes|sses|xes)$/.test(p) && D.has(p.slice(0, -2)) || p.endsWith("ies") && D.has(p.slice(0, -3) + "y")).sort(), ["glasses", "humanities", "riches", "thirties", "twenties"]);
  /* Una palabra y lo que es ella misma: su plural, las formas de un verbo, los grados, otra grafía, una errata. */
  for (const [si, no] of [["book", "books"], ["child", "children"], ["this", "these"], ["go", "went goes"], ["be", "am is are was were been"], ["receive", "receives received receiving"], ["paint", "painted"], ["lock", "locked"], ["injure", "injured"], ["vaccinate", "vaccinated"], ["date", "dating"], ["you", "yous"], ["yourself", "yourselves"], ["quiet", "quieter"], ["disprove", "disproven"], ["inhabit", "inhabited"], ["a", "an"], ["drive", "driving"], ["leg", "legs"], ["genital", "genitals"], ["abduct", "abducted"], ["corp", "corporations"],
                          ["big", "bigger biggest"], ["grey", "gray"], ["ok", "okay"], ["yeah", "yea"], ["color", "colour colours"], ["definitely", "definately"]]) {
    assert.ok(D.has(si), si);
    for (const p of no.split(" ")) assert.ok(!D.has(p), p);
  }
  /* Formas que son además otra palabra, palabras cortas y siglas que se leen, y lo que se escribe con mayúscula sin ser de uno solo. */
  for (const p of ("left lit saw thought building meeting broken tired including less more later news vid temp exec aids milf lmao rofl corp frisbee snickers cannot gonna bruh " +
    "january monday easter mexican english christian muslim jewish democrat republican north scorpio hobbit griffin").split(" ")) assert.ok(D.has(p), p);
  /* Un verbo no tiene plural: beings es de being, el ser, y no de be. */
  for (const p of "being meaning drawing opening writing reading teaching hearing".split(" ")) { assert.ok(D.has(p), p); assert.ok(!D.has(p + "s"), p + "s"); }
  /* No están en el diccionario, y la gente las usa como palabras. */
  for (const p of "teamfight jutsu skinline dafuq morb".split(" ")) assert.ok(D.has(p), p);
  /* Cuentan igual con mayúscula (Yin and Yang, US Marshals), y si un juego nombra con ellas una clase (T4 fractals, a tek suit). */
  for (const p of "yin yang marshal mosaic lupus haiku fractal tek cavalier haki godskin ironman".split(" ")) assert.ok(D.has(p), p);
  /* Una compuesta es otra palabra que las dos que la forman. Una expresión a la que solo le falta el espacio, no: cuenta para sus palabras. Con acento o sin él, como la escribe más gente. */
  for (const p of "nutjob hotdog cellphone icecream videogame longtime shitshow highschool tshirt xray deadline oftentimes fiancé fiancée piñata touché jalapeño sauté cafe cliche".split(" ")) assert.ok(D.has(p), p);
  for (const p of "alot atleast ofcourse everytime aswell noone eachother infront thankyou bestfriend someway ahold awhile moreso forsure yessir ala onsite fiance pinata sauteed".split(" ")) assert.ok(!D.has(p), p);
  /* En su forma de diccionario; y en plural, si en ese sentido no se puede decir de uno. */
  for (const p of "hormone suburb mechanic hospitalize antics scissors outskirts belongings leggings folks algae".split(" ")) assert.ok(D.has(p), p);
  for (const p of "outskirt legging folk alga crossroad goosebump drove".split(" ")) assert.ok(!D.has(p), p);
  /* Ni una que separada dice lo mismo, ni la mitad de otra, ni la misma escrita de otra manera. */
  for (const p of "ingame defacto transwoman moreso forsure fashioned intentioned guinea newb femme equivalence competency".split(" ")) assert.ok(!D.has(p), p);
  /* Una forma es otra palabra si dice algo que la suya no dice, si dice cómo es o cómo está alguien, o si nombra otra cosa. */
  for (const p of "used lost done gone born stuck stoned gifted latest married divorced retired employed intrigued offended panicked rested demanding caring cooking filling voting suffering missing said hung droves glasses arms goods customs shorts nuts tops peeps".split(" ")) assert.ok(D.has(p), p);
  for (const p of "glass arm good custom short nut use lose do go stick stone gift late marry divorce offend demand care cook fill miss".split(" ")) assert.ok(D.has(p), p);
  /* También son un nombre: entran por las veces en que son la palabra. Las que solo son un nombre, no. */
  for (const p of "rose mark bill grace hope frank nick joe karen chuck daisy pierce walker".split(" ")) assert.ok(D.has(p), p);
  for (const p of "owen john gale scotia springer riven kali lalo christ amazon reddit dell surrey costa sabbath alfredo appalachian".split(" ")) assert.ok(!D.has(p), p);
  /* Siglas, abreviaturas, trozos, otras lenguas, otro inglés, dos palabras pegadas, lo que lleva apóstrofo. */
  for (const p of "diy wtf omg dna non multi quo la el mum whilst dont yall owo".split(" ")) assert.ok(!D.has(p), p);
});

test("Words: ninguna palabra sale por lo que significa: decide cuánta gente la escribió", () => {
  const { OBRA } = obra("dear_words.html"), D = new Set(OBRA.ORDEN);
  for (const p of "nigga fag cunt whore tranny retard slut milf cumshot gangbang handjob hentai rape nazi abortion trans bisexual".split(" ")) assert.ok(D.has(p), p);
  for (const p of "determinism banjo cyan koala walrus trackback ringtone".split(" ")) assert.ok(!D.has(p), p);
});

test("Words: el vano se abre donde cae la suma, en el muro más cercano de los cerrados; la suma de todas es cero", () => {
  const { OBRA, CURVA } = obra("dear_words.html"), curva = CURVA(OBRA.reloj.genoma, 1079633), parte = 1200 / 125;
  const muro = 0.754 * 5 * parte, hueco = 5 * parte + 2 * muro, a = 240 + 1.5 * muro + hueco / 2, b = 1680 - a;   // entre la esquina y el vano cabe un muro
  const abiertas = (n) => OBRA.pieza(n).aberturas.filter((v) => v !== null).length;
  let S = null, entrada = -1;
  for (const n of tramo(1, 1256)) {
    const p = OBRA.pieza(n);
    S = p.palabras.reduce((s, c) => curva.sumar(s, c.punto), S);
    assert.ok(S);
    assert.equal(curva.clave(OBRA.vano(n).suma), curva.clave(S));
    assert.equal(abiertas(n), n === 1 ? 1 : 2, "pieza " + n);
    if (n > 1) assert.equal(p.aberturas[entrada], OBRA.pieza(n - 1).aberturas[entrada]);
    const m = OBRA.vano(n).muro, lejos = [S[1], 1079632 - S[0], 1079632 - S[1], S[0]];         // arriba, derecha, abajo, izquierda
    assert.ok(m !== entrada && lejos.every((d, x) => x === entrada || d > lejos[m] || d === lejos[m] && x >= m));   // a igual distancia, el primero
    assert.ok(Math.abs(p.aberturas[m] - (a + (S[m % 2] + 0.5) / 1079633 * (b - a))) < 1e-9);
    entrada = m;
  }
  /* El cero no está en ningún muro: las últimas palabras entran y no salen; el recinto vacío está cerrado. */
  assert.equal(OBRA.pieza(1257).palabras.reduce((s, c) => curva.sumar(s, c.punto), S), null);
  assert.deepEqual([abiertas(1257), abiertas(1258)], [1, 0]);
  assert.equal(OBRA.pieza(1257).aberturas[entrada], OBRA.pieza(1256).aberturas[entrada]);
});

/* El segundo en que nace la pieza 1.342.134 de Color. */
function ultimaDeColor() {
  let i = 0;
  for (const s of obra("dear_color.html").OBRA.reloj.nacimientos(0, Infinity)) if (++i === 1342134) return s;
}

test("Color: los 16.777.216 colores de la pantalla, cada uno una vez, y se acaba", () => {
  const { OBRA, RELOJ } = obra("dear_color.html"), R = OBRA.reloj, visto = new Uint8Array(2 ** 24), numero = ([r, g, b]) => r * 65536 + g * 256 + b;
  assert.equal(OBRA.LARGO, 257 * 258 * 259);
  let cuantos = 0;
  for (let k = 0; k < OBRA.LARGO; k++) { const c = OBRA.viene(k); if (c) { cuantos++; visto[numero(c)]++; } }
  assert.equal(cuantos, 2 ** 24);
  assert.ok(visto.every((v) => v === 1));
  /* Las piezas los toman seguidos: las vivas hacia adelante y las prenatales hacia atrás, y hacia atrás salen los complementarios. */
  const de = (a, b) => tramo(a, b).flatMap((n) => { const p = OBRA.pieza(n); assert.equal(p.length, R.phi(n)); return p; });
  const vivas = de(1, 2000), antes = tramo(1, 49).flatMap((n) => OBRA.pieza(-n)), anda = [];
  for (let k = 0; anda.length < vivas.length; k++) { const c = OBRA.viene(k); if (c) anda.push(c); }
  assert.deepEqual(vivas, anda);
  assert.equal(R.prenatales().length, 49);
  assert.deepEqual(antes, vivas.slice(0, antes.length).map((c) => c.map((v) => 255 - v)));
  /* Las que quedan caben en 1.342.133 piezas, y sobra sitio en la última. */
  let quedan = 2 ** 24 - antes.length, n = 0;
  while (quedan > 0) quedan -= R.phi(++n);
  assert.equal(n, 1342133);
  assert.equal(dia(RELOJ, RELOJ.ORIGEN + ultimaDeColor() * 1000), "AUG.8.48575");
});

test("Color: una vista son 24 partes y en cada una entra un color, que llega entero", () => {
  const { OBRA, RELOJ } = obra("dear_color.html"), R = OBRA.reloj, V = OBRA.VISTA, G = (s) => OBRA.niveles(OBRA.paso(s), s), lejos = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
  assert.equal(V, [...RELOJ.PASO].sort((a, b) => a - b)[1]);
  assert.equal(OBRA.PARTE, V / 24);
  assert.equal(Math.max(...tramo(1, 48).map((n) => R.phi(n))), 24);
  /* Tres días, desde antes del primer nacimiento: cada parte acaba en el color que toca, y en ningún cambio hay un salto. */
  const k0 = RELOJ.pasos(Date.UTC(2027, 0, 2, 12));
  for (let k = k0; k < k0 + 150; k++) {
    const s0 = k * V - 0.001, l = R.piezas(RELOJ.ORIGEN + (s0 + 0.9 * V) * 1000), C = OBRA.pieza(l[R.vista(l, RELOJ.ORIGEN + (s0 + 0.9 * V) * 1000)].n);
    for (let i = 0; i < 24; i++) {
      assert.ok(lejos(G(s0 + (i + 1) * OBRA.PARTE - 1e-4), C[i % C.length]) < 1e-3, k + " " + i);
      assert.ok(lejos(G(s0 + i * OBRA.PARTE - 0.01), G(s0 + i * OBRA.PARTE + 0.01)) < 0.02, k + " " + i);
    }
  }
  for (const s of R.nacimientos(0, 3e8)) assert.ok(lejos(G(s - 0.01), G(s + 0.02)) < 1, String(s));   // tampoco al nacer una a mitad de una parte
  /* La rueda es la que mueve la luz de White. */
  const W = obra("Dear_White.html").OBRA, emite = (v) => ((v / 255 + 0.055) / 1.055) ** 2.4;
  for (const t of tramo(0, 40).map((i) => i / 40)) assert.equal(W.luz(t * W.VUELTA / 2), Math.round(255 * (1.055 * (1 - (1 - emite(150)) * OBRA.rueda(t)) ** (1 / 2.4) - 0.055)));
});

test("Color: la luz del centro es un décimo de blanco, y donde acaba está solo el color", () => {
  const { OBRA } = obra("dear_color.html"), html = leer("dear_color.html");
  assert.equal(OBRA.luz(0), 25.5);
  for (const d of [1, 1.2, 2]) assert.equal(OBRA.luz(d), 0);
  /* La que dibuja la pantalla es la misma. */
  const [, f] = html.match(/float luz = (.+?);/), dibuja = new Function("d", "return " + f.replace(/\b(pow|cos)\b/g, "Math.$1"));
  for (const d of tramo(0, 100).map((i) => i / 100)) {
    assert.ok(Math.abs(dibuja(d) - OBRA.luz(d)) < 1e-9);
    /* Y la de FRBN, de 2025: el mismo décimo por (1 − smoothstep(0, 1, d))². No hay medio nivel de diferencia. */
    assert.ok(Math.abs(25.5 * (1 - d * d * (3 - 2 * d)) ** 2 - OBRA.luz(d)) < 0.5, String(d));
  }
});

test("Letters: cada letra en 624 lugares; ninguno vuelve, tampoco los de las prenatales", () => {
  const { OBRA, RELOJ, CURVA } = obra("dear_letters.html"), lugares = new Set(), curva = CURVA(OBRA.reloj.genoma, 16231);
  assert.equal(curva.puntos.length, 26 * (25 * 25 - 1));
  /* De izquierda a derecha, los puntos llevan las 26 letras por su número, una y otra vez. */
  const orden = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((l) => [RELOJ.desde("1,5,4,2,3#" + l)(), l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).join("");
  assert.equal(orden, "URXTMVJSCEYIFKZDHWOLGNQPAB");
  const lleva = new Map(curva.puntos.map((P, i) => [P.map((c) => Math.round((240 + (c + 0.5) / 16231 * 1200) * 1e6)).join(), orden[i % 26]]));
  for (const n of [...tramo(-72, -1), ...tramo(1, 640)]) {
    const L = OBRA.pieza(n).letras;
    if (n < 639) assert.equal(L.length, OBRA.reloj.phi(n));
    assert.equal(new Set(L.map((c) => c.texto)).size, L.length);
    for (const c of L) {
      const k = c.x + "," + c.y;
      assert.ok(!lugares.has(k), "pieza " + n);
      lugares.add(k);
      assert.equal(c.texto, lleva.get([c.x, c.y].map((v) => Math.round(v * 1e6)).join()));
    }
  }
  assert.equal(lugares.size, 8823);
});

test("Thoughts: los volúmenes son los cinco rectángulos de raíz, y su medida sale del cubo", () => {
  const { OBRA } = obra("dear_thoughts.html"), casi = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, a + " " + b), R = tramo(1, 5).map((n) => OBRA.raiz(n));
  assert.equal(OBRA.LADO, 2 * (1 + 2 + 3 + 4 + 5));                             // la suma de toda firma
  R.forEach((alto, k) => casi(alto / OBRA.ANCHO, Math.sqrt(k + 1)));            // 1 : √n
  assert.equal(R[4], OBRA.LADO / 3);                                            // el más alto, un tercio
  casi(OBRA.ANCHO, 2 * Math.sqrt(5));
  /* La base es la media proporcional de 4 y 5; el grueso, la mitad de lo que se llevan; la diagonal de la planta, la mitad de lo que suman. */
  const da20 = tramo(1, 5).flatMap((x) => tramo(x + 1, 5).map((y) => [x, y])).filter(([x, y]) => x * y === 20);
  assert.deepEqual(da20, [[4, 5]]);
  casi(OBRA.ANCHO ** 2, 4 * 5);
  assert.equal(OBRA.ESPESOR, (5 - 4) / 2);
  casi(Math.hypot(OBRA.ANCHO, OBRA.ESPESOR), (4 + 5) / 2);
  assert.equal((4 + 5) / 2, 3 / 4 * OBRA.LADO / 5);                             // tres cuartos de su capa
});

test("Thoughts: los colores los da el motor, de la escena y de lo que marca el reloj", () => {
  const { OBRA, RELOJ } = obra("dear_thoughts.html"), G = OBRA.reloj.genoma, junta = (p) => Array.from(p).join("");
  for (const n of tramo(-30, 2850).filter((n) => n && (n < 48 || n % 97 === 0))) for (const i of [0, 29, 57, 119]) {
    const perms = OBRA.pieza(n), v = OBRA.escena(perms, i);
    const sec = RELOJ.desde([Array.from(G).join(","), Array.from(perms, junta).join(" "), junta(OBRA.LECTURAS[i].map((k) => G[k]))].join("#"));
    for (const c of [v.fondo, v.cubo, ...v.glifos.map((g) => g.color)]) assert.equal(c[0] * 65536 + c[1] * 256 + c[2], Math.floor(sec() * 2 ** 24));
  }
  /* Tres escenas, calculadas aparte en Python. */
  const hex = (n, i) => { const v = OBRA.escena(OBRA.pieza(n), i); return [v.fondo, v.cubo, v.glifos[0].color].map((c) => Array.from(c, (x) => x.toString(16).padStart(2, "0")).join("")); };
  assert.deepEqual([hex(-30, 0), hex(-1, 29), hex(1, 0)], [["658ff8", "07ff37", "38b496"], ["e122bc", "b6a390", "9cb933"], ["ab6a1e", "b5f588", "b7943e"]]);
  /* El fondo que se pinta antes de cargar la biblioteca es el mismo que el de la obra. */
  assert.ok(leer("dear_thoughts.html").includes('OBRA.escena(OBRA.pieza(p.n), OBRA.lectura(RELOJ.segundos(ahora))).fondo.join(",")'));
});

test("Thoughts: 120 lecturas, y en cada toque las cinco cifras cambian de atributo", () => {
  const { LECTURAS } = obra("dear_thoughts.html").OBRA, toque = (k) => [LECTURAS[k], LECTURAS[(k + 1) % 120]];
  assert.equal(new Set(LECTURAS.map(String)).size, 120);
  assert.deepEqual(Array.from(LECTURAS[0]), [0, 1, 2, 3, 4]);                                  // en la primera nacen todas
  for (const k of tramo(0, 119)) { const [a, b] = toque(k); a.forEach((x, r) => assert.notEqual(x, b[r], "toque " + (k + 1))); }
  /* La que daba el color da la forma, y así las demás; salvo una vez de cada cinco, cuando cambia lo que gira. */
  for (const k of tramo(0, 119)) if (k % 5 < 4) { const [a, b] = toque(k); a.forEach((x, r) => assert.equal(b[(r + 4) % 5], x)); }
});

test("Thoughts: la lectura la da el reloj, la última permutación que han marcado las cinco manecillas", () => {
  const { OBRA, RELOJ } = obra("dear_thoughts.html"), G = OBRA.reloj.genoma, P = RELOJ.PASO, paso = Math.min(...P);
  const cifras = (s) => tramo(0, 4).map((i) => RELOJ.cifra(i, s)), instante = (f) => RELOJ.segundos(Date.parse(f));
  const nacen = Array.from(OBRA.reloj.nacimientos(0, Infinity));
  /* Paso a paso, como lo vería quien mira Time: dos días de cambios, dos del final de una pausa larga y dos con nacimientos. */
  for (const a of [instante("2026-12-22T12:00Z"), instante("2026-12-28T00:00Z"), nacen[0] - 86400]) {
    let vista = null, cambios = 0;
    const momentos = [];
    for (let t = a; t < a + 2 * 86400; t += paso) momentos.push(t);
    for (const i of [1, 2, 3, 4]) for (let k = Math.ceil(a / P[i]); k * P[i] < a + 2 * 86400; k++) momentos.push(k * P[i] + 0.001);
    momentos.sort((x, y) => x - y).forEach((t, k) => {
      const q = cifras(t), marca = new Set(q).size === 5;
      if (marca && String(q) !== String(vista)) { vista = q; cambios++; }
      if (vista && (marca && cambios < 40 || k % 997 === 0)) {
        const L = OBRA.LECTURAS[OBRA.lectura(t)];
        assert.deepEqual(L.map((x) => G[x]), vista);        // cada manecilla lleva un atributo
      }
    });
    assert.ok(cambios > 10, String(cambios));
  }
  /* Una pieza nace cuando marcan el genoma: en la primera lectura. */
  for (const s of [...OBRA.reloj.prenatales(), ...nacen]) assert.equal(OBRA.lectura(s + 0.02), 0);
  /* La escena que se ve hasta el 23 de agosto de 2027 toma 119 de sus 120 formas. */
  const formas = new Set();
  for (let k = Math.floor(RELOJ.segundos(OBRA.reloj.piezas(Date.parse("2026-12-25")).at(-1).ms) / P[3]) + 1; k * P[3] < nacen[0]; k++) formas.add(OBRA.lectura(k * P[3] - 0.01));
  assert.equal(formas.size, 119);
});

test("Thoughts: cada escena tiene los glifos que pide Φ, ninguno toca a otro en ninguna lectura y ninguna sale dos veces", () => {
  const { OBRA } = obra("dear_thoughts.html"), vistas = new Set(), huellaDelGiro = Math.hypot(OBRA.ANCHO, OBRA.ESPESOR), medio = OBRA.LADO / 2;
  let menor = Infinity, llena = 0;
  for (const n of [...tramo(-30, -1), ...tramo(1, 2850)]) {
    const P = OBRA.pieza(n), rangos = P.map((p) => p.join("")), escena = rangos.join(" ");
    assert.equal(new Set(rangos).size, OBRA.reloj.phi(n), "pieza " + n);
    assert.deepEqual([...rangos].sort(), rangos);           // por rango
    assert.ok(!vistas.has(escena), "la escena " + n + " ya había salido");
    vistas.add(escena);
    for (const i of tramo(0, 119)) {
      const L = OBRA.LECTURAS[i], G = OBRA.colocar(P, i);
      G.forEach((g, a) => {
        const p = g.perm, casi = (x, y) => Math.abs(x - y) < 1e-9;
        /* Cada cifra da su atributo. */
        if (!casi(g.alto, OBRA.raiz(p[L[0]])) || !casi(g.x, (p[L[2]] - 3) * 6) || !casi(g.z, (p[L[4]] - 3) * 6)) assert.fail("pieza " + n);
        if (Math.abs(g.x) + huellaDelGiro / 2 > medio || Math.abs(g.z) + huellaDelGiro / 2 > medio || Math.abs(g.y) + g.alto / 2 > medio + 1e-9) assert.fail("fuera del cubo, " + n);
        let juntos = 1;
        for (let b = 0; b < a; b++) {
          const q = G[b];
          if (Math.hypot(g.x - q.x, g.z - q.z) > huellaDelGiro) continue;      // otra columna: ni girando se tocan
          if (++juntos > llena) llena = juntos;
          const aire = Math.abs(g.y - q.y) - (g.alto + q.alto) / 2;
          if (aire < menor) menor = aire;
          if ((g.y - q.y) * (p[L[3]] - q.perm[L[3]]) <= 0) assert.fail("no van por su cifra, " + n);
        }
      });
    }
  }
  /* El caso más apretado: en una columna, las cifras 3, 4 y 5 en la forma y en la vertical. */
  const justo = (OBRA.LADO - OBRA.ANCHO * (Math.sqrt(3) + 2 + Math.sqrt(5))) / 4;
  assert.ok(Math.abs(menor - justo) < 1e-9 && justo > 0.82, String(menor));
  assert.equal(llena, 3);                                  // tres en una columna, como mucho
  /* Se acaba cuando cada permutación ha estado sola una vez. El cubo vacío también tiene sus colores: #a2ff5c y #13727f. */
  assert.equal([...vistas].filter((e) => e.length === 5).length, 120);
  assert.equal(OBRA.reloj.phi(2851), 1);
  const { fondo, cubo, glifos } = OBRA.escena(OBRA.pieza(2851), 0);
  assert.deepEqual([fondo, cubo, glifos], [[162, 255, 92], [19, 114, 127], []]);
});

test("Thoughts: una sola luz, la de quien mira, a un cubo de distancia; el fondo, tal como sale", () => {
  const p = leer("dear_thoughts.html"), { OBRA } = obra("dear_thoughts.html");
  assert.deepEqual(p.match(/new THREE\.\w*Light\w*\(.*?\)/g), ["new THREE.PointLight(0xffffff, 1)"]);
  assert.ok(p.includes("camara.add(new THREE.PointLight(0xffffff, 1));"));
  assert.doesNotMatch(p, /toneMapp/);
  assert.equal(OBRA.LADO / 2 / OBRA.LADO * 7 / 5, 0.7);                         // media cara entre la distancia, por siete quintos
  assert.ok(p.includes("camara.fov = 360 / Math.PI * Math.atan(0.7 / Math.min(1, camara.aspect));"));
  assert.ok(p.includes("p.multiplyScalar(OBRA.LADO / 2 + OBRA.LADO / p.length());"));
  assert.ok(p.includes("mundo.background = new THREE.Color(fondo());"));
  assert.ok(p.includes("transparent: true, opacity: 0.2, side: THREE.BackSide"));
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

test("la portada va en el orden de las estaciones", () => {
  /* Por su estación, la tercera cifra del genoma; Time, que es el reloj, al final. */
  const { RELOJ } = obra("dear_poems.html"), orden = [...leer("index.html").matchAll(/<a href="[Dd]ear_\w+\.html"><span>(\w+)<\/span><\/a>/g)].map((m) => m[1]);
  assert.deepEqual(orden.slice(0, -1).map((t) => RELOJ.obra("Dear: " + t).genoma[2]), [1, 2, 3, 3, 4, 5]);
  assert.equal(orden.at(-1), "Time");
  /* En la tercera hay dos, por su genoma. */
  assert.deepEqual(orden.slice(2, 4), ["Color", "White"]);
  assert.ok(RELOJ.obra("Dear: Color").L < RELOJ.obra("Dear: White").L);
});

test("de una obra a otra se pasa en el orden de la portada, y las siete llevan el gesto", () => {
  const archivos = [...leer("index.html").matchAll(/<a href="([Dd]ear_\w+)\.html">/g)].map((m) => m[1]);
  const lista = leer("fuente/pantalla.js").match(/const OBRAS = \[([^\]]+)\]/)[1].match(/\w+/g);
  assert.deepEqual(lista, archivos);
  assert.deepEqual([...archivos].map((f) => f + ".html").sort(), paginas.filter((f) => /^dear_/i.test(f)).sort());
  for (const f of archivos) assert.match(leer(f + ".html"), /<script data-modulo="pantalla\.js">/, f);
});

test("la portada: al entrar, la obra, la firma y el título; la lista y lo que viene, tras la flecha", () => {
  const html = leer("index.html");
  assert.match(html, /<header>\s*<span>Edgar M\.I\.<\/span>\s*<h1><a href="information\.html">Architectures<\/a><\/h1>\s*<\/header>/);      // el título abre la teoría
  assert.match(html, /<html lang="en">/);                                                 // y la página empieza cerrada
  assert.match(html, /:root:not\(\.abierta\) #serie, :root:not\(\.abierta\) #calendar \{ display: none; \}/);
  assert.match(html, /<button id="flecha" type="button" aria-label="[^"]+" aria-controls="serie calendar" aria-expanded="false">/);
  assert.match(html, /<details id="calendar">\s*<summary>Next pieces/);
  for (const f of ["index.html", "information.html"]) assert.doesNotMatch(leer(f), /Information</, f);
  /* La obra en sala mide lo que dentro de su página: siete celdas, el lado corto de la pantalla. */
  assert.equal([...html.matchAll(/--celda: ([^;]+);/g)].map((m) => m[1]).join(), "calc(min(100vw, var(--alto)) / 7)");
});

test("en sala, la obra que dice la cifra de la segunda manecilla más rápida; ni la obra ni los años están escritos", () => {
  const html = leer("index.html"), { RELOJ } = obra("dear_poems.html");
  assert.match(html, /k = RELOJ\.pasos\(ahora\), suyas = enlaces\.filter\(function \(x, i\) \{ return ESTACION\[i\] === k % 5 \+ 1; \}\);\s+const a = suyas\[Math\.floor\(k \/ 5\) % suyas\.length\];/);
  assert.match(html, /lista\[o\.reloj\.vista\(lista, ahora\)\]/);                          // y su pieza, la que enseña la obra
  assert.doesNotMatch(html.replace(/<script data-modulo[\s\S]*?<\/script>/g, ""), /\b20[2-9]\d\b/);
  /* Es la cifra que enseña Time, y la obra que tiene esa estación; en la tercera, una vez Color y otra White. */
  const i = RELOJ.PASO.indexOf([...RELOJ.PASO].sort((x, y) => x - y)[1]);
  for (let k = 0; k < 12; k++) { const ms = RELOJ.ORIGEN + (k + 0.5) * RELOJ.PASO[i] * 1000; assert.equal(RELOJ.pasos(ms) % 5 + 1, RELOJ.cifra(i, RELOJ.segundos(ms))); }
  const nombres = [...html.matchAll(/<a href="[Dd]ear_\w+\.html"><span>(\w+)<\/span>/g)].map((m) => m[1]), estacion = nombres.map((t) => (t === "Time" ? 0 : RELOJ.obra("Dear: " + t).genoma[2]));
  const sala = (k) => { const suyas = nombres.filter((_, j) => estacion[j] === k % 5 + 1); return suyas[Math.floor(k / 5) % suyas.length]; };
  assert.deepEqual(tramo(0, 9).map(sala), ["Poems", "Words", "Color", "Letters", "Thoughts", "Poems", "Words", "White", "Letters", "Thoughts"]);
});

test("la leyenda de las láminas A3 lleva la firma, la obra, la semilla y la fecha de las reglas", () => {
  for (const n of ["poems", "words", "letters"])
    assert.ok(leer("dear_" + n + ".html").includes(`lamina.leyenda(svg, "EDGAR M.I. — DEAR: ${n.toUpperCase()} — " + actual.semilla + " — RULES " + RELOJ.REGLAS`), n);
});

test("el panel es del admin: no se ofrece, y el número que lo abre no está escrito en ninguna parte", () => {
  const { RELOJ } = obra("dear_poems.html"), huella = Number(leer("fuente/pantalla.js").match(/const HUELLA = (\d+);/)[1]);
  for (const f of VIVAS) assert.match(leer(f), /:root:not\(\.admin\) #mostrar \{ display: none; \}/, f);
  const abre = (t) => Math.floor(RELOJ.desde(t)() * 4294967296) === huella;
  for (const f of [...paginas, "README.md", "tests/dear.test.mjs", "tests/teoria.test.mjs", "tests/thoughts-embed.test.mjs", "tests/cargar.mjs"])
    for (const m of leer(f).matchAll(/(?=(\d{6}))/g)) assert.ok(!abre(m[1]), f);
});

test("la portada sabe cuándo acaba cada obra", () => {
  const lista = [...leer("index.html").matchAll(/\["(\w+)", (\d+)\]/g)].map((m) => [m[1], Number(m[2])]);
  assert.deepEqual(lista, [["Poems", 539], ["Words", 1258], ["Letters", 641], ["Thoughts", 2851]]);
  assert.doesNotMatch(leer("index.html"), /\b4\d\d \* DIA/);   // el plazo sale del reloj
  /* La de Color no se cuenta al abrir la página: va escrito el segundo en que nace. */
  const [, segundo] = leer("index.html").match(/nombre: "Color", reloj: RELOJ\.obra\("Dear: Color"\), ultima: (\d+) \}/), { OBRA } = obra("dear_color.html");
  assert.equal(OBRA.reloj.nacimientos(Number(segundo), Number(segundo) + 10).next().value, ultimaDeColor());
  for (const [nombre, ultima] of lista) assert.ok(leer("dear_" + nombre.toLowerCase() + ".html").includes('RELOJ.obra("Dear: ' + nombre + '", ' + ultima + ")"));
});
