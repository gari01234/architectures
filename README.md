# Dear: Architectures

https://gari01234.github.io/architectures/

Cinco obras y su reloj, por el orden de sus estaciones: Poems, Words, White, Letters, Thoughts; Time.

## Qué hay aquí

- `dear_*.html`, `Dear_White.html` — las obras. Cada archivo se basta a sí mismo; Thoughts usa además `lib/`.
- `index.html` — la portada y el calendario. Las obras van por su estación: el paso de la manecilla más lenta en el que nacen, que es la tercera cifra de su genoma, de 1 a 5.
- `fuente/` — lo que comparten, escrito una sola vez: el reloj, la curva, la letra, la navegación, la lámina A3. `node fuente/armar.mjs` lo copia dentro de cada página.
- `tests/` — lo que no debe cambiar. Se ejecuta con `node --test` y en cada subida a `main`.
- `lib/`, `licencias/` — la biblioteca 3D (three.js 0.128, MIT) y la letra de reserva (derivada de Jost*, OFL).

## La ley

El reloj empieza el 22 de junio de 2026 a medianoche, en la hora universal: es el primer día de fertilidad 5 desde el 16 de mayo, cuando empezó el proyecto. El título de una obra da su genoma, y el genoma, cuándo nacen sus piezas.

En Poems, Words y Letters, las cinco cifras del genoma son también los cinco coeficientes de una curva, y de ella sale lo que hay en cada pieza (`fuente/curva.js`):

| Obra | Plano | Puntos | Qué son | Última pieza |
|---|---|---|---|---|
| Poems | 113 | 120 | un recinto por permutación | 539 |
| Words | 5.281 | 5.361 | un lugar por palabra, y el cero | 434 |
| Letters | 16.231 | 16.225 = 26 × 624 + 1 | 624 lugares para cada letra, y el cero | 641 |

Sumando siempre el mismo punto se da una vuelta por la curva y se llega al cero. Cada obra está en el menor plano que le da la vuelta que necesita: de 120 en Poems, de 5.361 en Words y de 16.225 en Letters. Una vuelta de la medida justa existe para cualquier número de palabras: el vocabulario no se ajusta a la curva.

1. De izquierda a derecha, los puntos llevan los elementos por su número. El de una permutación es su rango. El de una palabra o una letra se lo da el motor, del genoma y de ella misma, `genoma#PALABRA`: como el título da el genoma. El recorrido por los puntos dice cuál viene.
2. Lo que no cabe espera a la pieza siguiente.
3. La suma decide lo que es de toda la pieza: el lugar de los recintos y de las puertas, los vanos.
4. Nada sale dos veces, tampoco lo que salió en una pieza prenatal: ni una planta en Poems, ni una palabra en Words, ni un lugar en Letters. Cuando no queda nada, nace una pieza vacía y la obra se acaba. Thoughts sigue la misma ley: ninguna escena sale dos veces.

Thoughts es la obra de origen. No usa la curva:

