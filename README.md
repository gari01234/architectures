# Dear: Architectures

https://gari01234.github.io/architectures/

Seis obras y su reloj, por el orden de sus estaciones: Poems, Words, Color, White, Letters, Thoughts; Time.

## Qué hay aquí

- `dear_*.html`, `Dear_White.html` — las obras. Cada archivo se basta a sí mismo; Thoughts usa además `lib/`.
- `index.html` — la portada. Al entrar se ve una obra, la firma y el título. El título abre la teoría; la flecha, la lista de las obras con sus años y las próximas piezas. Las obras van por su estación: el paso de la manecilla más lenta en el que nacen, que es la tercera cifra de su genoma, de 1 a 5. En la tercera hay dos, Color y White, por su genoma. En sala hay una, viva: la de la estación que dice la cifra de la segunda manecilla más rápida; en la tercera, una vez Color y otra White. Cada 29,7 minutos entra otra, y la página toma su fondo y su tinta. Está donde está dentro de su página y a su tamaño; al abrir la lista se aparta. La pieza, los años de cada obra y el calendario los calcula el reloj.
- Dentro de una obra, de lado se pasa de pieza; hacia arriba o hacia abajo, de obra, en el orden de la portada y en redondo. Con el dedo, el ratón, el panel táctil o las flechas (`fuente/pantalla.js`). En Thoughts, el gesto empieza fuera del cubo, y la rueda acerca. En pantalla completa o dentro de otra página, la obra se queda.
- El panel de las obras, Show UI, es solo para el admin: aparece al escribir un número. En el código está su huella (`fuente/pantalla.js`), no el número.
- `information.html` — la teoría: se entra por el título de la portada, y por el mismo sitio se vuelve. `tests/teoria.test.mjs` calcula otra vez las cifras y las fechas que cita: si una obra cambia y el texto no, lo dice.
- `fuente/` — lo que comparten, escrito una sola vez: el reloj, la curva, la letra, la navegación, la lámina A3. `node fuente/armar.mjs` lo copia dentro de cada página.
- `tests/` — lo que no debe cambiar. Se ejecuta con `node --test` y en cada subida a `main`.
- `lib/`, `licencias/` — la biblioteca 3D (three.js 0.128, MIT) y la letra de reserva (derivada de Jost*, OFL).

## La ley

El reloj empieza el 22 de junio de 2026 a medianoche, en la hora universal: es el primer día de fertilidad 5 desde el 16 de mayo, cuando empezó el proyecto. El título de una obra da su genoma, y el genoma, cuándo nacen sus piezas.

En Poems, Words, Color y Letters, las cinco cifras del genoma son también los cinco coeficientes de una curva, y de ella sale lo que hay en cada pieza (`fuente/curva.js`):

| Obra | Plano | Vuelta | Qué es cada punto | Última pieza |
|---|---|---|---|---|
| Poems | 113 | 120 | un recinto por permutación | 539 |
| Words | 1.079.633 | 15.625 = 15.624 + 1 | una palabra, y el cero | 1.258 |
| Color | 4.133, 769 y 1.021 | 257, 258 y 259 | un nivel de una de las tres luces, de 0 a 255; el cero y los que sobran, nada | 1.342.134 |
| Letters | 16.231 | 16.225 = 26 × 624 + 1 | 624 lugares para cada letra, y el cero | 641 |

Sumando siempre el mismo punto se da una vuelta por la curva y se llega al cero. Cada obra está en el menor plano que le da la vuelta que necesita. En Poems y en Letters, la vuelta pasa por todos los puntos de la curva; en Words, por uno de cada 69; en Color, por uno de cada 16, 3 y 4.

1. De izquierda a derecha, los puntos de la vuelta llevan los elementos por su número. El de una permutación es su rango. El de una palabra o una letra se lo da el motor, del genoma y de ella misma, `genoma#PALABRA`: como el título da el genoma. El recorrido por los puntos dice cuál viene. En Color no hace falta un número: un nivel ya lo es.
2. Lo que no cabe espera a la pieza siguiente.
3. La suma decide lo que es de toda la pieza: el lugar de los recintos y de las puertas, los vanos.
4. Nada sale dos veces, tampoco lo que salió en una pieza prenatal: ni una planta en Poems, ni una palabra en Words, ni un color en Color, ni un lugar en Letters. Cuando no queda nada, nace una pieza vacía y la obra se acaba. Thoughts sigue la misma ley: ninguna escena sale dos veces.

