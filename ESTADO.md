# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-08 por Antigravity. **`shhh_fondo.webp` (`1280×720`, 95 KB) generado con Nano Banana 2.1 en Google Flow (0 puntos!) e integrado en `3d/shhh.html`** (saldo intacto en Flow: **43 puntos**).
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Pinky (`Cuadrá la caja`): https://facundocapello-blip.github.io/margoush-3d/3d/cuadra-caja.html · Torre: https://facundocapello-blip.github.io/margoush-3d/3d/torre-medialunas.html · ¡Otra, Margot!: https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html · Crayones: https://facundocapello-blip.github.io/margoush-3d/3d/crayones.html · Shhh…: https://facundocapello-blip.github.io/margoush-3d/3d/shhh.html.
- Base de rollback previa a esta tanda: `0821190` (previa: `0b31c7a`).
- Completado en esta tanda:
  1. **`shhh_fondo.webp` (`1280×720`, 95 KB):** galería parisina / cuarto nocturno estilo Pixar 3D con luz de luna, atril, cuadros y luces cálidas, activado en `3d/shhh.html` (`ART = ['fondo', 'margot_sheet']`) y registrado en `3d/assets/manifest.json`.
  2. **Referencias 16:9 croma listas para el siguiente lote (`margoush_fase2_pack/FLOW_BATCH2/`):** `facu_hd_ref.png`, `douge_victory_ref.png` y `marine_victory_ref.png`.
  3. **QA:** `node tools/stamp_versions.mjs`, `npm test` **219/220** (0 fallos, 1 skipped). Emulado Chromium, no Safari físico.
- Próxima tarea: Facu sube los 3 PNG de `FLOW_BATCH2/` en Google Flow (`+` → Subir archivo) para generar gratis con Nano Banana 2.1 (0 pts) las 9 poses HD de Facu (`768 px`) + festejos animados de Douge y Marine; luego validar en Safari físico (iPhone 15 Pro Max); Supabase ranking compartido queda para el cierre final.
- Decisiones vigentes: tope 25 MB (carga inicial `< 5.5 MB`), Chaky 2D Pixar + 4 carriles por defecto, Margot sin cochecito en arenas/minijuegos, 4 interludios completos con salida `mg:exit`, Pinky con paso automático entre rondas y escalera visual, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase pendiente para lo último. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
