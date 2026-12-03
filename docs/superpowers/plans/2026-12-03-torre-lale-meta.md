# Torre de medialunas · Margot suelta y Lale barra de vida — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que se entienda para qué sirve la torre y cuándo se gana: Margot suelta cada medialuna desde arriba y Lale, pegado a la torre, tiene una barra de vida que se vacía al apilar bien.

**Architecture:** La lógica pura (`torre-medialunas.js`, parte exportada) suma `laleHp`, daño por piso y el cierre «ko». El render en canvas pierde la soga y dibuja la medialuna en las manos de Margot, que se mueve arriba con el mismo balanceo. Lale y su barra son elementos HTML/CSS junto a la torre.

**Tech Stack:** JS módulo sin dependencias, canvas 2D, `node --test` y Playwright (arnés `tests/e2e/harness.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-03-torre-lale-meta-design.md`

## Global Constraints

- Español rioplatense y francés (`ES`/`FR`) en todo texto nuevo; sin carteles de instrucciones: la barra y el dibujo lo explican solos.
- No cambiar balanceo, recorte, derrumbes ni los 45 s (`DURATION`); los premios del interludio quedan: S 24 · A 26 · B 28 · C/D/Saltar 30 (`3d/js/interlude.js`, no se toca).
- Sin imágenes nuevas: Margot usa `assets/arena_margot_cheer.webp` y Lale sus poses `arena_lale_*.webp`.
- Respetar `prefers-reduced-motion` y el modo vertical 430×932 y horizontal 932×430.
- Al terminar: `node tools/stamp_versions.mjs`, `npm test`, pruebas en 1280×720 y 430×932 táctil, nota con rollback en `PROJECT_STATUS.md`, commit y push a `main`. Decir que es Chromium emulado, no Safari físico.

## Review Focus

1. Un derrumbe no le devuelve vida a Lale (test en Tarea 1).
2. KO en el mismo toque en que se agota el tiempo o hay un derrumbe: no se cierra dos veces ni queda `busy` (Tarea 1 y 3).
3. En el interludio, un KO manda `om:result` con nota `S` y `skipped:false` (Tarea 3).
4. En horizontal 932×430, Lale, Margot y la barra no tapan la torre ni el HUD (Tarea 2).
5. Cambiar de idioma a mitad de partida mantiene la barra y sus textos en FR (Tarea 3).

---

### Task 1: Vida de Lale en la lógica

**Files:**
- Modify: `3d/js/torre-medialunas.js` (parte exportada, arriba de `// === textos`)
- Test: `tests/torre-medialunas.test.mjs`

**Interfaces:**
- Produces: `export const LALE_HP = 90`, `DMG_FLOOR = 3`, `DMG_PERFECT = 3`; `export function laleDamage(ev): number`; `export const laleFraction = s => number` (0 a 1); `createGame()` suma `laleHp: LALE_HP`; los eventos `perfect` y `cut` de `resolveDrop` traen `damage` y `laleHp`; `finalGrade(s)` devuelve `'S'` si `s.reason === 'ko'`.

- [ ] **Step 1: Write the failing tests** en `tests/torre-medialunas.test.mjs`, con estos nombres y aserciones:
  - `daño a Lale`: PERFECTA → `laleDamage` = 6 y `s.laleHp` = 84; corte con `accuracy` 0,5 → `damage` 2 (redondeado); `collapse` → `damage` 0.
  - `derrumbe no devuelve vida` (Review Focus 1): tras bajarle vida con perfectas y provocar un derrumbe, `s.laleHp` queda igual.
  - `KO`: repetir perfectas hasta `laleHp` 0 → `s.over` true, `s.reason` 'ko', `T.finalGrade(s)` 'S', `T.laleFraction(s)` 0.
  - `KO y derrumbe en el mismo estado` (Review Focus 2): con `collapses` en `MAX_COLLAPSES - 1` y un derrumbe, `reason` queda 'collapses' y `laleHp` no baja; con `laleHp` en 1 y una perfecta, `reason` 'ko' y un segundo `resolveDrop` devuelve `null`.
- [ ] **Step 2: Run** `node --test tests/torre-medialunas.test.mjs` → FAIL (`laleDamage` no definida).
- [ ] **Step 3: Implement** lo de Interfaces en `3d/js/torre-medialunas.js`. En `resolveDrop`, restar el daño después de sumar el piso, con `Math.max(0, …)`. Si `laleHp` llega a 0 y la partida no terminó, poner `over = true` y `reason = 'ko'`. El derrumbe no toca `laleHp`.
- [ ] **Step 4: Run** `npm test` → todo PASS.
- [ ] **Step 5: Commit** `feat(torre): vida de Lale y KO en la lógica`.

### Task 2: Escena — Margot arriba suelta, Lale pegado a la torre

**Files:**
- Modify: `3d/js/torre-medialunas.js` (función `install`: `hangPos`, `render`, `release`, `frame`)
- Modify: `3d/torre-medialunas.html` (CSS de `.margot-scene` y `.lale`, y su ubicación en el DOM)
- Test: `tests/e2e/torre_medialunas.e2e.mjs`

**Interfaces:**
- Consumes: `swingX(game)`, `hangingWidth(game)` de la lógica (sin cambios).
- Produces: `carryPos(): { x: number, y: number }` interno de `install`, posición en px de las manos de Margot; `hangPos()` pasa a devolver `{ th: 0, sx, sy }` con `sx = carryPos().x` (la medialuna cae derecho, sin rotación de péndulo).

- [ ] **Step 1: Write the failing e2e check** en `torre_medialunas.e2e.mjs`: durante el juego, el centro horizontal de `#margot-big` coincide (±3 px) con `W/2 + __torre.swingX() * S`; no hay soga (se prueba que `window.__torre.rope` no existe); `#lale` queda a menos de 25 % del ancho de pantalla del borde derecho de la torre y su `bottom` apoya en la mesa; en 932×430 los `getBoundingClientRect` de `#lale`, `#margot-big` y `.hud` no se solapan con la torre (Review Focus 4).
- [ ] **Step 2: Run** `node tests/e2e/torre_medialunas.e2e.mjs` → FAIL.
- [ ] **Step 3: Implement.** Sacar el dibujo de la soga y del pivote en `render`. Margot (`.margot-scene`) pasa arriba y su `left` se actualiza cada cuadro desde `carryPos()`; la medialuna colgante se dibuja entre sus manos. Al soltar, conserva la animación `m-bighop`. Lale (`.lale`) se ubica sobre la mesa, a la derecha de la torre, con ancho `clamp(110px, 30vw, 220px)`; la burbuja de gritos queda a su lado sin salirse de pantalla. Valores exactos a criterio de quien construya, mirando capturas en vertical y horizontal.
- [ ] **Step 4: Run** el e2e → PASS; mirar capturas `tests/e2e/out/torre_*` en 430×932 y 932×430.
- [ ] **Step 5: Commit** `feat(torre): Margot suelta desde arriba y Lale junto a la torre`.

### Task 3: Barra de vida, KO y textos

**Files:**
- Modify: `3d/js/torre-medialunas.js` (`TEXT`, `land`, `finalize`, `fillResult`, `hud`)
- Modify: `3d/torre-medialunas.html` (barra `.hp` sobre Lale)
- Test: `tests/e2e/torre_medialunas.e2e.mjs`

**Interfaces:**
- Consumes: `laleFraction(game)`, `ev.laleHp`, `game.reason === 'ko'` (Tarea 1).
- Produces: textos `TEXT.es/fr`: `hpName` («Lale»), `ko` («¡LALE KO!» / «LALE K.O. !»), `overKo` («¡Lale quedó KO!» / «Lale est K.O. !»).

- [ ] **Step 1: Write the failing e2e checks:** (a) la barra `.hp` existe, empieza llena y baja tras apilar; (b) con un bot fino se llega a KO en menos de 45 s en al menos una de las dos corridas, `mode` pasa a `result`, el título muestra `overKo` y `#grade` es `S`; (c) en interludio, el mensaje `om:result` trae `grade: 'S'` y `skipped: false` (Review Focus 3); (d) cambiar el selector a FR mitad de partida deja la barra y el nombre en francés (Review Focus 5).
- [ ] **Step 2: Run** el e2e → FAIL.
- [ ] **Step 3: Implement.** Barra: ancho = `laleFraction(game)` con transición corta, parpadeo rojo al recibir daño (sin parpadeo si `reduced`). En `land()`, si `game.reason === 'ko'`: `pop(T().ko, …)`, confeti grande, `setLale('ko')`, `margotReact('m-bighop','cheer')` y cierre por `finalize()`, evitando que `endGame()`/`finish()` lo cierren dos veces. `fillResult`: usar `overKo` como cartel superior cuando `reason === 'ko'`. Agregar las claves de texto en ES y FR.
- [ ] **Step 4: Run** `npm test` y el e2e → PASS.
- [ ] **Step 5: Commit** `feat(torre): barra de vida de Lale, KO y textos ES/FR`.

### Task 4: Verificación y publicación

**Files:**
- Modify: `PROJECT_STATUS.md`, `ESTADO.md`

- [ ] **Step 1:** `node tools/stamp_versions.mjs` y `npm test` → 0 fallas.
- [ ] **Step 2:** correr `tests/e2e/torre_medialunas.e2e.mjs`, `interludios_campana.e2e.mjs` y `probar.e2e.mjs` (Three.js local en `/home/claude/tools`) → OK, consola sin errores; revisar las capturas en 1280×720, 430×932 y 932×430.
- [ ] **Step 3:** agregar la tanda en `PROJECT_STATUS.md` con rollback (`git revert` del commit final, vuelve a `bd9297b`) y actualizar el bloque «Continuidad» de `ESTADO.md`.
- [ ] **Step 4:** commit y `git push origin main`; esperar a que GitHub Pages sirva `torre-medialunas.js` con `laleHp`; entregar los links `.../3d/torre-medialunas.html` y `.../3d/?probar=interludio-lale`.
