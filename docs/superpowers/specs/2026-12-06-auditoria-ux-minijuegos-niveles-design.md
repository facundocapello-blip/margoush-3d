# Diseño: Auditoría y pulido UX de minijuegos, Pinky y campaña — MARGOUSH 3D

**Fecha:** 2026-12-06  
**Proyecto:** MARGOUSH 3D · El rescate de Margot (`C:\Users\fcapello\work\proyectos\margoush-3d`, rama `main`)  
**Enfoque elegido:** Opción B — Auditoría y pulido integral de claridad en los 5 minijuegos, el desafío de Pinky, la portada y los avisos de niveles/jefes.

---

## 1. Intención y por qué

MARGOUSH 3D ya tiene la campaña completa (5 actos, 4 persecuciones, bonus BYD, 4 interludios y 5 jefes), pero al jugarlo personas no habituadas a videojuegos (como la mamá de Facu en celular), hoy aparecen tres fricciones graves:

1. **Encierro sin salida:** varios minijuegos no tienen botón de salir durante la partida, usan etiquetas confusas (`‹ LE CONCEPT`), dejan trabado el cierre en modo suelto (`Cuadrá la caja`), o tapan el botón de pausa de la campaña cuando corren en `iframe`.
2. **Pinky (`Cuadrá la caja`) confuso y trabado entre rondas:** frena con dos carteles modales seguidos al alcanzar el objetivo en vez de pasar automáticamente a la Ronda 2/3, y su pantalla mezcla demasiados indicadores para alguien que no conoce el juego 2048.
3. **Falta de consistencia en claridad:** cada minijuego, persecución y jefe explica las reglas de forma distinta (algunos con párrafos largos, otros sin aviso claro en el primer segundo).

**Vara de éxito:** que una persona que nunca jugó videojuegos pueda agarrar el juego en un iPhone (430×932) o en escritorio (1280×720), entender en 2 segundos qué hacer en cada nivel o minijuego, y salir al menú o volver atrás en cualquier momento sin trabarse.

---

## 2. Objetivos, no-objetivos y anti-objetivos

### Objetivos
- **Salida universal garantizada** en los 5 minijuegos (`otra-margot.html`, `torre-medialunas.html`, `crayones.html`, `cuadra-caja.html`, `shhh.html`), tanto en modo suelto (desde Portada/Desafíos) como embebidos en `iframe` durante la campaña.
- **Rediseño de claridad en Pinky (`cuadra-caja.html`)** manteniendo su mecánica de juntar billetes iguales (2048), con **transición automática** al nivel 2 y nivel 3 sin tocar botones, HUD simplificado con escalera visual de billetes y guía interactiva en los primeros movimientos.
- **Pulido de claridad** en los otros 4 minijuegos, la portada (los 5 minijuegos visibles) y los primeros avisos en pantalla de persecuciones y jefes.
- Preservar `ES`/`FR`, audio tras gesto del usuario, safe-areas de iPhone 15 Pro Max y los 208+ tests automatizados.

### No-objetivos
- No cambiar la mecánica central de Pinky (sigue siendo juntar billetes iguales en tablero 4×4).
- No recortar ni reordenar los 5 actos ni la historia/cinemáticas recién ajustadas.
- No activar Supabase ranking (queda para el final por decisión del usuario).
- No generar nuevos assets/videos en Flow (créditos en espera hasta el 9/12).

### Anti-objetivos (qué sería un fallo aunque técnicamente funcione)
- Agregar tutoriales largos de varias páginas que obliguen a leer párrafos antes de jugar.
- Romper los `postMessage` existentes (`om:result`, `cc:result`) o la continuidad de checkpoints en `main.js`.
- Superponer botones de salida con el HUD o con la isla dinámica / safe-area del iPhone.

---

## 3. Enfoques considerados

| Opción | Qué hace | Trade-offs | Decisión |
|---|---|---|---|
| **A — Fix puntual** | Solo arregla salidas de minijuegos y rediseña Pinky. | Rápido, pero deja el resto de minijuegos y niveles con claridad despareja. | Descartada |
| **B — Auditoría y pulido integral** | Todo lo de A + estandarización de salidas/textos cortos en los 5 minijuegos, portada completa y avisos claros en niveles/jefes. | Más archivos tocados; se mitiga dividiendo en bloques chicos con tests y capturas. | **Elegida por Facu** |
| **C — Recorte de campaña** | Además de B, acorta o fusiona los 15 tramos de campaña. | Altera la narrativa que Facu acaba de aprobar. | Descartada |

