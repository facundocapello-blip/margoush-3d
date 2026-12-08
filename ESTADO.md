# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-08 por Antigravity. **Fase 0 + Fase 1 del Plan de Gráficos y Animaciones completadas y publicadas en `main`** (tope 25 MB, cero ghosting en animaciones, personajes estáticos animados y pack GPT/Gemini listo para Fase 2).
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Pinky (`Cuadrá la caja`): https://facundocapello-blip.github.io/margoush-3d/3d/cuadra-caja.html · Torre: https://facundocapello-blip.github.io/margoush-3d/3d/torre-medialunas.html · ¡Otra, Margot!: https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html · Crayones: https://facundocapello-blip.github.io/margoush-3d/3d/crayones.html · Shhh…: https://facundocapello-blip.github.io/margoush-3d/3d/shhh.html.
- Base de rollback previa a esta tanda: `e2c5b95` (previa: `206d2a2`).
- Completado en esta tanda:
  1. **Presupuesto de assets (`tests/assets.test.mjs`, `3d/js/assets.js`):** tope total subido a `25.0 MB` + chequeo de carga inicial (`< 5.5 MB`, actual `~4.53 MB`) + `shhh_` en `DEFERRED`.
  2. **Cero ghosting en animaciones (`3d/js/poses.js`, `3d/js/sprites.js`, `tests/assets.test.mjs`):** `isSnapPose()` cubre `_a\d`, `drive\d`, `skate`, `paint`, `aim`, `charge`, `wave`, `reveal` (con test automático sobre `manifest.json`) y `SpriteActor.setPose()` evita el fantasma de 80 ms en `cheer0..11` del rescate.
  3. **Personajes animados + layout horizontal (`3d/js/margot_finish.js`, `3d/js/chase.js`, `3d/js/bonus.js`, `3d/cuadra-caja.html`, `3d/js/torre-medialunas.js`):** remates `papilla`/`chupete` de Margot animados con `cheer_a0..11` alrededor del lanzamiento, `#chase-margot` con 12 cuadros, Pinky (`idle ↔ wave`) + silencio `🔊/🔇` + layout horizontal 2 columnas en `cuadra-caja.html`, Lale (`idle ↔ throw`) en `torre-medialunas.js`, Cepi activo en intro de Bonus BYD.
  4. **Pack local Fase 2 (fuera de git):** `margoush_fase2_pack/` y `margoush_fase2_pack.zip` (`GPT_PACK`: Facu HD 9 poses 768 px, `shhh_fondo.webp`, festejo victoria 4 cuadros Douge/Marine; `GEMINI_PACK`: `arena_margot_papilla_a0..5` y `arena_margot_pacifier_a0..5`).
  5. **QA:** `node --check`, `node tools/stamp_versions.mjs`, `npm test` **219/220** (0 fallos, 1 skipped), `overlap_audit.e2e.mjs` en Chromium escritorio (`1280×720`), móvil vertical (`430×932` táctil) y móvil horizontal (`932×430` táctil) en `ES`/`FR` con 0 errores JS y 0 solapamientos. Emulado Chromium, no Safari físico.
- Próxima tarea: integrar el arte de Fase 2 cuando Facu genere el `GPT_PACK` (Facu HD + `shhh_fondo` + victoria) y el `GEMINI_PACK` (`papilla` + `chupete`); validar en Safari físico (iPhone 15 Pro Max); Supabase ranking compartido queda para el cierre final.
- Decisiones vigentes: tope 25 MB (carga inicial `< 5.5 MB`), Chaky 2D Pixar + 4 carriles por defecto, Margot sin cochecito en arenas/minijuegos, 4 interludios completos con salida `mg:exit`, Pinky con paso automático entre rondas y escalera visual, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase pendiente para lo último. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