**Qué pieza se ve** lo dice también el reloj, al entrar en una obra, con la página abierta y en la portada. Al nacer una pieza, se ve ella. Después, en cada paso de la segunda manecilla más rápida, 29,7 minutos, la anterior, porque hacia adelante no hay ninguna; tras la primera se vuelve a la última. Quien desliza la cambia a mano hasta el paso siguiente. Es la manecilla que trae los nacimientos: de los 5.289 de Poems, Words, Letters y Thoughts, 5.276 caen al empezar un paso suyo; de los de Color, el 99,8 %.

Color viene de FRBN, de julio de 2025: la escena de lo que hoy es Thoughts, sin sus volúmenes. La pantalla entera es de un color, que pasa poco a poco al siguiente, y en el centro hay un poco más de luz:

- **El recorrido.** Un color de la pantalla son tres luces de 256 niveles, y cada una da su vuelta: la roja en 257 pasos, la verde en 258 y la azul en 259. Dos a dos, esos números no tienen divisores comunes: las tres juntas pasan por los 16.777.216 colores, una vez por cada uno. De izquierda a derecha, los puntos de abajo son los niveles de 0 a 127; el opuesto de un punto es el nivel que le falta al suyo para 255. El opuesto de un color es así su complementario, y las piezas prenatales son, color por color, los complementarios de las primeras vivas.
- **La pieza** son Φ colores, los siguientes.
- **El ritmo.** Una pieza se ve un paso de la segunda manecilla más rápida, 29,7 minutos. El paso se divide en 24, el máximo de Φ, y en cada parte entra un color: 74 segundos. Una pieza de 24 se ve entera una vez; una de menos vuelve a empezar, y la de uno, cuando ha entrado, se queda quieta.
- **El paso de un color al siguiente** es media vuelta de una rueda, (1 − cos πt) / 2, la que mueve la luz de White. Al acabar, la pantalla entera es del color que entraba.
- **La luz del centro** es blanca: las tres luces suben lo mismo, 25,5 niveles, el 10 % de blanco que ya tenía FRBN. Hacia fuera se deshace con la misma rueda, (1 − rueda(d))², y acaba en medio de cada borde. El 10 % y el centro no salen del sistema: los decidió su autor.
- **Los niveles que no son enteros** se reparten entre los puntos de la pantalla con el número plástico, la solución de x³ = x + 1.

Thoughts es la obra de origen. No usa la curva:

- **La lectura** reparte las cinco cifras entre cinco atributos: forma, color, x, y, z. Es una para toda la escena, y la da el reloj. Cada manecilla lleva un atributo; cuando las cinco marcan cinco cifras distintas, marcan una permutación, y esa es la lectura hasta que marcan otra. Una pieza nace cuando marcan el genoma: en la primera. En cada toque del botón 120, cada cifra pasa al atributo de al lado, hasta que el reloj marca otra lectura.
- **El volumen.** Los cinco altos son los de los rectángulos de raíz, de √1 a √5, sobre la misma base. En una columna del cubo hay tres como mucho, y el más alto mide un tercio: 10 de 30. De ahí la base, 2√5. El grueso, ½, sale de ella: 2√5 es la media proporcional de 4 y 5, y ½ es lo que hay entre el centro del semicírculo trazado sobre 4 + 5 y el punto en que se juntan. El radio, 4½, es la diagonal de la planta: lo que ocupa al girar, tres cuartos de su capa.
- **El lugar.** De izquierda a derecha y de atrás adelante, la cifra dice la capa; de abajo arriba, reparte el espacio libre de la columna.
- **Qué glifos.** El genoma y el número de la pieza dan una secuencia, y de ella salen, una a una, Φ permutaciones. Se salta la que solo se diferencia de otra que ya está en dos cifras intercambiadas: en alguna lectura caerían en el mismo sitio. Así ningún glifo toca a otro en ninguna.
- **El color.** El genoma, las permutaciones de la escena y la que marca el reloj son un texto, y el texto da una secuencia, como el título da el genoma. De ella salen, uno a uno, el fondo, el cubo y cada glifo. Cada color es cualquiera de los 16.777.216 de la pantalla: no hay paleta.
- **La luz.** Hay una sola, la de quien mira, y está a un cubo de distancia. Una cara vuelta hacia ella tiene justo su color; al girar, se oscurece. El fondo no recibe luz: se ve tal como sale. El cubo es transparente y tiñe un quinto.
- **La velocidad** es la amplitud de la firma menos uno: 1, 2, 3, 4 o 5. El tiempo lo da el reloj, desde que nace la pieza: todas nacen de frente.
- **El final.** Una pieza de cada 24 lleva un solo glifo. Cuando las 120 permutaciones han estado solas no queda ninguna: la 2.851 nace vacía, el 9 de febrero de 2126.

White y Time leen el reloj, y en ellas no nace nada. El genoma de White decide además hasta dónde baja su luz: es la permutación 105, y baja 105 valores.

