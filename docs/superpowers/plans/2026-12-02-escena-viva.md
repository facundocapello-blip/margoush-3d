# Escena viva · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Motor reutilizable de escena animada por capas y ¡Otra, Margot! usándolo, con pantalla vertical tipo maqueta.

**Architecture:** Módulos ES sin dependencias en `3d/js/escena/` (funciones puras testeables + DOM/canvas). La lógica de ritmo de `3d/js/otra-margot.js` no cambia: solo emite eventos (`om:cue`, `om:tap`, `om:mode`) sobre `#stage`; `3d/js/otra-margot-escena.js` los escucha y anima. El arte se describe en un manifiesto para cambiar recortes por el arte nuevo de Gemini sin tocar código.

**Tech Stack:** HTML/CSS/JS vanilla (módulos ES), canvas 2D, `node --test`, Playwright + Chrome (`/usr/bin/google-chrome`) para capturas.

**Spec:** `docs/superpowers/specs/2026-12-02-escena-viva-design.md`. Referencia funcional ya probada: `3d/js/otra-margot-escena.js` actual (prueba) — portar su comportamiento, no reinventarlo.

## Global Constraints
- Sin librerías nuevas ni CDN. Todo local en `3d/`.
- Coordenadas de arte en la imagen base 1200×800.
- Animar solo `transform`/`opacity`; un único `requestAnimationFrame` para toda la escena.
- `prefers-reduced-motion`: sin cámara, idle ni partículas ambiente; sí aros de contacto y cambios de pose.
- Textos ES/FR con `data-es`/`data-fr` como hoy. Teclas A/← taza y L/→ plato siguen.
- No cambiar `createRound`, `PHRASES`, ventanas ±75/±150 ms ni puntajes. Los tests de `tests/otra-margot.test.mjs` siguen pasando sin cambios.
- Tras tocar JS/CSS: `node tools/stamp_versions.mjs` y `npm test` en verde.
- Commits en español, en `main`, con las líneas de atribución de la sesión.

## Review Focus
- Toques muy rápidos (10 por segundo): la escena no acumula movimientos sin fin → `Actor` limita a 6 movimientos activos (test en Task 1).
- Pestaña oculta y vuelta: el bucle no queda con `dt` gigante → `dt` se recorta a 0,05 s (test en Task 1).
- Arte faltante o que no carga: la escena muestra la imagen base y el juego sigue jugable → Task 2 cae a `escena.webp`.
- Pantallas 430×932, 390×844 y 1280×720: taza y plato tocables, de al menos 88 px de alto, y la secuencia no los tapa → capturas en Task 3.
- Movimiento reducido: no se mueve la cámara → test en Task 1 (`cameraTransform` con `reduced=true` devuelve identidad).

---

### Task 1: Núcleo del motor (funciones puras + actor)

**Files:**
- Create: `3d/js/escena/moves.js`, `3d/js/escena/camera.js`
- Test: `tests/escena.test.mjs`

**Interfaces:**
- Produces:
  - `strike(u: number, windup = 0.3): number` — anticipación negativa, contacto en `windup+0.1`, rebote amortiguado a 0.
  - `rebound(u: number): number` — 1 en u=0, 0 en u=1.
  - `class Actor { constructor(name: string, phase = 0); add(dur: number, fn: (u)=>Partial<T>): void; sample(t: number, base: Partial<T>): T }` con `T = {x,y,rot,sx,sy}`; suma x/y/rot y multiplica sx/sy; descarta movimientos vencidos; máximo 6 activos (descarta el más viejo).
  - `toCss(T, box: [x0,y0,x1,y1]): string` — `translate(%) rotate(deg) scale()` en % de la caja como en la prueba.
  - `cameraTransform({t, pulse, punch, shake, playing, reduced}): string` y `clampDt(dt): number` (máx 0.05).

- [ ] **Step 1:** Tests: `strike(0)===0`; `strike(0.2)<0`; `Math.abs(strike(0.4)-1)<1e-9`; `Math.abs(strike(1))<1e-6`; `rebound(0)===1`; `Math.abs(rebound(1))<1e-9`; `Actor` con 10 `add` → solo 6 activos; `sample` compone dos movimientos (x 5 + x 3 = 8, sx 1.1·1.1); `toCss({x:12,y:0,rot:0,sx:1,sy:1},[0,0,120,80])` contiene `translate(10.000%`; `clampDt(3)===0.05`; `cameraTransform({...,reduced:true})==='none'`.
- [ ] **Step 2:** `node --test tests/escena.test.mjs` → FAIL (módulos inexistentes).
- [ ] **Step 3:** Implementar portando la matemática de la prueba.
- [ ] **Step 4:** `npm test` → todo PASS.
- [ ] **Step 5:** Commit `feat(escena): núcleo de movimientos y cámara`.

### Task 2: Rig, efectos y manifiesto de ¡Otra, Margot!

