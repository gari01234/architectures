# Dear: Architectures

https://gari01234.github.io/architectures/

Seis obras y un reloj: Thoughts, Poems, Words, Letters, White, Time.

## Qué hay aquí

- `dear_*.html`, `Dear_White.html` — las obras. Cada archivo se basta a sí mismo; Thoughts usa además `lib/`.
- `index.html` — la portada y el calendario.
- `fuente/` — lo que comparten, escrito una sola vez: el reloj, la letra, la navegación, la lámina A3. `node fuente/armar.mjs` lo copia dentro de cada página.
- `tests/` — lo que no debe cambiar. Se ejecuta con `node --test` y en cada subida a `main`.
- `lib/`, `licencias/` — la biblioteca 3D (three.js 0.128, MIT) y la letra de reserva (derivada de Jost*, OFL).

## Antes de cambiar algo

1. Lo nacido no cambia. Una pieza es su semilla (`genoma#número`) y una regla fija; `tests/` guarda la huella de todas, también de las que faltan por nacer.
2. Hay un solo reloj. Se edita en `fuente/reloj.js`, nunca dentro de una página.
3. Words nace con sus 8.066 palabras y ninguna sale dos veces: no tiene piezas prenatales.
4. La velocidad de cada glifo de Thoughts la determina su firma, de 0,001 a 0,005 radianes por fotograma: no se cambia. El ángulo se calcula del instante, contado desde el origen; no se acumula ni empieza al entrar.
5. La composición no depende de la letra instalada: los anchos están en `fuente/letra.js`.
