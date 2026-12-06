# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-06 por Antigravity. Unificación de `main` + Chaky 3D mejorado/optimizado en Blender 5.2 + fusión musical ¡Otra, Margot! × Chaky en el Hangar.
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Duelo Margot + Chaky 3D: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=chaky · Caminito plataformas: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=caminito.
- Base de rollback previa a esta tanda: `884572b` (y respaldo local `backup-a0f983b`).
- En curso: nada. `chaky-model.glb` optimizado de 607 KB a 417 KB con animaciones `Idle`/`Dance`/`Hit` más expresivas, squash-and-stretch/destello en `chaky_model.js`, activo por defecto en el Hangar (`?modelo=sprite` como respaldo). Pista del Hangar combinada con los juguetes musicales de ¡Otra, Margot! + notas melódicas (`audio.melodyNote`) y festejo en vivo de Margot. QA: `npm test` 208/208 + E2E `chaky_margot_3d.e2e.mjs` en Chromium 1280×720 y 430×932 táctil sin errores de consola. Safari físico pendiente.
- Próxima tarea: Facu prueba en Safari físico (iPhone 15 Pro Max) el nuevo duelo Margot + Chaky 3D y Caminito, y define si avanzamos con más personajes 3D en Blender o con París / capítulos encadenados.
- Decisiones vigentes: conservar Caminito de plataformas y el duelo de Chaky, accesos directos, ES/FR y audio tras gesto. Supabase sigue pendiente. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
