# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado: 2026-12-06 · Codex · piloto visual de portada, Caminito y Chaky.
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\margoush-3d`.
- Rama de publicación: main · Commit base: 1b4f2e6 · Checkout de la tanda: `C:\Users\fcapello\.codex\worktrees\sakurai-polish\margoush-3d`. El checkout oficial anterior conserva el commit local de Antigravity `a0f983b` y sus archivos de arte.
- Publicación: https://facundocapello-blip.github.io/margoush-3d/3d/ · producción desde main.
- Estable / rollback: base anterior `c7de9b8`. Para deshacer los cambios del piloto, `git revert 1b4f2e6` en main y volver a comprobar Pages.
- En curso: nada. Portada H con un acceso «Desafíos» en ES/FR. Pinky figura una vez con «Cuadrá la caja». Caminito muestra una indicación a la vez, separa la barra de avance y anima al percusionista con las cuatro poses del juego. La llegada al Hangar presenta el lugar y deja que Chaky anuncie el baile.
- Pruebas: 201 aprobadas, 1 omitida. En Chrome 1280×720 y Chromium táctil emulando iPhone 15 Pro Max 430×932 se abrió Desafíos en FR, se probó el acceso de Pinky y se jugó la campaña desde portada hasta acertar una nota con teclado o toque. Consola sin errores en esa prueba. Safari físico pendiente.
- Próxima tarea: validar visualmente el piloto en Safari físico. Si se extiende, inventariar secundarios de París y del campo y conservar el sistema de avisos por turno. Supabase y la modalidad del ranking compartido siguen pendientes. Ver PROJECT_STATUS.md.
- Decisiones vigentes: mantener el duelo de baile de Chaky, los accesos directos, ES/FR y audio tras gesto. Cada intento mantiene su mejor marca individual. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
