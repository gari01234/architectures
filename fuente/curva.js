/* ══════════════════════════════════════════════════════════════════════
   LA CURVA

   Un genoma tiene cinco cifras; la ecuación general de una curva elíptica,
   cinco coeficientes. El genoma (a, b, c, d, e) es la ecuación

       y² + a·xy + c·y = x³ + b·x² + d·x + e

   En un plano finito, la curva son unos puntos contados. Dos puntos se suman y
   dan otro punto. Uno no está en el plano, el del infinito: es el cero de la
   suma, y aquí se escribe null.

   Sumando siempre el mismo punto se da una vuelta y se llega al cero. Cada obra está
   en el menor plano en el que su curva da la vuelta que la obra necesita. La ley es
   la misma en todas:
     1. el recorrido por los puntos dice en qué orden vienen los elementos;
     2. el que no cabe espera a la pieza siguiente;
     3. la suma decide lo que es de toda la pieza;
     4. nada sale dos veces. Cuando no queda nada, nace una pieza vacía, y la siguiente
        sería otra vez la misma: la obra se acaba.
   ══════════════════════════════════════════════════════════════════════ */
const CURVA = (function () {
  "use strict";
  const resto = function (a, m) { return ((a % m) + m) % m; };

  /* 1 · LA CURVA DE UN GENOMA, en el plano de lado q
     El lado es un número primo. Las coordenadas son los números de 0 a q − 1, que se suman,
     se restan, se multiplican y se dividen sin salir de ellos: basta el resto de dividir
     por q. */
  function curva(genoma, q) {
    const a = genoma[0], b = genoma[1], c = genoma[2], d = genoma[3], e = genoma[4];
    const r = function (n) { return resto(n, q); };
    function inverso(n) {                                   // Euclides
      let u = q, v = r(n), x = 0, y = 1;
      while (v) { const k = Math.floor(u / v); [u, v] = [v, u - k * v]; [x, y] = [y, x - k * y]; }
      return r(x);
    }
    const clave = function (P) { return P ? P[0] * q + P[1] : -1; };

    /* El opuesto de un punto es el otro de su vertical. */
    function opuesto(P) { return P && [P[0], r(-P[1] - a * P[0] - c)]; }
    /* La recta por P y Q —la tangente, si son el mismo— corta a la curva en un tercer punto;
       la suma es su opuesto. */
    function sumar(P, Q) {
      if (!P) return Q;
      if (!Q) return P;
      if (clave(Q) === clave(opuesto(P))) return null;
      const x = P[0], y = P[1];
      const m = x !== Q[0] ? r((Q[1] - y) * inverso(Q[0] - x)) : r(r(3 * x * x + 2 * b * x + d - a * y) * inverso(2 * y + a * x + c));
      const z = r(m * m + a * m - b - x - Q[0]);
      return opuesto([z, r(y + m * (z - x))]);
    }
    function veces(n, P) {
      let R = null;
      for (; n; n = Math.floor(n / 2), P = sumar(P, P)) if (n % 2) R = sumar(R, P);
      return R;
    }
    /* Los puntos de una vertical, por su altura: ninguno, uno o dos. La altura sale de una raíz
       cuadrada, y las raíces se leen de una tabla: los cuadrados del plano, calculados una vez. */
    const medio = inverso(2);
    let raices = null;
    function vertical(x) {
      if (!raices) {
        raices = new Int32Array(q).fill(-1);
        for (let t = 0; t <= (q - 1) / 2; t++) raices[t * t % q] = t;
      }
      const h = r((a * x + c) * medio), t = raices[r(r(x * x % q * x + b * x * x + d * x + e) + h * h)];
      return (t < 0 ? [] : t ? [r(t - h), r(-t - h)] : [r(-h)])
        .sort(function (u, v) { return u - v; }).map(function (y) { return [x, y]; });
    }
    /* Todos los puntos de la curva, de izquierda a derecha y, en la misma vertical, por su altura. */
    let todos = null;
    function puntos() {
      if (!todos) {
        todos = [];
        for (let x = 0; x < q; x++) todos.push(...vertical(x));
      }
      return todos;
    }
    /* El recorrido: P, 2P, 3P… hasta que el paso siguiente es el cero. P es el primer punto
       cuya vuelta mide lo que la obra necesita. */
    function vuelta(largo) {
      const primos = [], V = [];
      for (let k = 2, n = largo; n > 1; k++) if (n % k === 0) { primos.push(k); while (n % k === 0) n /= k; }
      const sirve = function (P) { return !veces(largo, P) && primos.every(function (k) { return veces(largo / k, P); }); };
      let paso;
      for (let x = 0; x < q && !paso; x++) paso = vertical(x).find(sirve);
      for (let P = paso; P; P = sumar(P, paso)) V.push(P);
      return V;
    }
    return { get puntos() { return puntos(); }, clave: clave, opuesto: opuesto, sumar: sumar, vuelta: vuelta };
  }

  /* 2 · LA FILA
     Las piezas vivas, 1, 2, 3…, andan el recorrido desde el principio hacia adelante; las
     prenatales, −1, −2, −3…, desde el final hacia atrás. Lo que salió antes de nacer no
     vuelve: la obra se acaba donde las vivas llegan a lo que ya anduvieron las prenatales.
     viene(k) es el elemento del paso k, contado desde 0, o null si en ese punto no cabe
     nada. tomar(n, ver) elige los de la pieza n: ver(i) es el i-ésimo de la fila, o
     undefined si no queda ninguno, y devuelve los lugares de los elegidos. Los demás
     siguen en la fila. Un recorrido de largo infinito da vueltas sin acabarse. */
  function fila(largo, prenatales, viene, tomar) {
    const hechas = new Map(), dados = new Set();            // los pasos que ya han dado su elemento
    const adelante = { n: 1, k: 0, d: 1, espera: [] }, atras = { n: -1, k: -1, d: -1, espera: [] };
    function hacer(L) {
      const I = tomar(L.n, function (i) {
        while (L.espera.length <= i) {
          if (L.k === largo || L.k < -largo) return undefined;
          const k = largo === Infinity ? L.k : resto(L.k, largo), x = dados.has(k) ? null : viene(k);
          if (x !== null) L.espera.push({ k: k, x: x });
          L.k += L.d;
        }
        return L.espera[i].x;
      });
      hechas.set(L.n, I.map(function (i) { dados.add(L.espera[i].k); return L.espera[i].x; }));
      L.espera = L.espera.filter(function (_, i) { return I.indexOf(i) < 0; });
      L.n += L.d;
    }
    return function (n) {
      while (atras.n >= -prenatales) hacer(atras);
      while (adelante.n <= n) hacer(adelante);
      return hechas.get(n) || [];                           // no hay pieza 0, ni prenatal antes de la primera
    };
  }
  /* Quién entra: el primero de la fila que cabe con los que ya están, y así hasta Φ. */
  function losQueCaben(phi, cabe) {
    return function (n, ver) {
      const I = [], dentro = [];
      for (let i = 0, x; I.length < phi(n) && (x = ver(i)) !== undefined; i++) if (cabe(x, dentro)) { I.push(i); dentro.push(x); }
      return I;
    };
  }

  return Object.assign(curva, { resto: resto, fila: fila, losQueCaben: losQueCaben });
})();
