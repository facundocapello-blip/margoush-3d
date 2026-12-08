# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-08 por Antigravity. **¡Plan Maestro de Gráficos y Animaciones (Fases 0, 1, 2 y 3) 100% completado y publicado en `main`!**
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Pinky (`Cuadrá la caja`): https://facundocapello-blip.github.io/margoush-3d/3d/cuadra-caja.html · Torre: https://facundocapello-blip.github.io/margoush-3d/3d/torre-medialunas.html · ¡Otra, Margot!: https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html · Crayones: https://facundocapello-blip.github.io/margoush-3d/3d/crayones.html · Shhh…: https://facundocapello-blip.github.io/margoush-3d/3d/shhh.html.
- Base de rollback previa a esta tanda: `2cccb8d` (previa: `0821190`).
- Completado en esta tanda:
  1. **Facu HD (`arena_facu_*.webp`, 9 poses a `768 px`, ~382 KB total):** generadas en Google Flow con `Nano Banana 2.1` (0 puntos!), recortadas sin halo (gota verde de la paleta preservada), igualando el estándar HD de todos los jefes.
  2. **Festejos animados de victoria (`arena_douge_victory_sheet.webp` + `arena_marine_victory_sheet.webp`, `1440×420`, `4×1`, ~64 KB c/u):** generados en Flow a 0 puntos, sin halo ni huecos verdes, y conectados en `3d/js/ui.js` + `3d/css/game.css` (`.victory-sprite`).
  3. **Blindaje anti-regresión (`tests/assets.test.mjs`):** verifica tope total `< 25 MB`, carga inicial `< 5,5 MB`, 5/5 jefes `>= 512 px`, 5/5 remates de Margot con 6 cuadros `_a0..5` y cobertura total de `isSnapPose` (cero ghosting).
  4. **Saldo restante en Google Flow:** **43 puntos** intactos.
  5. **QA:** `node --check`, `node tools/stamp_versions.mjs`, `npm test` **220/221** (0 fallos, 1 skipped), hojas de contacto verificadas sobre fondo oscuro y `overlap_audit.e2e.mjs` en Chromium escritorio (`1280×720`) y móvil emulado (`430×932` táctil) con 0 errores JS. Emulado Chromium, no Safari físico.
- Próxima tarea: Facu valida el juego completo en Safari físico (iPhone 15 Pro Max); Supabase ranking compartido queda para el cierre final.
- Decisiones vigentes: tope 25 MB (carga inicial `< 5,5 MB`), 5/5 jefes en HD, 5/5 remates de Margot animados, Chaky 2D Pixar + 4 carriles por defecto, Margot sin cochecito en arenas/minijuegos, 4 interludios completos con salida `mg:exit`, Pinky con paso automático entre rondas y escalera visual, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase pendiente para lo último. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