Poems, Words y Letters dibujan la misma retícula de 5 × 5. Su lado son 125 partes, 5 × 5 × 5:

- Poems: el muro mide 1; la letra, 3; el renglón, 4.
- Words: la letra mide 5; el muro tiene de grueso lo que ella de alto, 3,77.
- Letters: la letra mide 5; la columna, de diámetro, lo mismo: 3,77.
- En la retícula caben 25 × 25 letras: son los lugares. En Words y en Letters queda siempre uno libre, 5 partes, entre dos palabras, entre dos letras, y entre ellas y un muro o una columna.
- Una abertura deja pasar una letra, con un muro a cada lado: mide 5 en Poems y 12,54 en Words. Se abre donde cae la suma. En Poems, la puerta que da al exterior está en el lado exterior más largo; si hay varios, en el que la deja más cerca de la suma.
- Alrededor de la retícula queda una celda, en la pantalla y en la lámina: el lado corto mide siete. En Poems, media: la retícula no se ve, solo la casa, que casi nunca la llena.

Time ocupa la fila central de la misma retícula, en el mismo sitio que Words y Letters; su cifra mide la celda, como cada letra de Letters mide su lugar. En Thoughts, de frente, la cara de delante del cubo ocupa también cinco de las siete.

## Las palabras de Words

Son las que la gente se escribió un día: el 22 de junio de 2022, en Reddit.

- **El día.** El reloj arranca un 22 de junio. El de 2022 es el último antes de ChatGPT, que salió el 30 de noviembre de ese año: después no se sabe si escribe una persona o una máquina.
- **El lugar.** Es el más grande que hemos encontrado donde la gente se escribe en inglés y del que cualquiera puede bajar un día entero, con hora y autor, y volver a contarlo. De aquel día quedan 6.873.893 comentarios con autor, de 1.887.824 cuentas. No es el inglés de todos: es el de ese día en ese lugar.
- **Cuántas.** El recinto mide 125 partes por lado, y 125 × 125 son 15.625. Una es el cero, el recinto vacío del final. Las otras 15.624 son una palabra cada una.
- **Cuáles.** Las que escribió más gente. Una cuenta vale una vez por palabra, la escriba una vez o cien. La última la escribieron 108. Con 108 había 85 y cabían 14: entraron por su número, el que el motor da a cada una.

**Ninguna sale por lo que significa, ni por no estar en el diccionario.** Lo único que decide es cuánta gente la escribió. El diccionario, el Wikcionario en inglés, sirve para saber qué significa una palabra y cuáles son sus formas. *Teamfight*, *jutsu* y *rofl* no están en él, o están solo como siglas; la gente las usa como palabras, y entran.

**Qué cuenta.** Cada vez cuenta para lo que la palabra es en su frase. Ha de tener ahí un significado, y no ser el nombre propio de una persona, un personaje, una marca, un lugar, una obra, un equipo o un grupo.

- Una palabra que es también un nombre entra solo por las veces en que es la palabra: *frank*, sincero; *nick*, un corte o un apodo; *rose*, la flor.
- Lo que el inglés escribe con mayúscula sin que sea el nombre de uno solo cuenta igual: pueblos, lenguas, religiones, partidos, meses, días, fiestas, signos del zodiaco, títulos, y los seres de una clase, como *hobbit* o *griffin*.
- Lo que un juego llama con una palabra cuenta si nombra una clase de ser, de cosa, de oficio, de poder o de partida: *haki*, *cavalier*, *ironman*. Si es el nombre de un personaje, de un sitio, de una carta o de un modelo, no.
- Una marca es una palabra si la mayoría la usa para la cosa y la escribe con minúscula: *frisbee*, *snickers*.
- Una sigla lo es si se lee como una palabra y la mayoría ya no la escribe toda en mayúsculas: *aids*, *milf*, *lmao*. Si se lee letra a letra, no: *DIY*, *WTF*, *OMG*.
- Una palabra acortada es otra si se dice como se escribe: *vid*, *temp*, *corp*. Si solo se escribe corta y se dice entera, no: *govt*, *ppl*.
- No entran las letras, los prefijos sueltos, los trozos que casi solo viven dentro de otra (*fashioned*, de *old-fashioned*), las voces de otras lenguas ni lo que lleva apóstrofo: *don't*, *o'clock*. Una cara dibujada con letras tampoco: *owo*.

**Cómo se escribe.** Como la escribe más gente.

