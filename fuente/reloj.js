/* ══════════════════════════════════════════════════════════════════════
   EL RELOJ DE DEAR:

   Hay un solo reloj. Cada página de la serie lleva una copia idéntica de
   este módulo (fuente/reloj.js); tests/ comprueba que ninguna se aparta.
   ══════════════════════════════════════════════════════════════════════ */
const RELOJ = (function () {
  "use strict";

  /* 1 · MOTOR
     Un texto da un número (FNV-1a) y el número, una secuencia (mulberry32).
     No hay azar: el mismo texto da siempre la misma secuencia. */
  function hash(texto) {
    let h = 2166136261;
    for (let i = 0; i < texto.length; i++) {
      h ^= texto.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function secuencia(semilla) {
    let a = semilla >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function desde(texto) { return secuencia(hash(texto)); }

  /* 2 · PERMUTACIONES
     Las 120 ordenaciones de {1,2,3,4,5} y su rango, de 0 a 119 (Lehmer). */
  function ordenaciones(a) {
    if (a.length <= 1) return [a];
    const r = [];
    a.forEach(function (x, i) {
      ordenaciones(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { r.push([x].concat(p)); });
    });
    return r;
  }
  const P120 = ordenaciones([1, 2, 3, 4, 5]);
  function rango(p) {
    const F = [1, 1, 2, 6, 24];
    let r = 0;
    for (let i = 0; i < 5; i++) {
      let menores = 0;
      for (let j = i + 1; j < 5; j++) if (p[j] < p[i]) menores++;
      r += menores * F[4 - i];
    }
    return r;
  }
  /* n permutaciones distintas, en el orden en que las da la secuencia. */
  function elegir(sec, n) {
    const I = [];
    while (I.length < n) {
      const i = Math.floor(sec() * 120);
      if (I.indexOf(i) < 0) I.push(i);
    }
    return I.map(function (i) { return P120[i]; });
  }

  /* 3 · ORIGEN
     El día natal no se escribe: se calcula. Es el primero, desde el comienzo del
     proyecto, cuya fertilidad es exactamente 5:
       fertilidad = 1 + ( [ r(día)·r(mes)·r(cifras del año) + día + mes ] mod 24 )
     con r = raíz digital. El origen es la medianoche de ese día en la hora
     universal, la que llevan por dentro todos los aparatos: ningún lugar. */
  const MESES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const DIA = 86400000;
  function raiz(n) { return n === 0 ? 0 : 1 + (n - 1) % 9; }
  function fertilidad(dia, mes, anio) {
    const cifras = String(anio).split("").reduce(function (s, c) { return s + Number(c); }, 0);
    return 1 + (raiz(dia) * raiz(mes) * raiz(cifras) + dia + mes) % 24;
  }
  function escribir(ms) {                                   // "JUN.22.2026"
    const d = new Date(ms);
    return MESES[d.getUTCMonth()] + "." + d.getUTCDate() + "." + d.getUTCFullYear();
  }
  const referencia = Date.UTC(2026, 4, 16);
  let natal = referencia;
  while (fertilidad(new Date(natal).getUTCDate(), new Date(natal).getUTCMonth() + 1,
                    new Date(natal).getUTCFullYear()) !== 5) natal += DIA;
  const ORIGEN = natal;

  /* 4 · MANECILLAS
     El día natal engendra cinco permutaciones. Cada una es una manecilla:
     cuenta 1, 2, 3, 4, 5, 1… y da un paso cada 2^((119 − rango) / 5) segundos. */
  const PASO = elegir(desde(escribir(natal)), 5).map(function (p) { return Math.pow(2, (119 - rango(p)) / 5); });
  function cifra(i, s) { return ((Math.floor(s / PASO[i]) % 5) + 5) % 5 + 1; }
  function segundos(ms) { return (ms - ORIGEN) / 1000; }
  /* Los pasos que ha dado desde el origen la segunda más rápida, uno cada 29,7 minutos. La
     milésima es lo que puede perderse al escribir un instante. */
  const SEGUNDA = PASO.slice().sort(function (a, b) { return a - b; })[1];
  function pasos(ms) { return Math.floor((segundos(ms) + 0.001) / SEGUNDA); }

  /* 5 · OBRAS
     El título de una obra da su genoma: una permutación. La obra engendra una
     pieza en el instante en que las cinco manecillas marcan las cinco cifras del
     genoma. La primera da una vuelta en menos de seis segundos y vuelve a pasar por la
     suya muchas veces mientras las otras no se mueven: eso no es otra pieza. Una obra que se
     acaba no engendra más: `ultima` es el número de su última pieza. */
  function obra(titulo, ultima) {
    const genoma = P120[Math.floor(desde(titulo)() * 120)];
    const L = rango(genoma);

    /* Tramos de [a, b) en que la manecilla i marca su cifra del genoma. */
    function* tramos(i, a, b) {
      let k = Math.floor(a / PASO[i]);
      while (((k % 5) + 5) % 5 !== genoma[i] - 1) k++;
      for (; k * PASO[i] < b; k += 5) {
        const x = Math.max(a, k * PASO[i]), y = Math.min(b, (k + 1) * PASO[i]);
        if (y - x > 0.002) yield [x, y];                    // menos es redondeo, no estado
      }
    }
    /* Desde el instante s, el primero en que la manecilla rápida marca su cifra. */
    function alMarcar(s) {
      let k = Math.floor(s / PASO[0]);
      while (((k % 5) + 5) % 5 !== genoma[0] - 1) k++;
      return Math.max(s, k * PASO[0]);
    }
    /* Instantes de nacimiento en [a, b), en segundos desde el origen. Un estado de las
       cuatro lentas dura, como mucho, un paso de la cuarta: se mira desde uno antes, por
       si en `a` ya estaba abierto. */
    let fin = Infinity;
    function* nacimientos(a, b) {
      for (const n3 of tramos(2, a - PASO[3], b))
        for (const n2 of tramos(1, n3[0], n3[1]))
          for (const n5 of tramos(4, n2[0], n2[1]))
            for (const n4 of tramos(3, n5[0], n5[1])) {
              const s = alMarcar(n4[0]);
              if (s > fin) return;
              if (s >= a && s < n4[1]) yield s;
            }
    }
    if (ultima) {
      let n = 0;
      for (const s of nacimientos(0, Infinity)) if (++n === ultima) { fin = s; break; }
    }
    /* Las prenatales: la estación anterior al origen, calculada hacia atrás con la misma
       regla. */
    function prenatales() { return Array.from(nacimientos(-(6 - genoma[2]) * PASO[2], 0)); }
    /* Las piezas que existen en el instante ms. Antes de nacer la primera, las
       prenatales. Desde que nace la primera, solo las vivas. Las vivas se cuentan
       1, 2, 3…; las prenatales, −1, −2, −3…, desde la más próxima. No hay pieza 0. */
    function piezas(ms) {
      const vivas = Array.from(nacimientos(0, segundos(ms)));
      const lista = vivas.length ? vivas : prenatales();
      const primera = vivas.length ? 1 : -lista.length;
      return lista.map(function (s, i) { return { n: primera + i, ms: ORIGEN + s * 1000 }; });
    }
    /* Cuál de ellas se ve en el instante ms: su lugar en la lista. Al nacer una, se ve ella. En
       cada paso de la segunda manecilla más rápida, la anterior, porque hacia adelante no hay
       ninguna; tras la primera, otra vez la última. */
    function vista(lista, ms) {
      const ultima = lista.length - 1;
      return ultima - (pasos(ms) - pasos(lista[ultima].ms)) % lista.length;
    }
    /* Instante del primer nacimiento desde ms. Mira desde tres milésimas antes: una pieza puede
       tardar dos en entrar en la lista, y la que acaba de nacer aún se anuncia. */
    function proxima(ms) {
      const s = Math.max(0, segundos(ms));
      for (const t of nacimientos(Math.max(0, s - 5 * PASO[3]), s + 25 * PASO[2]))
        if (t > s - 0.003) return ORIGEN + t * 1000;
      return Infinity;
    }
    return {
      titulo: titulo, genoma: genoma, L: L,
      nacimientos: nacimientos, prenatales: prenatales, piezas: piezas, vista: vista, proxima: proxima,
      phi: function (n) { return 1 + (((L + n + (n < 0 ? 1 : 0)) % 24) + 24) % 24; },   // Φ, de 1 a 24
      semilla: function (n) { return genoma.join(",") + "#" + n; },
      /* El número de un elemento de la obra, una palabra o una letra: el genoma y su texto dan
         un número de 0 a 1, como el título da el genoma. */
      numero: function (texto) { return desde(genoma.join(",") + "#" + texto)(); }
    };
  }

  /* La fecha de una pieza se escribe también en la hora universal, no en la del
     lugar: la misma pieza lleva la misma fecha en todas partes. */
  function fecha(ms) {
    const d = new Date(ms);
    return { dia: d.getUTCDate(), mes: d.getUTCMonth() + 1, anio: d.getUTCFullYear(), texto: escribir(ms) };
  }

  /* Una pieza es su semilla y las reglas. Cuando las reglas cambian una pieza, cambia esta
     fecha: va en la leyenda de la lámina, junto a la semilla. */
  const REGLAS = "DEC.28.2026";

  return {
    REGLAS: REGLAS, REFERENCIA: escribir(referencia), NATAL: escribir(natal), ORIGEN: ORIGEN,
    P120: P120, PASO: PASO,
    rango: rango, segundos: segundos, cifra: cifra, pasos: pasos, obra: obra, fecha: fecha, desde: desde, elegir: elegir
  };
})();
