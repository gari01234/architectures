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

| Obra | Plano | Puntos | Qué son | Última pieza |
|---|---|---|---|---|
| Poems | 113 | 120 | un recinto por permutación | 539 |
| Words | 8.191 | 8.040 = 8.036 + 4 | un lugar por palabra, y los cuatro puntos que son su propio opuesto: el cero y otros tres | 645 |
| Letters | 16.231 | 16.225 = 26 × 624 + 1 | 624 lugares para cada letra, y el cero | 872 |
| Thoughts | 14.641 = 11⁴ | 14.400 = 120 × 120 | cada permutación en cada lectura | 1.128 |

1. El recorrido por los puntos da el orden. En Words, además, el número de cada punto da la palabra siguiente.
2. Lo que no cabe espera a la pieza siguiente.
3. La suma decide lo que es de toda la pieza: el lugar de los recintos y de las puertas, los vanos, el color.
4. Nada sale dos veces, tampoco lo que salió en una pieza prenatal: ni una planta en Poems, ni una palabra en Words, ni un lugar en Letters, ni una permutación en la misma lectura en Thoughts. Cuando no queda nada, nace una pieza vacía y la obra se acaba.

White y Time leen el reloj. El genoma de White decide además hasta dónde baja su luz: es la permutación 105, y baja 105 valores.

Poems, Words y Letters dibujan la misma retícula de 5 × 5. Su lado son 125 partes, 5 × 5 × 5:

- Poems: el muro mide 1; la letra, 3; el renglón, 4.
- Words: el muro mide 3; la letra, 5.
- Letters: la columna mide 3; la letra, 5.
- Entre dos cosas que no se tocan cabe un muro; en Letters, una columna.
- Una abertura deja pasar una letra, con un muro a cada lado: mide 5 en Poems y 11 en Words. Se abre donde cae la suma.
- En la pantalla y en la lámina, Words y Letters dibujan la retícula en el mismo sitio. La de Poems no se ve, solo la casa, y llega más cerca del borde: a media celda.

Time ocupa la fila central de la misma retícula; su cifra mide 16.

## El diccionario de Words

La lista de partida son las 10.000 formas más usadas del inglés en la red (Google Trillion Word Corpus). Entran todas las que son palabras, sin mirar cuántas: 8.036. La curva tiene un lugar para cada una. Salen:

- Los nombres propios. La palabra que es también nombre propio se queda si al menos una de cada diez veces va en minúscula en SUBTLEX-US, 51 millones de palabras de subtítulos; con menos de cien apariciones decide el diccionario. Gentilicios, idiomas, religiones, meses, días y fiestas se quedan. Nueve cumplen la regla y salen, porque están en la lista como nombre o como marca: *ana, dee, dell, google, java, kay, soma, surrey* y *yahoo*.
- Las siglas y las abreviaturas, también las de unidades: *amp*, como *km*.
- La forma corta de una palabra, si en esos subtítulos se dice menos que la entera: *exec* y *executive*, *info* e *information*. Si se dice más, se queda: *phone* y *telephone*, *gym* y *gymnasium*.
- Los prefijos sueltos, los fragmentos y las faltas de ortografía.
- Las voces de otras lenguas que el diccionario inglés no recoge.

## Antes de cambiar algo

1. Lo nacido no cambia. Una pieza es su semilla (`genoma#número`) y las reglas; `tests/` guarda la huella de todas, también de las que faltan por nacer. Si una regla cambia alguna pieza, cambia también la fecha de las reglas, `REGLAS` en `fuente/reloj.js`: va en la leyenda de la lámina.
2. Hay un solo reloj. Se edita en `fuente/reloj.js`, nunca dentro de una página.
3. El número de la última pieza está en cada obra y en `index.html`, para el calendario. Words nace con sus 8.036 palabras: no tiene piezas prenatales.
4. La velocidad de cada glifo de Thoughts la determina su firma: en cada paso de la manecilla más rápida avanza tantas partes de una vuelta de 120 como mide su amplitud, de 2 a 6. No se cambia. El ángulo se calcula del instante, contado desde el origen; no se acumula ni empieza al entrar.
5. La composición no depende de la letra instalada: los anchos están en `fuente/letra.js`.
6. Las piezas vivas se cuentan 1, 2, 3…; las prenatales, −1, −2, −3… No hay pieza 0.
