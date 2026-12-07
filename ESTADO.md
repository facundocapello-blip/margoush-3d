# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-07 por Antigravity. Integradas las tiras Gemini **3 y 4**: **`arena_margot_bottle_a0..5.webp`** (remate mamadera en Lale) y **`arena_margot_crayons_a0..5.webp`** (Margot dibujando con crayones en el minijuego `crayones.html` y en el remate contra Facu). Ya quedaron activas **4 de las 5 tiras Gemini** (`facu_walk_sheet`, `arena_margot_ball`, `arena_margot_bottle`, `arena_margot_crayons`).
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Pinky (`Cuadrá la caja`): https://facundocapello-blip.github.io/margoush-3d/3d/cuadra-caja.html · Torre: https://facundocapello-blip.github.io/margoush-3d/3d/torre-medialunas.html · ¡Otra, Margot!: https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html · Crayones: https://facundocapello-blip.github.io/margoush-3d/3d/crayones.html · Shhh…: https://facundocapello-blip.github.io/margoush-3d/3d/shhh.html.
- Base de rollback previa a esta tanda: `0f092f2` (previa: `92b5bec`).
- Completado en esta tanda:
  1. **`arena_margot_bottle_a0..5.webp` (`345×400` c/u, ~118 KB total):** 6 cuadros WebP sin croma ni halo de Margot agitando y revoleando la mamadera, registrados en `manifest.json` y activos automáticamente en el remate contra Lale (`margot_finish.js`).
  2. **`arena_margot_crayons_a0..5.webp` (`345×400` c/u, ~134 KB total):** 6 cuadros WebP sin croma de Margot dibujando trazos rojos brillantes con crayones, activos tanto en el remate contra Facu (`margot_finish.js`) como en vivo mientras se dibuja en `3d/crayones.html`.
  3. **Peso total `3d/assets/`:** `10.63 MB` (< `12.0 MB`).
  4. **QA:** `node tools/stamp_versions.mjs`, `npm test` **218/219** (0 fallos, 1 skipped), verificación de carga y animación en Chromium escritorio (`1280×720`) y móvil emulado (`430×932` táctil) con 0 errores JS. Emulado Chromium, no Safari físico.
- Próxima tarea: falta únicamente el video **5 (`05_margot_sleep`)** para `shhh.html` (en el envío anterior se adjuntaron repetidos `facu_walk` y `margot_crayons`); validar en Safari físico (iPhone 15 Pro Max); Supabase ranking queda para el final.
- Decisiones vigentes: Chaky 2D Pixar + 4 carriles por defecto, Margot sin cochecito en arenas/minijuegos, 4 interludios completos con salida `mg:exit`, Pinky con paso automático entre rondas y escalera visual, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase pendiente para lo último. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