- Las compuestas. *Hotdog* no es un perro: es otra palabra que *hot* y que *dog*. Cuando dos palabras juntas nombran una sola cosa, una cualidad o una acción, cuenta la gente que las escribe juntas, aunque más gente las separe: *cellphone* la escriben junta 339 personas y separada 788, y entra. También las que el inglés ya tiene por una sola: *oftentimes*, *nowadays*. La obra solo lleva letras, así que el guion no se dibuja: *tshirt*, *xray*. Una expresión que separada dice lo mismo, y a la que solo le falta el espacio, cuenta para sus palabras: *alot*, *ofcourse*, *awhile*, *moreso*. Se leyeron una por una.
- Con acento o sin él, igual: *fiancé*, *fiancée*, *piñata*, *touché*, *jalapeño* y *sauté* lo llevan; *cafe* y *cliche*, no.
- Entre dos grafías de la misma palabra, la más escrita: *grey*, no *gray*; *ok*, no *okay*. La otra es otra palabra si el diccionario le da un significado que la primera no tiene, y es el que le da la mayoría: *bruh* no es *bro*.
- Una errata cuenta para la palabra que se quería escribir.

**Qué es la misma palabra.** Cada una sale una vez, en su forma de diccionario: el nombre en singular, el verbo en infinitivo. Si ese día nadie la escribió así, sale como la escribió más gente: *antics*.

- El plural cuenta para su singular: *books* es *book*. Si en plural es otra cosa, es otra palabra, y cuenta la gente que la escribió con ese sentido: *glasses*, gafas, no es *glass*; *arms*, armas, no es *arm*; *bananas*, loco, no es *banana*. Si en su sentido no se puede decir de uno, sale en plural: *outskirts*, *belongings*. La que acaba en *-s* y no es el plural de otra se queda: *news*, *cheers*, *hers*, *scissors*.
- Las formas de un verbo cuentan para él cuando cuentan la acción o lo que queda de ella: *went* es *go*; *painted*, *paint*; *injured*, *injure*. Una forma es otra palabra si dice algo que su verbo no dice: *stoned*, drogado; *used to*. Si dice cómo se siente alguien, cómo es o qué es: *intrigued*, intrigado; *demanding*, exigente; *married*, casado. Si nombra una cosa: *filling*, un empaste. Y si más de la mitad de las veces es de otra clase: *broken*, *fishing*, *voting*, *including*. Cada vez cuenta para lo que es en su frase: *married* cuenta en *marry* cuando es lo que alguien hizo.
- El comparativo y el superlativo cuentan para su adjetivo: *bigger* y *biggest* son *big*. Son otra palabra si dicen otra cosa: *less*, *more*, *later*, *latest*.
- Dos palabras que se escriben igual se reparten las veces: *left*, la izquierda, y *left*, de *leave*; *lit*, de *light*, y *lit*, literatura.
- Del inglés de otros países sale lo que el diccionario marca así y usa más gente de la que escribe *colour* que de la que escribe *color*: *mum*, *whilst*.

Un programa aplica la regla con el diccionario y la clase que cada palabra tiene en su frase. Donde no basta, se decidió a mano, casi siempre leyendo sus frases: son 2.838 decisiones, cada una con su razón. Después, las 15.624 se leyeron una por una, tres veces.

**Fuentes.** Los mensajes: el archivo Arctic Shift de Reddit, en Hugging Face (`open-index/arctic`, `data/comments/2022/06`, partes 300 a 315). El diccionario: Wikcionario en inglés, volcado del 1 de junio de 2026, extraído con wiktextract (CC BY-SA 4.0). Las erratas: la lista de codespell (CC BY-SA 3.0). La clase de las palabras: spaCy, `en_core_web_trf` 3.8.0 (MIT).

## Antes de cambiar algo

1. Lo nacido no cambia. Una pieza es su semilla (`genoma#número`) y las reglas; `tests/` guarda la huella de todas, también de las que faltan por nacer. Si una regla cambia alguna pieza, cambia también la fecha de las reglas, `REGLAS` en `fuente/reloj.js`: va en la leyenda de la lámina.
2. Hay un solo reloj. Se edita en `fuente/reloj.js`, nunca dentro de una página.
3. El número de la última pieza está en cada obra y en `index.html`, para los años y el calendario. El de Color es muy grande para contarlo al abrir la página: en `index.html` va escrito el segundo en que nace. Words nace con sus 15.624 palabras: no tiene piezas prenatales.
4. Las reglas de Thoughts son de su autor y no se cambian sin él. La velocidad cuenta pasos de la manecilla más rápida: en cada uno, un glifo avanza tantas partes de una vuelta de 120 como dice su velocidad. El ángulo se calcula del tiempo que hace que nació la pieza; no se acumula ni empieza al entrar. Los colores no se cambian por la dirección de la página.
5. La composición no depende de la letra instalada: los anchos están en `fuente/letra.js`. Entre dos letras queda el aire que traen, y ninguno más.
6. Las piezas vivas se cuentan 1, 2, 3…; las prenatales, −1, −2, −3… No hay pieza 0.