---

## 4. Diseño detallado

### Bloque 1: Contrato universal de salida y navegación en los 5 minijuegos

#### Comportamiento en modo suelto (`window.parent === window`)
- Todos los minijuegos muestran en la esquina superior izquierda un botón táctil consistente (`min-height: 44px`, estilo `.pill` en `minigames.css`): **`‹ Volver`** (FR: **`‹ Retour`**) que lleva a `./index.html`.
- El botón está visible **en todo momento**: portada, partida en curso, pausa y pantalla de resultado.
- En pantallas de resultado en modo suelto, siempre hay dos acciones claras: **`Otra vez`** (primario) y **`Volver al menú`** (secundario `href="./index.html"`).
  - Corrige `crayones.html` (hoy solo tenía `Otra vez` en resultado suelto).
  - Corrige `cuadra-caja.html` (hoy el botón final al ganar solo hacía `postMessage` y dejaba al jugador trabado).
  - Corrige `torre-medialunas.html` (hoy no tenía botón de volver durante `data-mode="play"`).
  - Corrige `otra-margot.html` (reemplazar `‹ LE CONCEPT` por `‹ Volver` / `‹ Retour`, y asegurar botón de pausa/salir visible en partida móvil).
  - Corrige `shhh.html` (agregar botón `🔊/🔇` consistente y botón `Volver` visible también en el cierre).

#### Comportamiento en modo campaña (embebido en `iframe` desde `3d/js/main.js`)
- En vez de ocultar por completo el botón de arriba a la izquierda, se muestra un botón claro:
  - En **interludios** (`otra-margot`, `torre-medialunas`, `crayones`, `shhh`): **`Salir / Saltar`** (o botón `Ⅱ` / `‹ Menú`) que abre una mini-hoja de 2 opciones claras: **Seguir jugando**, **Saltar interludio** (envía `om:result` con `skipped: true` para ir directo al jefe), o **Salir al menú principal** (envía `{ type: 'mg:exit' }`).
  - En **Pinky (`cuadra-caja.html`)**: botón **`‹ Menú`** (o `Ⅱ`) arriba a la izquierda que abre una mini-hoja: **Seguir jugando**, **Reiniciar ronda** o **Salir al menú principal** (envía `{ type: 'mg:exit' }`).
- En `3d/js/main.js`: `openInterlude` y `openCuadraCaja` escuchan `{ type: 'mg:exit' }` del `iframe` activo, remueven el `iframe`, limpian listeners y vuelven limpiamente a la portada (`goHome()`), preservando el último checkpoint guardado para poder tocar **CONTINUAR** después.

---

### Bloque 2: Rediseño de claridad y flujo automático en Pinky (`3d/cuadra-caja.html`)

#### 2.1 Paso automático entre rondas (sin tocar botones)
- Al formarse el billete objetivo de la Ronda 1 (`$64`, o `$32` con ayuda de Margot) o de la Ronda 2 (`$128`):
  1. Se dispara un festejo breve y vistoso (`~1.2s`): sonido de triunfo, Margot salta, Pinky recibe golpe y aparece un banner flotante grande sobre el tablero: **`¡RONDA 1 LISTA! → RONDA 2 · ARMÁ $128`** (en Ronda 2 → **`¡RONDA 2 LISTA! → RONDA FINAL · ARMÁ $256`**).
  2. **Sin ningún cartel modal ni botón que tocar**, al cumplirse `~1.2s` arranca automáticamente la siguiente ronda con el tablero nuevo y un aviso breve en cinta (no bloqueante) si se activa una regla nueva (p. ej. `"Pinky ahora tapa algunos billetes con ?"` en Ronda 2, o `"Cuidado con el cheque rojo bloqueado"` en Ronda 3).
  3. Solo en la **Ronda 3 ganada** (victoria final contra Pinky) aparece la tarjeta de victoria con botón `Seguir` (en campaña envía `cc:result`; en modo suelto muestra `Otra vez` y `Volver al menú`).
  4. En caso de derrota (sin tiempo o sin jugadas), se mantiene el cartel claro con `Reintentar ronda` (y en modo suelto `Volver al menú`).