- **La lectura** reparte las cinco cifras entre cinco atributos: forma, color, x, y, z. Es una para toda la escena, y la da el reloj. Cada manecilla lleva un atributo; cuando las cinco marcan cinco cifras distintas, marcan una permutación, y esa es la lectura hasta que marcan otra. Una pieza nace cuando marcan el genoma: en la primera. En cada toque del botón 120, cada cifra pasa al atributo de al lado, hasta que el reloj marca otra lectura.
- **El volumen.** Los cinco altos son los de los rectángulos de raíz, de √1 a √5, sobre la misma base. En una columna del cubo hay tres como mucho, y el más alto mide un tercio: 10 de 30. De ahí la base, 2√5. El grueso, ½, sale de ella: 2√5 es la media proporcional de 4 y 5, y ½ es lo que hay entre el centro del semicírculo trazado sobre 4 + 5 y el punto en que se juntan. El radio, 4½, es la diagonal de la planta: lo que ocupa al girar, tres cuartos de su capa.
- **El lugar.** De izquierda a derecha y de atrás adelante, la cifra dice la capa; de abajo arriba, reparte el espacio libre de la columna.
- **Qué glifos.** El genoma y el número de la pieza dan una secuencia, y de ella salen, una a una, Φ permutaciones. Se salta la que solo se diferencia de otra que ya está en dos cifras intercambiadas: en alguna lectura caerían en el mismo sitio. Así ningún glifo toca a otro en ninguna.
- **El color.** El genoma, las permutaciones de la escena y la que marca el reloj son un texto, y el texto da una secuencia, como el título da el genoma. De ella salen, uno a uno, el fondo, el cubo y cada glifo. Cada color es cualquiera de los 16.777.216 de la pantalla: no hay paleta.
- **La luz.** Hay una sola, la de quien mira, y está a un cubo de distancia. Una cara vuelta hacia ella tiene justo su color; al girar, se oscurece. El fondo no recibe luz: se ve tal como sale. El cubo es transparente y tiñe un quinto.
- **La velocidad** es la amplitud de la firma menos uno: 1, 2, 3, 4 o 5. El tiempo lo da el reloj, desde que nace la pieza: todas nacen de frente.
- **El final.** Una pieza de cada 24 lleva un solo glifo. Cuando las 120 permutaciones han estado solas no queda ninguna: la 2.851 nace vacía, el 9 de febrero de 2126.

White y Time leen el reloj. El genoma de White decide además hasta dónde baja su luz: es la permutación 105, y baja 105 valores.

Poems, Words y Letters dibujan la misma retícula de 5 × 5. Su lado son 125 partes, 5 × 5 × 5:

- Poems: el muro mide 1; la letra, 3; el renglón, 4.
- Words: la letra mide 5; el muro tiene de grueso lo que ella de alto, 3,77.
- Letters: la letra mide 5; la columna, de diámetro, lo mismo: 3,77.
- En la retícula caben 25 × 25 letras: son los lugares. En Words y en Letters queda siempre uno libre, 5 partes, entre dos palabras, entre dos letras, y entre ellas y un muro o una columna.
- Una abertura deja pasar una letra, con un muro a cada lado: mide 5 en Poems y 12,54 en Words. Se abre donde cae la suma. En Poems, la puerta que da al exterior está en el lado exterior más largo; si hay varios, en el que la deja más cerca de la suma.
- Alrededor de la retícula queda una celda, en la pantalla y en la lámina: el lado corto mide siete. En Poems, media: la retícula no se ve, solo la casa, que casi nunca la llena.

Time ocupa la fila central de la misma retícula, en el mismo sitio que Words y Letters; su cifra mide la celda, como cada letra de Letters mide su lugar. En Thoughts, de frente, la cara de delante del cubo ocupa también cinco de las siete.

## El diccionario de Words

La lista de partida son las 10.000 formas más usadas del inglés en la red (Google Trillion Word Corpus). De ellas entran las que son palabras, y cada palabra, una vez, en la forma en que la da el diccionario. Son 5.360. La lista se cerró antes de buscar su plano.

**Ninguna palabra sale por lo que significa.** Un diccionario también elige, y a veces calla. Por eso no decide uno solo: es una palabra la que da en minúscula alguno de los diccionarios consultados o la que estaba en la lista de su autor, de octubre de 2026. También los nombres de pueblos, lenguas, religiones, partidos, meses, días y fiestas: el inglés los escribe con mayúscula, pero no son de uno solo.

Los diccionarios son SCOWL (en_US, versión 2020.12.07), WordNet 3.1 y dos listas de 275.000 palabras. Las formas que no daba ninguno se leyeron una por una: *phentermine* y *tramadol* están en el Merriam-Webster, y *trackback*, en el Oxford.

No entra lo que no es una palabra por sí solo, aunque algún diccionario lo traiga:

- Los nombres propios, las marcas y las siglas.
- Las letras, las abreviaturas y los símbolos, también los de unidades: *etc*, *km*, *amp*.
- Dos palabras escritas como se oyen: *gonna* es *going to*.
- Lo que queda al quitar un apóstrofo: *cant* es *can't*; *ll*, el final de *you'll*.
- Los prefijos que no van solos: *non*, *pre*, *multi*. Las voces de otras lenguas: *la*, *sans*. Las erratas: *voyuer*.

