# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado: 2026-12-02 · Codex · cierre de sesión · traspaso listo para chat nuevo
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\margoush-3d`
- Rama de trabajo: main · Commit base: 17451bb · Sin commitear: nada
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html · entrada desde portada; Shhh en /3d/shhh.html.
- Estable / rollback: tag estable-20261201-pre-otra-margot (ac14951), en GitHub.
- En curso: Codex integra las tres poses de Margot en main. ¡Otra, Margot! incluye ensayo, 9 frases en 45 segundos, ES/FR, récord local y revancha. QA de escritorio y táctil completa. Ver PROJECT_STATUS.md.
- Próxima tarea recomendada: Facu adjunta fotos de Margot, Duque y Marine, identificadas por nombre (todavía pendientes). Autorizó generar personajes parecidos a sus dueños. Generar una comparación de los tres retratos con estética de la maqueta de Le Concept y validar parecido antes de producir poses e integrarlas. También falta probar el ritmo en Safari físico. Referencia y diseño en docs/superpowers/specs/2026-12-01-otra-margot-design.md. Pendientes anteriores: (1) Facu prueba `shhh.html` con el dedo y dice si es fácil/difícil; fijar valores en `CFG`. (2) Paso 2: ranking online abierto: Facu crea proyecto gratis en Supabase y pasa URL + clave anon → completar `3d/js/config.js`, agregar columna `game` a la tabla (`3d/supabase.sql`) y conectar `shhh.html` (hoy usa localStorage `shhh_scores`). (3) Arte: Facu genera los dibujos `shhh_*` (prompts en la sesión; fondo del cuarto con plantas, Margot 3 estados, chupete, 5 perturbaciones, iconos, portada, medallas) → ponerlos en `3d/assets/` y sumar sus nombres al array `ART`. Luego: 2º minijuego (ideas: torre de medialunas, cochecito loco, chupete bajo la taza, papilla al vuelo, Chaky asoma, crayones). Pendientes viejos: bug de tachos sin colisión (`3d/js/props.js`) y brainstorming de la calle (ver `PROJECT_STATUS.md`).
- Propuestas para siguientes minijuegos: Una más y se cae (torre de medialunas), El pedido imposible (frutas por trazos), ¡Todos en la foto! (capturar gestos). Público adulto, humor familiar, dificultad ascendente y competencia. Dirección aprobada: 2.5D prerenderizado con calidad de la maqueta, Margot protagonista, Marine y Duque en Le Concept. Ranking abierto es el objetivo posterior; esta entrega tiene récord local en el dispositivo.
- Ramas remotas abiertas: `add-sakurai-skill`, `audit/continuidad-20261124`, `auditoria-pack`, `fix/3d-lifecycle-review`
- Ramas archivadas el 2026-11-30 (tag `archivo/<rama>`): 7 ramas `claude/*` de sesiones de Claude cloud (tags `archivo/claude/*`).
- Decisiones cerradas (no revertir): La raíz redirige a `3d/` (MARGOUSH 3D · El rescate de Margot, 4 actos). Chupete Rush eliminado y barriles de Big Chaky reemplazados por el duelo de baile: no restaurarlos. Controles táctiles, ES/FR, audio tras gesto. Ranking compartido y abierto en Supabase (decisión de Facu, 2026-12-01; reemplaza «solo puntajes locales»). Rama única: `main` (publica en Pages). `feat-3d` archivada el 2026-12-01 (tag `archivo/feat-3d`, workflow desactivado).

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
