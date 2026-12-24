/* ══════════════════════════════════════════════════════════════════════
   LA CURVA

   Un genoma tiene cinco cifras; la ecuación general de una curva elíptica,
   cinco coeficientes. El genoma (a, b, c, d, e) es la ecuación

       y² + a·xy + c·y = x³ + b·x² + d·x + e

   En un plano finito, la curva son unos puntos contados. Dos puntos se suman y
   dan otro punto. Uno no está en el plano, el del infinito: es el cero de la
   suma, y aquí se escribe null.

   Para cada obra hay un solo plano en el que su curva da el número que la obra
   necesita. La ley es la misma en todas:
     1. el recorrido por los puntos dice en qué orden vienen los elementos;
     2. el que no cabe espera a la pieza siguiente;
     3. la suma decide lo que es de toda la pieza;
     4. nada sale dos veces. Cuando no queda nada, nace una pieza vacía, y la siguiente
        sería otra vez la misma: la obra se acaba.
   ══════════════════════════════════════════════════════════════════════ */
const CURVA = (function () {
  "use strict";
  const resto = function (a, m) { return ((a % m) + m) % m; };

  /* 1 · EL PLANO
     Sus coordenadas son los números de 0 a q − 1, que se suman, se restan, se
     multiplican y se dividen sin salir de ellos. Si el lado es primo, basta el
     resto de dividir por él. El plano de Thoughts mide 11⁴: cada número son cuatro
     cifras de base 11, a + b·i + c·j + d·ij, con i² = −1 y j² = 1 + i. */
  function primo(p) {
    return {
      q: p,
      de: function (n) { return resto(n, p); },
      mas: function (x, y) { return (x + y) % p; },
      menos: function (x, y) { return resto(x - y, p); },
      por: function (x, y) { return x * y % p; },
      inverso: function (x) {                               // Euclides
        let r = p, s = x, t = 0, u = 1;
        while (s) { const c = Math.floor(r / s); [r, s] = [s, r - c * s]; [t, u] = [u, t - c * u]; }
        return resto(t, p);
      }
    };
  }
  function cuarta(p) {
    const P2 = p * p, q = P2 * P2, MAS = [], MENOS = [], EXP = [], LOG = [];
    /* Suma y resta, cifra a cifra, con una tabla para cada par de cifras. */
    for (let x = 0; x < P2; x++) for (let y = 0; y < P2; y++) {
      const a = Math.floor(x / p), b = x % p, c = Math.floor(y / p), d = y % p;
      MAS.push((a + c) % p * p + (b + d) % p);
      MENOS.push(resto(a - c, p) * p + resto(b - d, p));
    }
    const conTabla = function (T) {
      return function (x, y) {
        const u = Math.floor(x / P2), v = Math.floor(y / P2);
        return T[u * P2 + v] * P2 + T[(x - u * P2) * P2 + y - v * P2];
      };
    };
    /* Producto: (A + B·j)·(C + D·j) = AC + (1 + i)·BD + (AD + BC)·j, con i² = −1. */
    const cifras = function (n) { return [Math.floor(n / (P2 * p)), Math.floor(n / P2) % p, Math.floor(n / p) % p, n % p]; };
    const par = function (a, b, c, d) { return [a * c - b * d, a * d + b * c]; };
    const producto = function (x, y) {
      const X = cifras(x), Y = cifras(y);
      const AC = par(X[0], X[1], Y[0], Y[1]), BD = par(X[2], X[3], Y[2], Y[3]), AD = par(X[0], X[1], Y[2], Y[3]), BC = par(X[2], X[3], Y[0], Y[1]);
      return [AC[0] + BD[0] - BD[1], AC[1] + BD[0] + BD[1], AD[0] + BC[0], AD[1] + BC[1]].reduce(function (n, c) { return n * p + resto(c, p); }, 0);
    };
    /* Las potencias de g los recorren todos: multiplicar es sumar exponentes. */
    const uno = P2 * p;
    for (let g = 1, n = 0; n !== q - 1; g++) {
      let x = uno;
      n = 0;
      do { EXP[n] = x; LOG[x] = n; x = producto(x, g); n++; } while (x !== uno);
    }
    return {
      q: q,
      de: function (n) { return resto(n, p) * uno; },
      mas: conTabla(MAS), menos: conTabla(MENOS),
      por: function (x, y) { return x && y ? EXP[(LOG[x] + LOG[y]) % (q - 1)] : 0; },
      inverso: function (x) { return EXP[(q - 1 - LOG[x]) % (q - 1)]; }
    };
  }

  /* 2 · LA CURVA DE UN GENOMA, en el plano de lado p, o p⁴ */
  function curva(genoma, p, potencia) {
    const F = potencia === 4 ? cuarta(p) : primo(p), q = F.q, mas = F.mas, menos = F.menos, por = F.por, inverso = F.inverso;
    const g = genoma.map(F.de), a = g[0], b = g[1], c = g[2], d = g[3], e = g[4], dos = F.de(2), tres = F.de(3), medio = inverso(dos);
    const clave = function (P) { return P ? P[0] * q + P[1] : -1; };

    function opuesto(P) { return P && [P[0], menos(0, mas(P[1], mas(por(a, P[0]), c)))]; }
    /* La recta por P y Q corta a la curva en un tercer punto; la suma es su opuesto. */
    function sumar(P, Q) {
      if (!P) return Q;
      if (!Q) return P;
      let m;
      if (P[0] !== Q[0]) m = por(menos(Q[1], P[1]), inverso(menos(Q[0], P[0])));
      else if (clave(Q) === clave(opuesto(P))) return null;
      else m = por(menos(mas(mas(por(tres, por(P[0], P[0])), por(por(dos, b), P[0])), d), por(a, P[1])),
                   inverso(mas(mas(por(dos, P[1]), por(a, P[0])), c)));
      const x = menos(menos(menos(mas(por(m, m), por(a, m)), b), P[0]), Q[0]);
      return opuesto([x, mas(P[1], por(m, menos(x, P[0])))]);
    }
    function veces(n, P) {
      let R = null;
      for (; n; n = Math.floor(n / 2), P = sumar(P, P)) if (n % 2) R = sumar(R, P);
      return R;
    }
    /* Todos los puntos del plano que están en la curva, de izquierda a derecha y,
       en la misma vertical, por su altura. */
    const PUNTOS = (function () {
      const raices = new Map(), T = [];
      for (let t = 0; t < q; t++) { const s = por(t, t); if (raices.has(s)) raices.get(s).push(t); else raices.set(s, [t]); }
      for (let x = 0; x < q; x++) {
        const h = por(mas(por(a, x), c), medio), f = mas(por(mas(por(mas(x, b), x), d), x), e);
        (raices.get(mas(f, por(h, h))) || []).map(function (r) { return menos(r, h); })
          .sort(function (u, v) { return u - v; }).forEach(function (y) { T.push([x, y]); });
      }
      return T;
    })();
    /* El recorrido: P, 2P, 3P… hasta el cero, siendo P el primer punto cuya vuelta es
       la más larga. Si quedan puntos, otra vuelta igual desde el primero que falta. */
    function vueltas() {
      const N = PUNTOS.length + 1, factores = [], vistos = new Set(), V = [];
      for (let k = 2, n = N; n > 1; k++) if (n % k === 0) { factores.push(k); while (n % k === 0) n /= k; }
      let paso = null, largo = 0;
      PUNTOS.forEach(function (P) {
        if (largo && !veces(largo, P)) return;              // su vuelta cabe en la mayor que ya hay
        let n = N;
        factores.forEach(function (k) { while (n % k === 0 && !veces(n / k, P)) n /= k; });
        if (n > largo) { largo = n; paso = P; }
      });
      [paso].concat(PUNTOS).forEach(function (P) {
        if (vistos.has(clave(P))) return;
        const v = [];
        for (let i = 0; i < largo; i++, P = sumar(P, paso)) { v.push(P); vistos.add(clave(P)); }
        V.push(v);
      });
      return V;
    }
    return { q: q, puntos: PUNTOS, clave: clave, opuesto: opuesto, sumar: sumar, veces: veces, vueltas: vueltas };
  }

  /* 3 · LA FILA
     El recorrido es una vuelta cerrada que empieza y acaba en el cero, el nacimiento. Las
     piezas vivas, 1, 2, 3…, lo andan hacia adelante; las prenatales, −1, −2, −3…, hacia
     atrás. Lo que salió antes de nacer no vuelve: la obra se acaba donde las vivas llegan
     a lo que ya anduvieron las prenatales.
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
