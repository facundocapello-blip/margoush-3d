# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-07 por Antigravity. Integradas las 2 primeras tiras generadas en Gemini: **`facu_walk_sheet.webp`** (6 cuadros de caminata de Facu) y **`arena_margot_ball_a0..5.webp`** (6 cuadros de Margot mordiendo y desinflando la pelota de pádel en el remate contra Cepi).
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Pinky (`Cuadrá la caja`): https://facundocapello-blip.github.io/margoush-3d/3d/cuadra-caja.html · Torre: https://facundocapello-blip.github.io/margoush-3d/3d/torre-medialunas.html · ¡Otra, Margot!: https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html · Crayones: https://facundocapello-blip.github.io/margoush-3d/3d/crayones.html · Shhh…: https://facundocapello-blip.github.io/margoush-3d/3d/shhh.html.
- Base de rollback previa a esta tanda: `92b5bec` (previa: `167d3cc`).
- Completado en esta tanda:
  1. **`facu_walk_sheet.webp` (`1350×512`, `6×1`, 90 KB):** extraído del video Gemini de Facu con limpieza croma total y despill sin halo, registrado en `3d/assets/manifest.json` y conectado automáticamente en `cast.js` (cinemática `post_pinky` y rescate) y en `arena_facu.js` (caminata lateral en HENRIS).
  2. **`arena_margot_ball_a0..5.webp` (`252×400` c/u, ~109 KB total):** extraídos 6 cuadros clave del video Gemini (sostiene pelota → levanta → muerde → `pfff!` con aire → pelota aplastada → risa) preservando 100% la pelota verde-amarilla con flood-fill + despill selectivo, registrados en `manifest.json` y sincronizados con el progreso del remate en `margot_finish.js`.
  3. **Peso total `3d/assets/`:** `10.39 MB` (< `12.0 MB`).
  4. **QA:** `node tools/stamp_versions.mjs`, `npm test` **218/219** (0 fallos, 1 skipped), verificación de carga y 0 errores JS en Chromium escritorio (`1280×720`) y móvil emulado (`430×932` táctil). Emulado Chromium, no Safari físico.
- Próxima tarea: integrar los 3 videos restantes de Gemini (`03_margot_bottle`, `04_margot_crayons`, `05_margot_sleep`) cuando Facu los pase; validar en Safari físico (iPhone 15 Pro Max); Supabase ranking queda para el final.
- Decisiones vigentes: Chaky 2D Pixar + 4 carriles por defecto, Margot sin cochecito en arenas/minijuegos, 4 interludios completos con salida `mg:exit`, Pinky con paso automático entre rondas y escalera visual, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase pendiente para lo último. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
