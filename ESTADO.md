# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-08 por Antigravity. **¡5 de 5 remates de Margot animados con tiras reales de 6 cuadros!** Integrados `arena_margot_papilla_a0..5.webp` (remate Pinky, ~58 KB) y `arena_margot_pacifier_a0..5.webp` (remate Big Chaky, ~96 KB) generados en Google Flow (`Omni 1.2 Flash · 360p · 4 s`; saldo restante en Flow: **43 puntos**).
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Pinky (`Cuadrá la caja`): https://facundocapello-blip.github.io/margoush-3d/3d/cuadra-caja.html · Torre: https://facundocapello-blip.github.io/margoush-3d/3d/torre-medialunas.html · ¡Otra, Margot!: https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html · Crayones: https://facundocapello-blip.github.io/margoush-3d/3d/crayones.html · Shhh…: https://facundocapello-blip.github.io/margoush-3d/3d/shhh.html.
- Base de rollback previa a esta tanda: `0b31c7a` (previa: `e2c5b95`).
- Completado en esta tanda:
  1. **`arena_margot_papilla_a0..5.webp` (`345×400` × 6, 58 KB):** Margot sin cochecito levantando y revoleando el plato de papilla de zapallo y festejando con ambos brazos arriba, sin halo verde.
  2. **`arena_margot_pacifier_a0..5.webp` (`345×400` × 6, 96 KB):** Margot sin cochecito levantando, revoleando el chupete rosa hacia arriba y riendo/festejando, sin halo verde.
  3. **5/5 remates de Margot con tiras reales de 6 cuadros:** `chupete`, `pelota`, `mamadera`, `papilla` y `crayons` todos registrados en `3d/assets/manifest.json` y cubiertos por `isSnapPose` (cero ghosting).
  4. **QA:** `node tools/stamp_versions.mjs`, `npm test` **219/220** (0 fallos, 1 skipped), hojas de contacto verificadas sobre fondo oscuro y verificación en Chromium escritorio (`1280×720`) y móvil emulado (`430×932` táctil) con 0 errores JS. Emulado Chromium, no Safari físico.
- Próxima tarea: generar/integrar el `GPT_PACK` restante (Facu HD 9 poses a 768 px, `shhh_fondo.webp` y festejos de victoria Douge/Marine) aprovechando los **43 puntos** restantes en Flow o GPT; validar en Safari físico (iPhone 15 Pro Max); Supabase ranking compartido queda para el cierre final.
- Decisiones vigentes: tope 25 MB (carga inicial `< 5.5 MB`), Chaky 2D Pixar + 4 carriles por defecto, Margot sin cochecito en arenas/minijuegos, 4 interludios completos con salida `mg:exit`, Pinky con paso automático entre rondas y escalera visual, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase pendiente para lo último. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
