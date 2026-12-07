# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-07 por Antigravity. Completada la auditoría y pulido UX de los 5 minijuegos, el desafío de Pinky (`Cuadrá la caja`), la portada y los avisos de niveles/jefes (Opción B aprobada por Facu).
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Pinky (`Cuadrá la caja`): https://facundocapello-blip.github.io/margoush-3d/3d/cuadra-caja.html · Torre: https://facundocapello-blip.github.io/margoush-3d/3d/torre-medialunas.html · ¡Otra, Margot!: https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html · Crayones: https://facundocapello-blip.github.io/margoush-3d/3d/crayones.html · Shhh…: https://facundocapello-blip.github.io/margoush-3d/3d/shhh.html.
- Base de rollback previa a esta tanda: `8a7d48b` (previa: `4f8c0df`).
- Completado en esta tanda:
  1. **Salida universal garantizada en los 5 minijuegos:** botón `‹ Volver` siempre visible en modo suelto (incluyendo durante la partida en `torre-medialunas`, resultado final en `crayones` y victoria/derrota en `cuadra-caja`, reemplazando `‹ LE CONCEPT` por `‹ Volver` + botón pausa `Ⅱ` en `otra-margot`, y sumando `🔊/🔇` en `shhh`); y en modo campaña (`iframe`), botón `‹ Menú` con hoja de pausa/salida que emite `{ type: 'mg:exit' }` a `3d/js/main.js` para volver al menú sin perder el checkpoint.
  2. **Rediseño de claridad y paso automático en Pinky (`3d/cuadra-caja.html`, `3d/js/cuadra-caja-logic.js`):** al armar el billete meta (`$64`/`$32` o `$128`), festejo breve de `~1.25 s` con banner flotante y **pase automático a la siguiente ronda sin tocar botones**; escalera visual de billetes (`$2 → $4 → $8 → $16 → $32 → 🎯 $64`), reloj `⏱ m:ss`, guía en vivo con 2 fichas resaltadas en los primeros 2 movimientos, aviso `"Probá deslizar hacia otro lado"` y botón `?` de ayuda rápida.
  3. **Portada y campaña:** portada `'h'` sigue por defecto; variante `'g'` ahora incluye los 5 minijuegos; tips táctiles activos en persecuciones de Lale (`paris`) y Pinky (`campo`); tarjetas de fase 1 en los 4 jefes 3D extendidas a `2.2–2.5 s` para lectura cómoda.
  4. **QA:** `node tools/stamp_versions.mjs`, `npm test` **218/219** (0 fallos, 1 skipped preexistente), pruebas reales en Chromium escritorio (`1280×720`) y móvil emulado (`430×932` táctil) verificando paso automático Ronda 1 → Ronda 2, escalera visual, botón `?`, salidas en los 5 minijuegos y `mg:exit` desde iframe con 0 errores de JS. Emulado Chromium, no Safari físico.
- Próxima tarea: Facu (y su mamá) validan en Safari físico (iPhone 15 Pro Max); el 9/12 cuando renueven créditos de Flow se puede generar `facu_walk_sheet`; Supabase ranking queda para el final.
- Decisiones vigentes: Chaky 2D Pixar + 4 carriles por defecto, Margot sin cochecito en arenas/minijuegos, 4 interludios completos con salida `mg:exit`, Pinky con paso automático entre rondas y escalera visual, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase pendiente para lo último. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