**Files:**
- Create: `3d/js/escena/rig.js`, `3d/js/escena/fx.js`, `3d/js/escena/otra-margot-arte.js`
- Rewrite: `3d/js/otra-margot-escena.js` (de prueba a definitivo, usando el motor)
- Modify: `3d/js/otra-margot.js` (solo emitir eventos), `3d/otra-margot.html` (quitar `<img class="scene-base">`/`scene-pose`, cargar escena), `3d/css/otra-margot.css` (estilos de `.rig/.cam/.layer` de la página de prueba), `tools/stamp_versions.mjs` + `tests/versions.test.mjs`
- Test: `tests/escena.test.mjs`

**Interfaces:**
- Consumes: Task 1.
- Produces:
  - Manifiesto `export const ARTE = { base:[1200,800], fondo, layers:{ name:{src, box:[x0,y0,x1,y1], pivot:[px,py], z, parent?:string, faces?:{feliz,uy}} }, dishes:{cup:[x,y], plate:[x,y]}, lamps:[[x,y,r]...] }`. Hoy apunta a `assets/otra-margot/prueba/*.webp` con los valores de la prueba; `parent` y `faces` quedan opcionales (para brazos y caras de Gemini).
  - `createRig(frame: HTMLElement, arte): { actors: Record<string, Actor & {el}>, fx: FxLayer, cam: HTMLElement, setFace(name, face|null) }` — capas hijas (`parent`) se anidan dentro del elemento del padre y heredan su transform; si una imagen falla al cargar, oculta el rig y muestra `escena.webp`.
  - `FxLayer`: `ring(x,y,color,size)`, `sparks(x,y,n,colors,power)`, `confetti(n)`, `pop(text,x,y,color)`, `lamps(pulse)`, `draw(t)`.
  - Eventos en `#stage` desde `otra-margot.js`: `om:cue` `{actor:'marine'|'margot'|'duque', pad:'cup'|'plate'|'tray'}` (donde hoy llama a `cue`), `om:tap` `{pad, points:0|60|100, wrong:boolean}` (en `tap` después de puntuar; en práctica `points:null`), `om:mode` `{mode}` (en `setMode`). Se sacan las clases `.perform` de la lógica de fotos solo si dejan de usarse.
- [ ] **Step 1:** Tests: manifiesto — toda capa tiene `box` dentro de 1200×800 y `pivot` en [0,1]; todo `parent` existe; `stampedOtraMargot` versiona `js/otra-margot-escena.js` y los `js/escena/*.js` (importmap en `otra-margot.html` con `?v=` de 10 hex, igual criterio que `index.html`).
- [ ] **Step 2:** Correr → FAIL.
- [ ] **Step 3:** Implementar. Reacciones (portadas de la prueba): Marine golpe = `rebound` en `marine` + aro suave; Margot toque = golpe hacia la pieza + salto/aplastado de la pieza + aro + chispas + temblor; 100 → «+100» dorado y chispas; 60 → «+60»; error → «×» y sacudida «uy» (`setFace('margot','uy')` 0,5 s si hay cara); `tray` → Duque levanta (`strike`) + destello + festejo (`setFace('margot','feliz')`); `result` → papel picado ×90 y festejo doble; `menu` → vidriera (Margot toca sola cada 2,4–3,4 s). Idle, mirada a `data-next` y anticipación de Marine con `--note-progress` como en la prueba.
- [ ] **Step 4:** `node tools/stamp_versions.mjs && npm test` → PASS. Capturas Playwright 430×932 y 1280×720 (menú, frase 1, toque) sin errores de consola.
- [ ] **Step 5:** Commit `feat(otra-margot): escena viva con el motor`.

### Task 3: Pantalla vertical tipo maqueta

**Files:**
- Modify: `3d/otra-margot.html`, `3d/css/otra-margot.css`, `3d/js/otra-margot-escena.js`

**Interfaces:**
- Consumes: Task 2 (`ARTE.dishes`, eventos).
- Produces: en `max-aspect-ratio: 1/1`, la escena ocupa todo el alto debajo de la barra; los botones `#cup`/`#plate` se posicionan sobre la taza y el plato de la escena (centro en `ARTE.dishes` convertido a px del rig con un `ResizeObserver`), transparentes, mínimo 88×88 px, con el aro de próxima nota sobre la pieza; `#sequence` + `#turn` en una píldora oscura semitransparente sobre la mesa, encima de los botones (como la maqueta); pantallas de menú/resultado como hoja inferior sobre la escena. Horizontal/escritorio queda como hoy.
- [ ] **Step 1:** Implementar.
- [ ] **Step 2:** Capturas 430×932, 390×844 (táctil) y 1280×720: jugar frase 1 tocando los botones en su posición real; comprobar que no hay franja vacía y que la píldora no tapa los botones. `npm test` PASS.
- [ ] **Step 3:** Commit `feat(otra-margot): pantalla vertical como la maqueta`.

### Task 4: Cierre y publicación
**Files:** borrar `3d/otra-margot-prueba.html`; actualizar `PROJECT_STATUS.md` (QA + rollback al commit previo a Task 1) y bloque Continuidad de `ESTADO.md`.
- [ ] **Step 1:** `node tools/stamp_versions.mjs && npm test` → PASS.
- [ ] **Step 2:** Commit `docs: cierre escena viva` y `git -c push.negotiate=true push origin main`; esperar ~75 s y verificar HTTP 200 de `https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html`.
