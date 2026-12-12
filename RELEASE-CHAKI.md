# Cumple de Chaki · 12 de diciembre de 2026

Base común y versión pública al iniciar — facundocapello-blip/margoush-3d, main, 50477123f077147308deb38a8be49f5dbc38e311. Pages sirve la raíz y el juego vive en /3d/. HTML de partida verificado con objeto Git d58527d4b30c2b6ae0b83bd0939c8f30c2eb9d4f. Respaldo estable-20261212-pre-chaki.

## Instrucciones transferibles

- Codex integra y publica en exclusiva. Trabaja en codex/release-chaki. Reserva index, main, UI, CSS, i18n, ranking, config, rutas de campaña, reproductor, sellos, pruebas de integración, estado y publicación.
- Claude Opus puede partir de esa base en su propio worktree y rama claude/chaki-balance. Revisar 3d/js/chase.js, arena_logic.js, arena.js y sus pruebas. Preservar el salto, las tres rondas, los cuatro carriles, ES/FR y el bonus. Proponer distancias cortas y objetivos táctiles generosos. Entregar SHA o parche con medidas antes/después y pruebas. No editar archivos reservados ni publicar. Ya están la portada y Desafíos de 0405708 y el ajuste inicial de 5047712.
- Gemini audita en solo lectura. Revisar 1280×720 y 430×932, vertical y giro. Seguir JUGAR con Douge y Marine, las cuatro calles y cinco jefes, comparar con ?historia=video. Revisar identidad, Margot, orientación, barras, botones y subtítulos. Devolver pantalla, perfil, pasos, gravedad y captura por hallazgo. No publicar.

## Plan y control de salida

1. Reproducir continuidad desde portada, derrota y reinicio con Playwright. Corregir en main y probar de nuevo. Revisar recuperaciones, pausa y videos.
2. Revisar capturas y dificultad. Probar pistas y baile con controles reales. Verificar diff por cambio, sintaxis, node tools/stamp_versions.mjs y npm test.
3. Auditar configuración, persistencia y mejores marcas de campaña con y sin conexión. Evitar cambios de infraestructura.
4. Verificar campaña completa, errores, evidencias y versión. Publicar una única integración de main por avance rápido y verificar HTTPS, hash y recursos. Registrar resultados y reversión en PROJECT_STATUS.md.

## Resultado de integración

El cambio de Claude en `origin/claude/sprint-diversion-chaki` llegó en `37e5a11` sobre la base común. Codex revisó el parche y lo integró en `11f37c0`. Las distancias y tiempos definitivos son los del sprint. Se resolvieron los conflictos de Chaky conservando los objetivos táctiles más grandes, la separación de las notas, los umbrales de Claude y la prueba de toque tardío. Los sellos de versión se regeneraron localmente.

En Pinky se mantuvo una excepción deliberada. En 150 simulaciones por escenario con una decisión por segundo y prioridad a la fusión de mayor valor, 8 llegaron a 256 con bloqueo, 80 a 128 y 140 a 64. El simulador incluye inflación y omite la dificultad visual de los sellos. No mide jugadores humanos. En campaña las tres metas son 64, con una primera meta de 32 si Margot ayuda. El desafío independiente conserva 64, 128 y 256.

No llegó un dictamen nuevo de Gemini para este corte. Codex revisó capturas de escritorio, móvil vertical y horizontal. El modo de video sigue siendo opcional. Los registros de QA, limitaciones y reversión quedan en PROJECT_STATUS.md. No hay credenciales operativas de Supabase. No se crearon servicios, migraciones ni gastos.

## Verificación pública

GitHub Pages publicó `b32fea1` en la [ejecución 49004183121](https://github.com/facundocapello-blip/margoush-3d/actions/runs/49004183121). Se comprobaron los 372 archivos de ejecución con hashes de Git. Marine en móvil emulado y Douge en escritorio pasaron la prueba de inicio, salto, menú y Continuar en la URL pública. Chrome buscó un ícono inexistente en la raíz del dominio. La corrección `2577b03` declara el retrato existente de Margot en el HTML. No modifica JavaScript ni CSS. El registro de verificación posterior queda en pages.json y smoke.log junto a las capturas locales.
