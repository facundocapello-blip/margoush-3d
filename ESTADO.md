# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-07 por Antigravity. **¡5 de 5 tiras Gemini integradas y activas!** Sumada la última tira faltante: **`shhh_margot_sheet.webp`** (6 cuadros de Margot durmiendo tranquila con chupete y sin cochecito en `3d/shhh.html`).
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Pinky (`Cuadrá la caja`): https://facundocapello-blip.github.io/margoush-3d/3d/cuadra-caja.html · Torre: https://facundocapello-blip.github.io/margoush-3d/3d/torre-medialunas.html · ¡Otra, Margot!: https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html · Crayones: https://facundocapello-blip.github.io/margoush-3d/3d/crayones.html · Shhh…: https://facundocapello-blip.github.io/margoush-3d/3d/shhh.html.
- Base de rollback previa a esta tanda: `206d2a2` (previa: `0f092f2`).
- Completado en esta tanda:
  1. **`shhh_margot_sheet.webp` (`1548×400`, `6×1`, 84 KB):** 6 cuadros WebP sin croma ni halo de Margot durmiendo plácidamente con chupete rosa y sin cochecito, activados en `3d/shhh.html` (con relación de aspecto exacta y `Zzz` flotando) y registrados en `3d/assets/manifest.json`.
  2. **Cobertura completa de las 5 tiras Gemini:** `facu_walk_sheet.webp`, `arena_margot_ball_a0..5.webp`, `arena_margot_bottle_a0..5.webp`, `arena_margot_crayons_a0..5.webp` y `shhh_margot_sheet.webp`.
  3. **Peso total `3d/assets/`:** `10.71 MB` (< `12.0 MB`).
  4. **QA:** `node tools/stamp_versions.mjs`, `npm test` **218/219** (0 fallos, 1 skipped), capturas y verificación de carga en Chromium escritorio (`1280×720`) y móvil emulado (`430×932` táctil) con 0 errores JS. Emulado Chromium, no Safari físico.
- Próxima tarea: Facu valida el juego completo en Safari físico (iPhone 15 Pro Max); Supabase ranking compartido queda para el cierre final.
- Decisiones vigentes: Chaky 2D Pixar + 4 carriles por defecto, Margot sin cochecito en arenas/minijuegos, 4 interludios completos con salida `mg:exit`, Pinky con paso automático entre rondas y escalera visual, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase pendiente para lo último. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
