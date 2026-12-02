# «Mientras tanto, Margot…» · los jefes de niñeros, interludios dentro de la campaña

Fecha: 2026-12-02 · Estado: aprobado por Facu (con los cambios del 2/12: jefes niñeros y un minijuego distinto por jefe)

## Por qué
¡Otra, Margot! gusta, pero suelto se siente como un minijuego aparte. La campaña (*El rescate de Margot*, 4 actos + Acto 5) ya tiene historia, y en ella Margot está secuestrada. Lo juega la familia de Douge y Marine, de a una persona. La idea: entre actos, la cámara se va a Margot en cautiverio, que vuelve locos a sus secuestradores con un minijuego, y **lo que logre ayuda a su propio rescate**.

## Objetivos
- Que los minijuegos de Margot formen parte de la aventura, no que sean links sueltos.
- Que el resultado importe: un buen interludio debilita al jefe siguiente.
- Humor familiar bien evidente: el secuestrador sufre a la vista.
- Reusar lo que ya existe: ¡Otra, Margot! (3 temas), las poses de los jefes y el flujo de `playMiniScene` / `spawnX`.

## No objetivos (por ahora)
- Minijuegos nuevos (torre de medialunas, etc.): entran en una segunda etapa.
- El «cuarto de Margot» en la portada para rejugarlos sueltos (segunda etapa; la página suelta `otra-margot.html` sigue funcionando como hoy).
- Arte nuevo: esta etapa usa solo imágenes que ya están en el repo.

## Anti-objetivos (sería un fracaso aunque funcione)
- Que el interludio corte el ritmo de la campaña: tiene que poder saltearse y durar menos de un minuto.
- Que perder el interludio castigue: una mala nota nunca empeora al jefe, solo deja de ayudar.
- Dos juegos de ritmo seguidos: no va antes de Big Chaky, que ya es un duelo de baile.

## Enfoques considerados
1. **Interludios dentro de la campaña** (elegido por Facu). Se reusa todo; el resultado alimenta al jefe siguiente.
2. Aventura aparte «Un día con Margot»: más cara, necesita 3-4 minijuegos nuevos y compite con la campaña.
3. Las dos cosas: el 1 más un menú de rejuego. Queda como segunda etapa del 1.

## Cómo se juega
**Tono (pedido de Facu):** antes de cada jefe, «Mientras tanto…»: el jefe hace de niñero de Margot y, para entretenerla, la pone a jugar. Margot lo deja agotado: cuanto mejor juegue, más cansado llega el jefe a la pelea. Humor bien evidente. **No siempre el mismo minijuego.**

```
… fin de la calle del acto → mini-escena actual («pre_<jefe>»)
→ CORTE «MIENTRAS TANTO…» (el jefe con Margot + frase de niñero, 2-3 s, salteable)
→ minijuego del jefe, con el jefe mirando en una esquina
→ tarjeta de resultado: nota + efecto («¡Lale quedó agotado! −20 % de vida»)
→ arena del jefe, que arranca con la vida que corresponde
```

| Acto | Niñero | Minijuego | Estado |
|---|---|---|---|
| 2 (antes de Cepi) | Cepi | **¡Otra, Margot!** (le da sonajero, chupete y mamadera; ella arma una banda). Tema *Sueños de papilla* | Existe, adaptar a modo interludio |
| 3 (antes de Lale) | Lale | **Torre de medialunas** (balance): una medialuna se balancea arriba; un toque la suelta; tiene que caer sobre la torre; lo que sobresale se cae; la torre se tambalea. Lale se agarra la cabeza; manteca volando | **Nuevo** |
| 4 (antes de Pinky) | Pinky | ¡Atajala, Margot! (penales) | Segunda etapa; mientras tanto ¡Otra, Margot! con *Rastro* o sin interludio |
| 1 (Chaky) y 5 (Facu) | — | sin interludio (Chaky ya es duelo de baile) | — |

**Torre de medialunas · reglas propuestas (a afinar al construir):** partida de ~45 s o hasta que la torre se cae 3 veces; puntaje por medialuna apilada y bonus por caída perfecta (centrada); la velocidad del balanceo sube cada 5 pisos; nota S–D por altura/precisión con los mismos umbrales de nota que ¡Otra, Margot!; mismo contrato `postMessage({ type: 'om:result', grade, score })`. Página propia `3d/torre-medialunas.html`, con modo suelto y modo `?interludio=lale`. Arte: medialuna/manteca dibujadas en SVG hasta tener Gemini; fondo del obrador de Le Blé si existe en `3d/assets`.