**Qué es la misma palabra.**

- El singular y el plural: *book* y *books*, *die* y *dice*. El plural sale siempre que su singular está, aunque tenga además otro sentido: *arms*, *glasses*. Las que acaban en *-s* sin ser un plural y las que no tienen singular se quedan: *news, physics, blues, thanks, pants*.
- Las formas de un verbo: *accept, accepts, accepted, accepting*.
- El comparativo y el superlativo: *big, bigger, biggest*; *good, better, best*.
- Los casos de un pronombre: *I* y *me*; *this* y *these*.
- Dos grafías: *color* y *colour*, *light* y *lite*. Se queda la que el diccionario da primero.
- La forma corta y la entera, si la corta se dice menos en los subtítulos de SUBTLEX-US, 51 millones de palabras: *info* es *information*; *bi*, *bisexual*. Si se dice más, es ya otra palabra: *phone* y *telephone*, *gym* y *gymnasium*.

Si en la lista solo está otra forma, entra la del diccionario: *unite* por *united*, *pupil* por *pupils*. Las formas son las de WordNet 3.1; donde no alcanza, como en los pronombres, las del Merriam-Webster.

La forma de una palabra se queda si es además otra. Lo es la que tiene en la lista su propio plural: *meeting*, de *meet*, por *meetings*; *cleaner*, de *clean*, por *cleaners*. La que acaba en *-ing* y no lo tiene nombra la acción, y es el verbo: *swimming* es *swim*. Las demás lo son si aparecen como otra palabra cinco veces o más en los textos con los que se hizo WordNet: *left*, la izquierda; *found*, fundar. *Saw*, la sierra, aparece una vez, y sale.

**Palabras que son también un nombre.** Muchas son además un nombre o una sigla: *rose* y *Rose*, *pin* y *PIN*. Son las que SCOWL, en su tamaño grande, da también con mayúscula. Decide el uso, en los subtítulos:

- Se queda la que tiene en la lista otra de sus formas, escrita más veces con minúscula que con mayúscula: *rose*, por *roses*; *god*, por *gods*; *pin*, por *pins*. Un nombre propio no tiene otras formas.
- Sale la que lleva mayúscula cuatro de cada cinco veces, o más: *china*, *daisy*, *jack*.
- De las demás, se queda la que va más veces con minúscula, como *bias* o *python*, y la que con minúscula está entre las 10.000 formas más usadas, como *apple* o *fox*.
- Las que no llegan a tanto se quedan si aparecen como palabra en los textos con los que se hizo WordNet, como *berry* o *constitution*, o si estaban en la lista de octubre, como *atlas*. *Google*, *dell* y *surrey*, no.

Si la palabra solo está en la lista por otra forma, la prueba se hace con esa: *wales* no es *wale*. *Hi* y *oh* llevan mayúscula porque abren la frase: a ellas no se les aplica.

## Antes de cambiar algo

1. Lo nacido no cambia. Una pieza es su semilla (`genoma#número`) y las reglas; `tests/` guarda la huella de todas, también de las que faltan por nacer. Si una regla cambia alguna pieza, cambia también la fecha de las reglas, `REGLAS` en `fuente/reloj.js`: va en la leyenda de la lámina.
2. Hay un solo reloj. Se edita en `fuente/reloj.js`, nunca dentro de una página.
3. El número de la última pieza está en cada obra y en `index.html`, para el calendario. Words nace con sus 5.360 palabras: no tiene piezas prenatales.
4. Las reglas de Thoughts son de su autor y no se cambian sin él. La velocidad cuenta pasos de la manecilla más rápida: en cada uno, un glifo avanza tantas partes de una vuelta de 120 como dice su velocidad. El ángulo se calcula del tiempo que hace que nació la pieza; no se acumula ni empieza al entrar. Los colores no se cambian por la dirección de la página.
5. La composición no depende de la letra instalada: los anchos están en `fuente/letra.js`. Entre dos letras queda el aire que traen, y ninguno más.
6. Las piezas vivas se cuentan 1, 2, 3…; las prenatales, −1, −2, −3… No hay pieza 0.
