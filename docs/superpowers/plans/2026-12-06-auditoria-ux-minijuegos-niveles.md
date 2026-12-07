# Auditoría y Pulido UX de Minijuegos, Pinky y Campaña — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Garantizar salida limpia y universal en los 5 minijuegos (sueltos y en campaña), hacer `Cuadrá la caja` (Pinky) intuitivo con paso automático entre rondas, y estandarizar la claridad inicial en portada, minijuegos, persecuciones y jefes.

**Architecture:** Un contrato único de mensajería `iframe → campaña` (`{ type: 'mg:exit' }`) en `3d/js/main.js` permite salir al menú desde cualquier interludio o Pinky sin perder el checkpoint; `3d/css/minigames.css` centraliza el estilo táctil de salida y hojas de pausa; `3d/js/cuadra-caja-logic.js` expone helpers puros (`ladderFor`, `findBestMergeHint`) consumidos por `3d/cuadra-caja.html` para la escalera visual y guía en vivo.

**Tech Stack:** Vanilla ES Modules (HTML5/CSS3/Canvas/Three.js), Node test runner (`npm test`), `tools/stamp_versions.mjs`, Playwright Chromium E2E (`tests/e2e/harness.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-06-auditoria-ux-minijuegos-niveles-design.md`

## Global Constraints

- Rama única de trabajo y publicación: `main` en `C:\Users\fcapello\work\proyectos\margoush-3d` (nunca crear ramas ni restaurar `feat-3d`).
- Portada activa por defecto: variante `'h'` (con selector de personaje Douge/Marine y 5 minijuegos en *Desafíos*); variante `'g'` también lista los 5 minijuegos.
- Mantener idiomas `ES`/`FR` completos en todo texto nuevo, audio tras gesto del usuario y safe-areas de iPhone 15 Pro Max (`430×932`, botones táctiles `>= 44×44px`).
- Preservar todos los `postMessage` existentes (`om:result`, `cc:result`) y los 208+ tests automatizados.
- Después de tocar JS/CSS/HTML de `3d/`, correr `node tools/stamp_versions.mjs` y `npm test`.
- Antes de entregar el link publicado, ejecutar pruebas visuales reales en Chromium escritorio (`1280×720`) y Chromium móvil emulado (`430×932` táctil), indicando siempre que es Chromium emulado y no Safari físico.

## Review Focus

1. **Salida desde iframe en campaña (`mg:exit`) sin romper `om:result`/`cc:result` ni dejar listeners huérfanos:** tocar `Salir al menú` durante un interludio o Pinky debe cerrar el iframe, quitar el listener de `message`, reanudar el estado de menú (`game.goMenu()`) y mantener el checkpoint previo para `CONTINUAR`.
2. **Pinky Ronda 1 → Ronda 2 → Ronda 3 automático sin doble disparo ni race condition con el reloj:** al alcanzarse el billete meta (`$64` o `$32` / `$128`), `tLeft` debe congelarse durante el festejo de `~1.2s` para no disparar `lose('time')` mientras transiciona, y no debe quedar bloqueado ningún input al iniciar la nueva ronda.
3. **Pinky en modo suelto al ganar Ronda 3:** tocar el botón final nunca debe quedar colgado en `postMessage`; debe ofrecer `Otra vez` y `Volver al menú` (`./index.html`).
4. **Botón `‹ Volver` / `‹ Menú` en móvil `430×932` sin tapar el HUD ni la safe-area:** en los 5 minijuegos, la barra superior debe mantener `min-height: 44px` dentro de `env(safe-area-inset-top)` sin superponerse con la hoja de dibujo (`crayones`), el tablero (`cuadra-caja`), la torre (`torre-medialunas`) ni los carriles (`otra-margot`).
5. **Pausa en `¡Otra, Margot!` en móvil:** tocar `Ⅱ` durante la canción debe detener la música limpiamente y mostrar `Volver a empezar`, `Cambiar tema` y `Volver al menú` (suelto) o `Saltar interludio` y `Salir al menú` (campaña), sin dejar notas ni audio sonando en segundo plano.

---

### Task 1: Contrato universal `mg:exit` en `main.js` y estilos compartidos de pausa/salida

**Files:**
- Modify: `3d/js/main.js:549-591`
- Modify: `3d/css/minigames.css`
- Test: `tests/campaign-continuity.test.mjs`

**Interfaces:**
- Consumes: `game.goMenu()` en `3d/js/main.js`, `mountMinigameFrame(frame)` en `3d/js/main.js`.
- Produces:
  - Contrato `window.parent.postMessage({ type: 'mg:exit' }, '*')` escuchado en `openInterlude` y `openCuadraCaja` en `3d/js/main.js`.
  - Clases CSS compartidas en `3d/css/minigames.css`: `.mg-pause-sheet` (overlay modal oscuro centrado con `.mg-pause-box`, `.mg-pause-btn`, `.mg-pause-ghost`) y `.mg-back` (`min-height: 44px; min-width: 44px`).

- [ ] **Step 1: Write the failing test**

En `tests/campaign-continuity.test.mjs`, agregar un test que verifique que `3d/js/main.js` maneja `ev.data.type === 'mg:exit'` tanto en `openInterlude` como en `openCuadraCaja` (cerrando el iframe y llamando `game.goMenu()`), y que `3d/css/minigames.css` define `.mg-pause-sheet`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/campaign-continuity.test.mjs`
Expected: FAIL indicando que `mg:exit` no está presente en `openInterlude` / `openCuadraCaja`.

- [ ] **Step 3: Implement `mg:exit` handler in `3d/js/main.js` and shared pause/back styles in `3d/css/minigames.css`**

En `3d/js/main.js`:
- En `openInterlude(boss, done)` y `openCuadraCaja(hp)`: dentro de `onMsg`, si `ev.source === frame.contentWindow && ev.data?.type === 'mg:exit'`, remover el listener `message`, llamar `frame.remove()`, `input.reset()`, `last = 0` y `game.goMenu()`.
En `3d/css/minigames.css`:
- Agregar estilos compactos y accesibles para `.mg-pause-sheet` (`position:fixed; inset:0; z-index:40; display:none; ...`, `.mg-pause-sheet.on { display:flex; }`), `.mg-pause-box` y botones táctiles `min-height: 44px`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/campaign-continuity.test.mjs`
Expected: PASS

- [ ] **Step 5: Commit**

```powershell
git add 3d/js/main.js 3d/css/minigames.css tests/campaign-continuity.test.mjs
git commit -m "feat(3d): contrato universal mg:exit para salir desde minijuegos en campaña"
```

---

### Task 2: Rediseño de claridad y paso automático entre rondas en Pinky (`cuadra-caja`)

**Files:**
- Modify: `3d/js/cuadra-caja-logic.js`
- Modify: `3d/cuadra-caja.html`
- Test: `tests/cuadra_caja.test.mjs`

**Interfaces:**
- Consumes: `{ type: 'mg:exit' }` y `.mg-pause-sheet` de Task 1; `ROUNDS`, `slide`, `maxTile`, `canMove` de `3d/js/cuadra-caja-logic.js`.
- Produces:
  - `export function ladderFor(goal): number[]` en `3d/js/cuadra-caja-logic.js` (devuelve potencias de 2 desde `2` hasta `goal`, p. ej. `[2, 4, 8, 16, 32, 64]`).
  - `export function findBestMergeHint(board): { dir: 'left'|'right'|'up'|'down', pairs: Array<[[number,number],[number,number]]>, value: number } | null` en `3d/js/cuadra-caja-logic.js` (encuentra la dirección con mayor ganancia de fusión y las coordenadas de un par igual adyacente o combinable en esa dirección).

- [ ] **Step 1: Write the failing tests**

En `tests/cuadra_caja.test.mjs`, agregar tests para:
1. `ladderFor(32)` → `[2, 4, 8, 16, 32]`, `ladderFor(64)` → `[2, 4, 8, 16, 32, 64]`, `ladderFor(256)` → `[2, 4, 8, 16, 32, 64, 128, 256]`.
2. `findBestMergeHint(board)` devuelve `{ dir, pairs, value }` correcto cuando hay dos `$2` adyacentes horizontal o verticalmente, y `null` si no hay fusiones posibles.
3. Verificación en `3d/cuadra-caja.html`: contiene el botón de ayuda `#btn-help`, la escalera `#ladder`, el reloj formateado, la transición automática entre rondas sin modal intermedio, el botón `Volver al menú` en victoria standalone y `mg:exit` en modo campaña.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/cuadra_caja.test.mjs`
Expected: FAIL (`ladderFor` / `findBestMergeHint` no exportados).

- [ ] **Step 3: Implement `ladderFor` and `findBestMergeHint` in `3d/js/cuadra-caja-logic.js`**

- `ladderFor(goal)`: bucle `for (let v = 2; v <= goal; v *= 2) out.push(v); return out;`.
- `findBestMergeHint(board)`: evalúa `['right', 'down', 'left', 'up']` usando `slide(board, dir)`, elige la dirección con mayor `gained > 0`, y detecta en `board` el primer par de celdas positivas iguales (saltando ceros, sin cruzar `BLOCK`) que se fusiona en esa dirección.

- [ ] **Step 4: Redesign UX & automatic round advance in `3d/cuadra-caja.html`**

Aplicar los cambios del spec (Bloque 2):
- **Barra superior (`#top`):** `[‹ Volver / ‹ Menú] [RONDA 1/3] <sp> [?] [ES/FR]` (quitar `#hud-pts` visible arriba; `points` sigue contando internamente).
- **Escalera visual (`#ladder`):** reemplaza la barra `"DESAFÍO PINKY"` con fichas compactas `[$2] → [$4] → ... → [🎯 $64]` resaltando alcanzadas, mayor actual y meta. Debajo, barra de tiempo con reloj `⏱ m:ss` (`#tm-txt`).
- **Arranque claro (solo Ronda 1):** tarjeta corta `"¡Juntá billetes iguales!"`, demo animada `$2 + $2 = $4`, 1 frase clara en ES/FR, botón `"¡Jugar!"` (y enlace `‹ Volver` en modo suelto).
- **Paso automático entre rondas:** en `checkEnd()`, si `ri < rounds.length - 1`: marcar `goalHit = true; state = 'next';`, disparar sonido + Margot salta + golpe a Pinky + banner flotante grande (`¡RONDA 1 LISTA! → RONDA 2 · ARMÁ $128`), y tras `1250ms` incrementar `ri++` y llamar `startRound()` **sin abrir `#card`**. Mostrar una cinta breve no bloqueante (`#toast`) si la nueva ronda activa sellos o cheque bloqueado.
- **Guía en vivo:** en los primeros 2 movimientos de la Ronda 1 (y tras 4s de inactividad), usar `findBestMergeHint(toBoard())` para añadir clase `.hint-pair` a las 2 fichas combinables, mostrar la mano `👆` en esa dirección y un micro-texto debajo del tablero (`"Deslizá → para juntar $2 + $2 = $4"`). Si el jugador desliza en una dirección sin movimiento válido, añadir clase `.shake` breve al tablero y mostrar `"Probá hacia otro lado"`.
- **Botón `?` (ayuda rápida):** pausa el reloj (`state = 'help'`) y muestra una mini-ficha visual de 3 líneas (juntar iguales, llegar a la meta, trucos de Pinky si están activos) con botón `"Seguir"`.
- **Salidas limpias:**
  - En modo suelto (`window.parent === window`): `#back-link` dice `‹ Volver` y va a `./index.html`; al ganar Ronda 3, `#card` muestra `"Otra vez"` y `"Volver al menú"` (`./index.html`); al perder, `"Reintentar"` y `"Volver al menú"`.
  - En campaña (`window.parent !== window`): `#back-link` se convierte en botón `‹ Menú` que pausa el reloj y abre `.mg-pause-sheet` con `Seguir jugando`, `Reiniciar ronda` y `Salir al menú` (`window.parent.postMessage({ type: 'mg:exit' }, '*')`).

- [ ] **Step 5: Run tests to verify they pass**

Run: `node --test tests/cuadra_caja.test.mjs`
Expected: PASS

- [ ] **Step 6: Commit**

```powershell
git add 3d/js/cuadra-caja-logic.js 3d/cuadra-caja.html tests/cuadra_caja.test.mjs
git commit -m "feat(pinky): paso automático de rondas, escalera visual, guía en vivo y salida limpia"
```

---

### Task 3: Salidas consistentes y claridad inicial en los otros 4 minijuegos

**Files:**
- Modify: `3d/torre-medialunas.html`
- Modify: `3d/js/torre-medialunas.js`
- Modify: `3d/otra-margot.html`
- Modify: `3d/js/otra-margot.js`
- Modify: `3d/crayones.html`
- Modify: `3d/shhh.html`
- Create: `tests/minigames-exit.test.mjs`

**Interfaces:**
- Consumes: `{ type: 'mg:exit' }` y `.mg-pause-sheet` de Task 1; `om:result` existente en los 4 interludios.
- Produces: botón de salida siempre accesible y textos cortos ES/FR en los 5 minijuegos.

- [ ] **Step 1: Write the failing test**

Crear `tests/minigames-exit.test.mjs` que audite los 5 minijuegos (`otra-margot.html`, `torre-medialunas.html`, `crayones.html`, `cuadra-caja.html`, `shhh.html` + sus JS):
- Todos tienen enlace a `./index.html` o `./` con etiqueta `Volver` / `Retour` (ninguno dice `LE CONCEPT` como enlace de salida).
- Todos envían `{ type: 'mg:exit' }` cuando el jugador elige salir al menú en modo campaña.
- `crayones.html` tiene enlace de volver en pantalla de resultado en modo suelto.
- `torre-medialunas.html` tiene botón de salida/pausa visible en `.bar` durante `data-mode="play"`.
- `otra-margot.html` tiene botón de pausa `Ⅱ` (`data-pause`) en `.bar`.
- `shhh.html` tiene botón de mute `#btn-mute` y `#btn-back` visible en modo suelto.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/minigames-exit.test.mjs`
Expected: FAIL en los checks faltantes de `torre-medialunas`, `otra-margot`, `crayones` y `shhh`.

- [ ] **Step 3: Update `torre-medialunas.html` & `3d/js/torre-medialunas.js`**

- Agregar botón `‹ Volver` (suelto → `./index.html`) / `‹ Menú` (interludio → abre `.mg-pause-sheet` pausando el loop con `Seguir jugando`, `Saltar interludio` y `Salir al menú` vía `mg:exit`) visible en `.bar` durante `play`.
- Acortar el texto `.how` de portada a 1 frase clara en ES/FR (`"Tocá la pantalla cuando la medialuna pase justo sobre la torre."` / `"Touche l’écran quand le croissant passe pile au-dessus de la tour."`).

- [ ] **Step 4: Update `otra-margot.html` & `3d/js/otra-margot.js`**

- Cambiar el texto de `a.brand` de `‹ LE CONCEPT` a `<span aria-hidden="true">‹</span> <span data-es="Volver" data-fr="Retour">Volver</span>` (ocultarlo o convertirlo en botón `‹ Menú` en modo interludio).
- Agregar botón `Ⅱ` (`data-pause`) en `.settings` visible durante `data-mode="play"`: al tocarlo, llama a `interrupt()` y muestra la hoja `[data-screen="interrupted"]` con botones claros:
  - En modo suelto: `Volver a empezar`, `Cambiar tema`, `Volver al menú` (`href="./index.html"`).
  - En modo interludio: `Volver a empezar`, `Saltar interludio` (`sendResult('C', 0, true)`), `Salir al menú` (`mg:exit`).
- En `[data-screen="result"]` en modo suelto, incluir también enlace `Volver al menú`.

- [ ] **Step 5: Update `crayones.html`**

- Cambiar el texto de `#btn-back` a `‹ Volver` (FR: `‹ Retour`) en modo suelto, y en modo interludio mostrarlo como botón `‹ Menú` que pausa `tLeft` y abre `.mg-pause-sheet` (`Seguir jugando`, `Saltar interludio`, `Salir al menú` vía `mg:exit`).
- En `[data-s="result"]` modo suelto, mostrar botón secundario `Volver al menú` (`href="./index.html"`) junto a `Otra vez`.
- Acortar `how` a 1 frase directa en ES/FR.

- [ ] **Step 6: Update `shhh.html`**

- En `#top`, agregar botón `#btn-mute` (`🔊`/`🔇`) y asegurar que en modo suelto `#btn-back` (`‹ Volver`) permanezca siempre visible (incluso en `mode === 'over'`, conservando `shhh_scores`), y en modo interludio (`?interludio=facu`) muestre `‹ Menú` para pausar y abrir `.mg-pause-sheet` (`Seguir jugando`, `Saltar interludio`, `Salir al menú` vía `mg:exit`).
- En la portada de canvas (modo suelto), dibujar 1 línea clara de instrucción (`"Arrastrá el dedo izquierda/derecha para mantenerla dormida"` / `"Glisse le doigt gauche/droite pour qu’elle dorme"`) encima de `TOCÁ PARA JUGAR`.

- [ ] **Step 7: Run tests to verify they pass**

Run: `node --test tests/minigames-exit.test.mjs tests/torre-medialunas.test.mjs tests/otra-margot.test.mjs tests/crayones.test.mjs`
Expected: PASS

- [ ] **Step 8: Commit**

```powershell
git add 3d/torre-medialunas.html 3d/js/torre-medialunas.js 3d/otra-margot.html 3d/js/otra-margot.js 3d/crayones.html 3d/shhh.html tests/minigames-exit.test.mjs
git commit -m "feat(minigames): salidas consistentes en suelto/campaña y claridad inicial en los 4 minijuegos"
```

---

### Task 4: Portada (`cover.js`) y claridad de avisos en persecuciones, bonus BYD y 5 jefes

**Files:**
- Modify: `3d/js/cover.js`
- Modify: `3d/js/chase.js`
- Modify: `3d/js/bonus.js`
- Modify: `3d/js/arena.js`
- Modify: `3d/js/arena_cepi.js`
- Modify: `3d/js/arena_lale.js`
- Modify: `3d/js/arena_facu.js`
- Modify: `3d/js/i18n.js`
- Test: `tests/campaign-continuity.test.mjs`, `tests/i18n.test.mjs`

**Interfaces:**
- Consumes: `fillText`, `tr` en `3d/js/i18n.js`; `banner` en `3d/js/main.js`.
- Produces: los 5 minijuegos en portada `'g'` (manteniendo `'h'` como default), avisos iniciales de 1 línea en persecuciones/bonus y tarjetas de fase 1 con tiempo legible (`2.2s–2.5s`) en los 4 jefes 3D.

- [ ] **Step 1: Write the failing test**

En `tests/campaign-continuity.test.mjs`, agregar un test que verifique que en `3d/js/cover.js` la variante `'g'` enlaza los 5 minijuegos (`otra-margot.html`, `torre-medialunas.html`, `crayones.html`, `cuadra-caja.html`, `shhh.html`) y mantiene `COVER_VARIANT` por defecto en `'h'`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/campaign-continuity.test.mjs`
Expected: FAIL porque `'g'` solo tiene 3 minijuegos.

- [ ] **Step 3: Update `cover.js`, `chase.js`, `bonus.js`, arenas y `i18n.js`**

- `3d/js/cover.js`: agregar `Crayones en París` (`🖍️`) y `Shhh… Margot duerme` (`😴`) a `.pg-tiles` en variante `'g'`.
- `3d/js/chase.js`: asegurar que los 4 tramos (`caminito`, `byd`, `paris`, `campo`) muestren tip táctil claro de 1 línea al inicio (`tip: true` o banner claro de acción en Lale y Pinky también).
- `3d/js/bonus.js`: confirmar/afinar el banner inicial a 1 línea directa (`"¡Tocá rápido para romper el auto antes de que cargue!"`).
- `3d/js/arena.js`, `arena_cepi.js`, `arena_lale.js`, `arena_facu.js`: ajustar la duración por defecto de `phaseCard(1)` a `2.2s` (`arena.js`) y `2.5s` (`arena_cepi`, `arena_lale`, `arena_facu`) para lectura cómoda sin alterar mecánicas.
- `3d/js/i18n.js`: agregar todas las traducciones `FR` correspondientes a textos nuevos o ajustados.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/campaign-continuity.test.mjs tests/i18n.test.mjs tests/chase.test.mjs tests/bonus.test.mjs tests/arena.test.mjs tests/arena_cepi.test.mjs tests/arena_lale.test.mjs tests/arena_facu.test.mjs`
Expected: PASS

- [ ] **Step 5: Commit**

```powershell
git add 3d/js/cover.js 3d/js/chase.js 3d/js/bonus.js 3d/js/arena.js 3d/js/arena_cepi.js 3d/js/arena_lale.js 3d/js/arena_facu.js 3d/js/i18n.js tests/campaign-continuity.test.mjs
git commit -m "feat(3d): 5 minijuegos en portada g y avisos claros en persecuciones y jefes"
```

---

### Task 5: Sellado de versiones, QA completo (unit + E2E Chromium escritorio/móvil), documentación y despliegue

**Files:**
- Modify: `3d/index.html` y HTMLs sellados por `tools/stamp_versions.mjs`
- Modify: `ESTADO.md`
- Modify: `PROJECT_STATUS.md`

- [ ] **Step 1: Stamp versions & run full automated suite**

Run:
```powershell
node tools/stamp_versions.mjs
npm test
```
Expected: 0 fallos (todos los 208+ tests existentes + nuevos en verde).

- [ ] **Step 2: E2E visual verification in Chromium desktop (`1280×720`) and emulated mobile (`430×932` touch)**

Correr scripts E2E en `scratch/` (en 2 llamadas separadas: escritorio y móvil) verificando:
1. `cuadra-caja.html`: escalera visual visible, guía en vivo en Ronda 1, al formar `$64` pasa **automáticamente** a Ronda 2 sin modal/botón, botón `?` funciona, y botón `‹ Volver` regresa a portada; en campaña (`?probar=pinky`), `‹ Menú` → `Salir al menú` cierra el iframe y vuelve a portada.
2. Los otros 4 minijuegos (`torre-medialunas.html`, `otra-margot.html`, `crayones.html`, `shhh.html`): botón `‹ Volver` visible durante partida en suelto y pausa/salida `mg:exit` funcionando en modo campaña (`?probar=interludio-cepi`, etc.).
3. Inspeccionar capturas con `read_file` y confirmar 0 errores de consola.

- [ ] **Step 3: Update `ESTADO.md` & `PROJECT_STATUS.md`, commit, push to `main` and verify live GitHub Pages**

- Actualizar bloque «Continuidad» de `ESTADO.md` y agregar entrada de tanda en `PROJECT_STATUS.md` con base de rollback `8a7d48b`.
- `git push origin main` y comprobar HTTP 200 en `https://facundocapello-blip.github.io/margoush-3d/3d/` y `cuadra-caja.html`.
- Entregar URLs a Facu aclarando explícitamente que las pruebas fueron en Chromium emulado y no Safari físico.
