# Dear: Architectures

https://gari01234.github.io/architectures/

Seis obras y un reloj: Thoughts, Poems, Words, Letters, White, Time.

## Qué hay aquí

- `dear_*.html`, `Dear_White.html` — las obras. Cada archivo se basta a sí mismo; Thoughts usa además `lib/`.
- `index.html` — la portada y el calendario.
- `fuente/` — lo que comparten, escrito una sola vez: el reloj, la curva, la letra, la navegación, la lámina A3. `node fuente/armar.mjs` lo copia dentro de cada página.
- `tests/` — lo que no debe cambiar. Se ejecuta con `node --test` y en cada subida a `main`.
- `lib/`, `licencias/` — la biblioteca 3D (three.js 0.128, MIT) y la letra de reserva (derivada de Jost*, OFL).

## La ley

El título de una obra da su genoma, y el genoma, cuándo nacen sus piezas. Las cinco cifras del genoma son también los cinco coeficientes de una curva, y de ella sale lo que hay en cada pieza (`fuente/curva.js`):

| Obra | Plano | Puntos | Qué son |
|---|---|---|---|
| Poems | 113 | 120 | un recinto por permutación |
| Letters | 643 | 625 = 5⁴ | 24 lugares para cada letra, y el cero |
| Words | 8.039 | 7.976 | un lugar por palabra, y el cero |
| Thoughts | 14.641 = 11⁴ | 14.400 = 120 × 120 | cada permutación en cada lectura |

El recorrido por los puntos da el orden. Lo que no cabe espera a la pieza siguiente. La suma decide lo que es de toda la pieza. White y Time solo leen el reloj.

Poems, Words y Letters dibujan la misma retícula de 5 × 5. Su lado son 125 partes, 5 × 5 × 5: el muro de Poems mide 1; el muro de Words y la columna de Letters, 3; la letra de Words y de Letters, 5.

## Antes de cambiar algo

1. Lo nacido no cambia. Una pieza es su semilla (`genoma#número`) y una regla fija; `tests/` guarda la huella de todas, también de las que faltan por nacer.
2. Hay un solo reloj. Se edita en `fuente/reloj.js`, nunca dentro de una página.
3. Words nace con sus 7.975 palabras y ninguna sale dos veces: no tiene piezas prenatales y se acaba en la 639. Letters se acaba en la 1.056, cuando cada letra ha pasado por cada lugar; Thoughts, en la 1.153. `index.html` lleva esos tres números para el calendario.
4. La velocidad de cada glifo de Thoughts la determina su firma, de 0,001 a 0,005 radianes por fotograma: no se cambia. El ángulo se calcula del instante, contado desde el origen; no se acumula ni empieza al entrar.
5. La composición no depende de la letra instalada: los anchos están en `fuente/letra.js`.
6. Las piezas vivas se cuentan 1, 2, 3…; las prenatales, −1, −2, −3… No hay pieza 0.
