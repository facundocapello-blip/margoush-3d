# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-06 por Antigravity. Fix de sprite duplicado de Cepi con la paleta (`arena_cepi.js` + `poses.js`).
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Cepi: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=cepi · Chaky 4 carriles: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=chaky.
- Base de rollback previa a esta tanda: `19f5004` (y base anterior `8a896b6`).
- En curso: nada. Se corrigió el doble `setTex(B, ...)` por cuadro en `3d/js/arena_cepi.js` (durante el `windup` de saque cambiaba `idle → windup` 60 veces por segundo dejando un fantasma al 78% detrás de Cepi) y se agregaron `windup`, `jump`, `dodge`, `walk\d`, `cheer_a\d`, `run\d` y `dance_` a `isSnapPose()` en `3d/js/poses.js` para que las tiras de animación y poses de acción nunca dejen doble imagen. QA: `npm test` 208/208 + Playwright Cepi desktop (`1280×720`) y móvil emulado (`430×932` táctil) sin duplicaciones ni errores de consola. Safari físico pendiente.
- Próxima tarea: Facu valida en Safari físico (iPhone 15 Pro Max) y decide si avanzamos con la tanda de arte (`margoush-art`) para las tiras faltantes de 1 cuadro (vehículos, lanzamientos de Lale/Pinky, `arena_margot_scared_floor`).
- Decisiones vigentes: Chaky 2D Pixar + 4 carriles estilo ¡Otra, Margot! por defecto (`?modelo=3d` solo experimental), Margot sin cochecito en arenas/minijuegos y con cochecito solo en traslados, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase sigue pendiente. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
