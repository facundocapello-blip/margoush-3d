# Plan de implementación — Auditoría visual integral MARGOUSH 3D

**Meta:** Eliminar todos los solapamientos de HUD/textos/botones en `1280×720`, `430×932` y `932×430` (`ES` y `FR`), animar todos los personajes estáticos usando arte existente (con hooks listos para las 5 tiras de Gemini), completar las traducciones `FR` faltantes, agregar test E2E de regresión anti-solapamiento, armar el pack de imágenes + prompts para Gemini, y publicar en `main`.

**Spec aprobada:** `docs/superpowers/specs/2026-12-07-auditoria-visual-integral-design.md`

---

## Tarea 1: Sistema anti-solapamiento en `3d/js/pop_layout.js` y `3d/css/game.css`
- **Archivos:** `3d/js/pop_layout.js`, `3d/js/story.js`, `3d/js/chase.js`, `3d/js/bonus.js`, `3d/css/game.css`.
- **Cambios:**
  1. En `pop_layout.js`: `topLimit()` suma el `bottom` de `#banner` y `.cine-cap` visibles; el límite inferior resta la altura visible de `#touch`, `.piu`, `.cine-bar.bottom` y `#byd-coach`.
  2. Pasar los globos `.pop` de `story.js` (rescate), `chase.js` y `bonus.js` por `placePops()`.
  3. En `game.css`:
     - Landscape compacto (`max-height: 500px`): apilar `#chase-tip` debajo de `#banner` (o desplazarlo bajo el HUD sin tocar `.hud-left`/`.hud-center`/`#banner`); separar `.cepi-tell`, `.pinky-margot-cue` y `.margot-btn` en arenas 3D para que no pisen `#boss-bar` ni `#combo`.
     - Portrait (`max-width: 560px`): separar `.hud-center` y `#boss-bar` (+12 px en BYD bonus), escalonar `#banner`, `#byd-coach` y `#chase-hint` sin compartir la misma banda vertical, y bajar `#chase-bat` bajo el HUD en Caminito.

## Tarea 2: Solapamientos, salida y UX en los 5 minijuegos
- **Archivos:** `3d/css/minigames.css`, `3d/torre-medialunas.html`, `3d/crayones.html`, `3d/shhh.html`, `3d/otra-margot.html`, `3d/css/otra-margot.css`.
- **Cambios:**
  1. `minigames.css`: forzar `[hidden] { display: none !important; }` para que `.mg-back` nunca muestre `‹ Volver` y `‹ Menú` al mismo tiempo (confirmado en `shhh.html`).
  2. `torre-medialunas.html`: quitar margen negativo en `.hud` y reservar espacio al botón de silencio.
  3. `crayones.html`: mantener `#top` / `#btn-menu` visible en `card` y `result` para no atrapar al jugador en campaña; revisar separación `#crayons` vs `#margot` en `430×932`.
  4. `otra-margot.html` + `otra-margot.css`: usar `assets/arena_margot_scared.webp` en `.pose.scared`/`.pose.cry` sin salto `122%`; evitar choque `.settings` vs `h1` y `#count` vs `#margot` en landscape `932×430`.
  5. `shhh.html`: quitar `window.prompt()` y usar un diálogo inline con el estilo del juego; corregir encuadre en landscape (menú y barras vs texto de ruido) y reemplazar Margot en cochecito por poses sin cochecito (dormida/despertando).

## Tarea 3: Animación de personajes estáticos + textos `FR` + normalización `hk`
- **Archivos:** `3d/js/cast.js`, `3d/js/cine.js`, `3d/js/story.js`, `3d/js/arena_facu.js`, `3d/js/margot_finish.js`, `3d/js/arena_cepi.js`, `3d/js/ui.js`, `3d/js/otra-margot.js`, `3d/js/torre-medialunas.js`, `3d/cuadra-caja.html`, `3d/crayones.html`, `3d/shhh.html`, `3d/js/i18n.js`, `3d/js/arena.js`, `3d/assets/manifest.json`.
- **Cambios:**
  1. Facu en `cine.js`, `story.js` y `arena_facu.js`: alternar poses reales `arena_facu_*` + rebote/balanceo por código (con hook listo para `facu_walk_sheet`).
  2. Margot en jaula (`story.js`), remates (`margot_finish.js` para `ball`/`bottle`/`crayons`), `crayones.html`, `otra-margot.js` y `shhh.html`: ciclar los 12 cuadros `arena_margot_cheer_a0..11` / `arena_margot_scared` + movimiento suave (con hooks listos para las 4 tiras Gemini de Margot).
  3. Héroes y pareja en cinemáticas (`cine.js`), Lale espectador (`arena_cepi.js`), héroe ganador (`ui.js`), y jefes en minijuegos (`cuadra-caja`, `torre-medialunas`, `otra-margot`, cartas): alternar poses existentes + respiración/anticipación.
  4. `3d/assets/manifest.json`: normalizar `arena_marine_back_power.hk` de `1.68` a `1.08`.
  5. `3d/js/i18n.js` y `3d/js/arena.js`: agregar las 6 cadenas `FR` faltantes y envolver `livesEl.title` en `tr()`.

## Tarea 4: Verificación integral (unit + E2E 3 viewports × 2 idiomas + 4 arenas 3D)
- Correr `node tools/stamp_versions.mjs` y `npm test`.
- Crear `tests/e2e/overlap_audit.e2e.mjs` cubriendo escritorio (`1280×720`), móvil vertical (`430×932` táctil) y móvil horizontal (`932×430` táctil) en `ES` y `FR`, incluyendo las 4 arenas 3D, persecuciones, rescate y 5 minijuegos.
- Inspeccionar capturas clave para confirmar 0 solapamientos, 0 personajes estáticos y 0 errores de consola.

## Tarea 5: Pack de referencia + prompts para Gemini (fuera de git)
- Generar con `ffmpeg` en `margoush_gemini_video_pack/` (y comprimir en `margoush_gemini_video_pack.zip`) 5 subcarpetas (`01_facu_walk`, `02_margot_ball`, `03_margot_bottle`, `04_margot_crayons`, `05_margot_sleep`), cada una con `referencia_16x9_croma.png` (`1280×720` con fondo `#00FF00` y margen seguro), `personaje_limpio.png` y `PROMPT.txt` optimizado para Gemini Veo.

## Tarea 6: Documentación, publicación en `main` y entrega en 1 mensaje
- Actualizar `ESTADO.md` (bloque «Continuidad») y `PROJECT_STATUS.md` (tanda nueva con rollback `167d3cc`).
- `git add` explícito (sin archivos untracked ni zips), `git commit`, `git push origin main`.
- Verificar HTTP 200 en `https://facundocapello-blip.github.io/margoush-3d/3d/` y entregar todo en un solo mensaje.
