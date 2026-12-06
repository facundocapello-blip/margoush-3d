# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-06 por Antigravity. Crayones con hoja más baja, selector directo de héroe (Douge/Marine) en la portada sin pantalla intermedia, y retratos circulares centrados para los 5 jefes en Desafíos.
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Chaky: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=chaky · Cepi: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=cepi · Lale: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=lale · Crayones: https://facundocapello-blip.github.io/margoush-3d/3d/crayones.html.
- Base de rollback previa a esta tanda: `3cefd5c` (previa: `1972d22`).
- Completado en esta tanda: `3d/crayones.html` (bajados `#title`, `#row2` y `#paperwrap` para dejar aire libre entre la barra/porcentaje y la hoja en vertical y horizontal); `3d/js/cover.js` + `3d/css/game.css` + `3d/js/main.js` (selector táctil Douge/Marine integrado en `.ph-dock` de la portada H con persistencia en `localStorage`, arranque directo desde `¡JUGAR!` y desde `#boss-jump` en Desafíos sin pasar por `#screen-select`, y avatares circulares `.ph-ava` calibrados por personaje para Chaky, Cepi, Lale, Pinky, Facu, Douge y Marine). QA: `node tools/stamp_versions.mjs`, `npm test` **208/208** (0 fallos), capturas verificadas en Chromium escritorio (`1280×720`) y móvil emulado (`430×932` táctil) con 0 errores de consola y 0 desborde. Emulado Chromium, no Safari físico.
- Próxima tarea: Facu valida en Safari físico (iPhone 15 Pro Max) y decide cuándo armar el paquete de arte (`margoush-art`) para las tiras animadas faltantes (vehículos de persecución, Lale/Chaky de espaldas, Pinky en auto, Facu).
- Decisiones vigentes: Chaky 2D Pixar + 4 carriles estilo ¡Otra, Margot! por defecto (`?modelo=3d` solo experimental), Margot sin cochecito en arenas/minijuegos y con cochecito solo en traslados, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase sigue pendiente. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
