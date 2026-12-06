# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-06 por Antigravity. Chaky 2D Pixar animado por defecto + Margot 12 cuadros + fin del flash de Caminito/París + NPCs caminando sin deslizarse.
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Duelo Margot + Chaky 2D Pixar: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=chaky · Caminito plataformas: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=caminito.
- Base de rollback previa a esta tanda: `3936118` (y base anterior `884572b`).
- En curso: nada. Chaky vuelve a 2D Pixar por defecto en el Hangar (`?modelo=3d` queda solo opt-in) bailando al ritmo con sus 6 poses Pixar + Margot usando sus 12 cuadros reales de festejo (`arena_margot_cheer_a0..11`) y juguetes musicales de ¡Otra, Margot!. Se eliminó el flash de la calle (Caminito/París) al entrar a jefes y minijuegos (`main.js` no renderiza la calle durante `curtain`/`interlude`/`deferRender`). Se precargan `cepi_walk_sheet`, `lale_walk_sheet` y `pinky_walk_sheet` en `assets.js` para que la banda no se deslice en la intro, Chaky corre con sus 6 cuadros llevando el cochecito en `cine.js`, y en `chase.js` mantiene su ciclo de pasos. QA: `npm test` 208/208 + E2E `chaky_margot_3d.e2e.mjs` en Chromium 1280×720 y 430×932 táctil (Chaky, Cepi, Lale y Pinky) sin errores de consola. Safari físico pendiente.
- Próxima tarea: Facu prueba en Safari físico (iPhone 15 Pro Max) el duelo de Chaky 2D Pixar + Margot, la entrada sin flash a jefes/minijuegos y la intro sin deslizamientos.
- Decisiones vigentes: mantener Chaky en 2D Pixar como default (`?modelo=3d` solo experimental), Caminito de plataformas, accesos directos, ES/FR y audio tras gesto. Supabase sigue pendiente. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