#### 2.2 Hacer el juego inmediatamente entendible para alguien que no conoce 2048
- **HUD limpio (menos ruido):**
  - Arriba: `[‹ Volver / Menú]  [Ronda 1/3]  [?]  [ES/FR]` (se quita el contador `★ puntos` del HUD superior durante la partida para no competir con la meta real; los puntos siguen sumándose internamente para el score/ranking final).
  - Bajo Pinky: se elimina la barra duplicada `"DESAFÍO PINKY"` y en su lugar se muestra la **Escalera visual de billetes** hacia la meta de la ronda:
    `[$2] → [$4] → [$8] → [$16] → [$32] → [🎯 $64]`
    - Los billetes ya alcanzados en el tablero se iluminan; el mayor actual pulsa suavemente; la meta final tiene marco dorado con `🎯`. Así tu mamá ve al instante qué está construyendo y cuánto le falta.
  - Debajo de la escalera: barra de tiempo limpia con segundos visibles (`⏱ 1:24`) para que no sea una barra muda.
- **Arranque claro en 1 pantalla corta:**
  - Tarjeta inicial ultra simple (solo en Ronda 1):
    - Título: **`Juntá billetes iguales`**
    - Animación visual existente (`$2 + $2 = $4` con dedo deslizando) más clara.
    - 1 sola frase corta: **`Deslizá en cualquier dirección para juntar dos billetes iguales y duplicarlos hasta armar $64.`** (sin explicar todavía sellos ni cheques de rondas futuras).
    - Botón grande **`¡Jugar!`** (y `‹ Volver` en modo suelto).
- **Guía en vivo en el tablero (primeros 2 movimientos + inactividad):**
  - En los primeros 2 movimientos de la Ronda 1 (y si el jugador queda 4s sin mover), se **resaltan con borde brillante** dos billetes iguales adyacentes (si hay par) y la mano `👆` muestra la dirección exacta para juntarlos, con un micro-texto debajo del tablero: `"Deslizá hacia la derecha → para juntar $2 + $2 = $4"`.
  - Si hay un movimiento válido pero el usuario deslizó en una dirección que no mueve nada, vibración visual suave del tablero + micro-aviso `"Probá hacia otro lado"`.
- **Botón `?` (ayuda rápida):**
  - En la barra superior, toca `?` en cualquier momento para pausar el reloj y ver una mini-ficha visual de 3 líneas: cómo se juntan, qué es el billete meta y qué hacen los sellos/cheques si están activos. Al cerrarla sigue jugando donde estaba.

---

### Bloque 3: Consistencia de claridad en los otros 4 minijuegos y Portada

1. **Portada (`3d/js/cover.js`):**
   - Mantener la portada `'h'` como **default activa** (preservando el selector de personaje Douge/Marine en portada y los 5 minijuegos en el panel *Desafíos*).
   - Completar también el bloque de Minijuegos de la variante `'g'` (`?portada=g`) para que muestre los **5 minijuegos** (agregando `Crayones en París` y `Shhh… Margot duerme` junto a `¡Otra, Margot!`, `Torre de medialunas` y `Cuadrá la caja`).
2. **Textos de entrada cortos y accionables (ES/FR) en los otros 4 minijuegos:**
   - `torre-medialunas.html`: acortar la explicación a 1 frase visual (`"Tocá la pantalla cuando la medialuna pase justo sobre la torre"`), añadir botón `‹ Volver` / pausa visible también durante la partida.
   - `otra-margot.html`: cambiar `‹ LE CONCEPT` por `‹ Volver` (FR: `‹ Retour`), añadir botón `Ⅱ` en la barra superior durante la canción que abre la hoja de pausa/salida con **`Volver a empezar`**, **`Cambiar tema`** y **`Volver al menú`** (suelto) o **`Volver a empezar`**, **`Saltar interludio`** y **`Salir al menú`** (campaña), evitando reanudar el secuenciador Web Audio a mitad de compás para no desincronizar notas en Safari iOS.
   - `crayones.html`: asegurar `‹ Volver` (con texto, no solo `‹`), botón `Volver al menú` en resultado suelto, y hoja de pausa/salida limpia en campaña.
   - `shhh.html`: en portada suelta, agregar 1 línea clara debajo del título antes de tocar (`"Arrastrá el dedo a izquierda y derecha para mantener a Margot dormida"`), añadir botón `🔊/🔇` en `#top`, mantener su ranking local (`shhh_scores`) intacto en modo suelto con `‹ Volver` siempre visible incluso al perder, y en campaña (`?interludio=facu`) mostrar botón de salida/salto en `#top`.

