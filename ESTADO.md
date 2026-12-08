# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-08 por Codex. Primera tanda aprobada tras la auditoría de campaña, WebGL y UI.
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Pinky (`Cuadrá la caja`): https://facundocapello-blip.github.io/margoush-3d/3d/cuadra-caja.html · Torre: https://facundocapello-blip.github.io/margoush-3d/3d/torre-medialunas.html · ¡Otra, Margot!: https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html · Crayones: https://facundocapello-blip.github.io/margoush-3d/3d/crayones.html · Shhh…: https://facundocapello-blip.github.io/margoush-3d/3d/shhh.html.
- Base de rollback `c7313b3` (`estable-20261208-pre-recuperacion`). El commit de esta tanda se encuentra en `git log -- 3d/js/main.js`.
- Completado: salida de recuperación para los cuatro interludios y el tablero de Pinky, corrección de Continuar, carga de la persecución por tramo, liberación de recursos y ajustes visuales de Torre, Desafíos y portada G. Se reutilizó el arte existente.
- Pruebas en Chromium escritorio 1280×720 y móvil táctil 430×932, con revisión adicional de Torre a 390×844. Los archivos locales sin seguimiento son material previo de trabajo.
- Próxima tarea: Facu juega una campaña completa en Safari físico (iPhone 15 Pro Max), con un reintento y una vuelta al menú seguida de Continuar. Después se retoma Supabase: exclusión de prácticas, criterio del bono de tiempo y mejor puntaje por apodo.
- Decisiones vigentes: tope 25 MB (carga inicial `< 5,5 MB`), 5/5 jefes en HD, 5/5 remates de Margot animados, Chaky 2D Pixar + 4 carriles por defecto, Margot sin cochecito en arenas/minijuegos, 4 interludios completos con salida `mg:exit`, Pinky con paso automático entre rondas y escalera visual, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase pendiente para lo último. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
