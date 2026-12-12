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
