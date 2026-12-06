# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-06 por Antigravity. Integradas las 3 tiras animadas de 6 cuadros generadas en Google Flow (`Omni 1.2 Flash`) para la persecución del Acto 2: auto hongo de Douge (`chase_douge_drive0..5.webp`), maceta móvil de Marine con hiedra (`chase_marine_drive0..5.webp`) y BYD blanco de Cepi (`chase_cepi_drive0..5.webp`).
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Persecución BYD: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=persecucion · Pinky: https://facundocapello-blip.github.io/margoush-3d/3d/cuadra-caja.html · Interludio Facu: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=interludio-facu.
- Base de rollback previa a esta tanda: `4f8c0df` (previa: `bda67db`).
- Completado en esta tanda: 18 cuadros WebP optimizados (`~270 KB` en total; peso total de `3d/assets/` `10.69 MB < 12.0 MB`), registrados en `3d/assets/manifest.json` y animados en `3d/js/chase.js` (héroe en vehículo cicla 6 cuadros según avance y BYD de Cepi cicla 6 cuadros con Cepi mirando atrás + Margot en la luneta). QA: `node tools/stamp_versions.mjs`, `npm test` **208/208** (0 fallos), verificación visual en Chromium escritorio (`1280×720`, Douge) y móvil emulado (`430×932` táctil, Marine) en `?probar=persecucion` con 0 errores de consola y recortes limpios sin halo. Emulado Chromium, no Safari físico.
- Próxima tarea: Facu valida en Safari físico (iPhone 15 Pro Max); el 9/12 cuando renueven créditos de Flow se puede generar la tira de caminata de Facu (`facu_walk_sheet`) en formato `16:9` con margen; Supabase ranking queda para el final.
- Decisiones vigentes: Chaky 2D Pixar + 4 carriles estilo ¡Otra, Margot! por defecto (`?modelo=3d` solo experimental), Margot sin cochecito en arenas/minijuegos y con cochecito solo en traslados, 4 interludios completos (Cepi, Lale, Pinky, Facu), `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase pendiente para lo último. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