---

### Bloque 4: Revisión de claridad en niveles y jefes de la campaña (Actos 1–5)

Auditoría y pulido liviano (solo textos/avisos de entrada, sin tocar dificultad ni físicas) para que en el primer segundo de cada tramo quede claro qué hacer, respetando siempre las **mecánicas reales implementadas** y manteniendo los diálogos cómicos de `attachBossIntro`:
- **Persecuciones (`chase.js`):** asegurar que en Acto 1 (a pie), Acto 2 (BYD), Acto 3 (Lale) y Acto 4 (Pinky) el banner inicial + tip táctil muestre en 1 línea clara la acción principal (p. ej. `"Deslizá para esquivar · Tocá DEVOLVER cuando brille"`).
- **Bonus BYD (`bonus.js`):** aviso inicial de 1 línea (`"¡Tocá rápido para romper el auto antes de que cargue!"`).
- **Arenas de jefes (`arena.js`, `arena_cepi.js`, `arena_lale.js`, `arena_facu.js`):** mantener el diálogo narrativo en `attachBossIntro` / `.chaky-intro` y asegurar que la tarjeta de fase 1 (`PHASE_CARDS` / `CARDS[1]`) enuncie la regla real de forma ultra directa:
  - **Big Chaky (`arena.js`):** duelo de 4 carriles — tocar cada juguete/paso cuando llega a la línea inferior.
  - **Cepi (`arena_cepi.js`):** fase 1 — devolver la pelota dorada o pegarle cuando se cansa (y avisar claro en fase 2 de flechas).
  - **Lale (`arena_lale.js`):** fase 1 — pegarle a la bolsa de harina para enharinarlo y golpearlo.
  - **Facu (`arena_facu.js`):** fase 1 — salir de la mira roja y pegarle cuando se frena a pintar.
  - Todo con traducciones `ES`/`FR` completas en `i18n.js`.

---

## 5. Restricciones y verificación obligatoria

- Mantener rama única `main` en `C:\Users\fcapello\work\proyectos\margoush-3d`.
- Después de editar JS/CSS/HTML en `3d/`, correr `node tools/stamp_versions.mjs` y `npm test` (todos los tests existentes + nuevos tests unitarios para la lógica de Pinky / salidas / continuidad).
- Pruebas E2E en **Chromium escritorio (`1280×720`)** y **Chromium móvil emulado (`430×932` táctil)** jugando realmente:
  - Salir de cada uno de los 5 minijuegos en modo suelto y desde campaña (`iframe`).
  - Jugar Pinky Ronda 1 → verificar que al armar `$64` pasa **automáticamente** a Ronda 2 sin tocar ningún botón, que se ve la escalera de billetes y que el final en modo suelto deja volver al menú.
  - Revisar capturas y 0 errores de consola (aclarando siempre que es Chromium emulado y no Safari físico).
- Actualizar `ESTADO.md` y `PROJECT_STATUS.md` con SHA de rollback, commit y push a `main`, y verificar GitHub Pages HTTP 200.

---

## 6. Decisiones tomadas por el asistente (para validar)

1. Usar un mensaje único `{ type: 'mg:exit' }` entre iframes y `main.js` para salir limpiamente al menú sin perder el checkpoint.
2. Ocultar el contador `★ puntos` del HUD superior en Pinky (manteniéndolo interno para el resultado final) para que la escalera de billetes y el tiempo sean lo único que el jugador mira.
3. En Pinky, usar una pausa visual de `~1.2s` con banner flotante al completar Ronda 1 y Ronda 2 antes de lanzar la siguiente ronda automáticamente.
4. Mantener la portada `'h'` como default (con selector de personaje y los 5 minijuegos en *Desafíos*), y completar la variante `'g'` con los 5 minijuegos para consistencia.
5. En `¡Otra, Margot!`, el botón `Ⅱ` abre pausa con `Volver a empezar` / `Cambiar tema` / `Salir` (sin reanudar a mitad de canción) para evitar desincronización de Web Audio en Safari iOS.
6. En `shhh.html` modo suelto, conservar su ranking local (`shhh_scores`) en canvas y garantizar `‹ Volver` y `🔊/🔇` visibles siempre en la barra superior.
