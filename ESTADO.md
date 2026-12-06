# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-06 por Antigravity. Pulido de escenarios 3D (Intro, Cepi, Lale) + animación de personajes estáticos (selección, derrota Cepi, Margot 12 cuadros en minijuegos) + limpieza de halo verde en `arena_margot_papilla.webp`.
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Chaky 4 carriles: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=chaky · Cepi: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=cepi · Lale: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=lale.
- Base de rollback previa a esta tanda: `1a574a5` (y base anterior `19f5004`).
- En curso: re-auditoría dual `impeccable critique` post-pulido. Cambios publicados: eliminados cubos/mesas planas y contenedor 2D de la intro (`world.js`); piso perimetral texturado + bruma de horizonte + grada de madera veteada en Cepi (`arena_cepi.js`); baldosas cálidas + molduras de madera veteada con dorado + horizonte cálido en Lale (`arena_lale.js`); animación idle en tarjetas de selección (`game.css`), Cepi alternando `smash ↔ windup` en derrota (`ui.js`), Margot 12 cuadros sin cochecito en `torre-medialunas.js` y `otra-margot.js`, y halo verde limpiado en `arena_margot_papilla.webp`. QA: `npm test` 208/208 + verificación visual en Chromium escritorio (`1280×720`) y móvil emulado (`430×932`). Safari físico pendiente.
- Próxima tarea: Facu valida en Safari físico (iPhone 15 Pro Max) y decide si avanzamos con la tanda de arte (`margoush-art`) para las tiras faltantes de 1 cuadro (vehículos, lanzamientos de Lale/Pinky, `arena_margot_scared_floor`).
- Decisiones vigentes: Chaky 2D Pixar + 4 carriles estilo ¡Otra, Margot! por defecto (`?modelo=3d` solo experimental), Margot sin cochecito en arenas/minijuegos y con cochecito solo en traslados, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase sigue pendiente. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