**Premio según la nota** (el jefe tiene 30 de vida y pasa de fase a 20 y a 10):

| Nota | El jefe arranca con | Cartel |
|---|---|---|
| S | 24 (−20 %) | «¡Lo dejó KO de los nervios!» |
| A | 26 | «¡Lo dejó mareado!» |
| B | 28 | «Lo dejó medio aturdido» |
| C / D / salteado | 30 (sin cambio) | «Margot lo intentó…» |

El premio acorta la fase 1 pero nunca la saltea, así no se pierde contenido del jefe (decisión de Claude).
Las notas usan los mismos umbrales que el juego suelto (S ≥ 95 %, A ≥ 85 %, B ≥ 70 %).

**El secuestrador en pantalla:** en el interludio aparece en una esquina, arriba, con sus poses de arena que ya existen. Arranca en reposo, pasa a «golpeado» cuando Margot entra en fiebre y queda en «KO» o «mareado» si la nota final es S o A. En la tarjeta de corte dice una frase propia (ES/FR), por ejemplo Cepi: «¿Esta nena no se cansa nunca?».

## Decisiones de construcción (decididas por Claude, Facu puede corregir)
- **Duración:** la partida dura 46-47 s; con las tarjetas el interludio completo ronda el minuto. Se acepta.
- **El secuestrador:** pasa a «golpeado» cuando Margot entra en fiebre (combo 12, ya existe). Poses por jefe según lo que hay: Cepi `idle/hurt/stun/ko`, Lale `idle/hurt/floured/ko`, Pinky `idle/hurt/stun/ko`.
- **¡Otra, Margot! se abre adentro del juego en una capa (iframe) a pantalla completa**, con `otra-margot.html?interludio=<jefe>`. La campaña 3D queda en pausa debajo, sin recargar (recargar Three.js es lento en el iPhone). El iframe avisa el resultado con `postMessage({ type: 'om:result', grade, score })` y el juego lo cierra.
- En modo interludio la página salta el menú de temas: muestra la tarjeta «Mientras tanto…» con un botón «¡A molestar!» (el toque destraba el audio en Safari) y al terminar muestra un solo botón «Volver al rescate».
- El premio se aplica pasando `hp` a `spawnCepi / spawnLale / spawnPinky`, que ya lo aceptan.
- **Checkpoint:** `saveCheckpoint` hoy guarda `{id, heroId, score, time}`; se le suma `bossHp`. «Reintentar» después de perder con el jefe y «CONTINUAR» desde la portada arrancan al jefe con esa misma vida y **no repiten el interludio** (no se puede farmear la S; la nota que vale es la primera).
- **Dónde se engancha:** solo en el flujo normal «mini-escena `pre_cepi` / `pre_lale` / `pre_pinky` → jefe». Las entradas directas (`?probar=<jefe>`, `?probar=byd`, CONTINUAR, Reintentar) no muestran interludio.
- **Estado del juego:** nuevo `game.state = 'interlude'` que congela el bucle 3D y la entrada; la música de la campaña se pausa y se retoma al cerrar. El iframe tiene su propio AudioContext (Safari permite varios; se cierra al quitar el iframe).
- Salteable: un botón «Saltar» en la tarjeta de corte (cuenta como C, sin premio). Con `?probar=` el interludio se saltea solo, salvo con `?probar=interludio-cepi|lale|pinky`, que lo abren directo.
- Música: la campaña baja su música mientras dura el interludio y la retoma al volver.
- Sin arte nuevo: las poses `arena_cepi_*`, `arena_lale_*`, `arena_pinky_*` y la tarjeta de corte en CSS (estilo cómic, con la frase del secuestrador).

## Lo que queda a criterio de quien construya
- El diseño exacto de la tarjeta «Mientras tanto…» y el tamaño del secuestrador en la esquina (sin tapar los carriles).
- Las frases de cada secuestrador (ES/FR), con humor bien evidente.

## Cómo se prueba
- Tests: el mapeo nota → vida; el modo interludio no muestra el menú de temas; el mensaje `om:result` sale con nota y puntaje.
- Bot en Chromium (1280×720 y 430×932 táctil) recorriendo `?probar=interludio-cepi`: el corte, la partida, la tarjeta de resultado, la vuelta y Cepi arrancando con 21 de vida si sacó S. Aclarar que no es Safari físico.

## Segunda etapa (no entra ahora)
Minijuegos nuevos para Chaky/Lale/Facu (torre de medialunas, papilla al vuelo…), el cuarto de Margot en la portada y arte de Gemini para los 4 objetos.
