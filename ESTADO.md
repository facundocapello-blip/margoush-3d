# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado: 2026-12-01 · por: Codex · diseño de ¡Otra, Margot!
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\margoush-3d`
- Rama de trabajo: `main` · Commit base: `69b10d0` (último cambio del juego) · Sin commitear: nada
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ (200 OK) · minijuego nuevo: https://facundocapello-blip.github.io/margoush-3d/3d/shhh.html (200 OK)
- Estable / rollback: tag `estable-20261201` (`9455856`)
- En curso: Codex · documentar diseño de ¡Otra, Margot! en main. Hecho hoy: regla de ranking cambiada a «compartido y abierto» (Facu); minijuego «Shhh… Margot duerme» paso 1 (`3d/shhh.html`, puntaje local, dificultad ajustable por URL, ej. `?gravity=0.8&kick=2`).
- Próxima tarea recomendada: aprobar el diseño escrito de ¡Otra, Margot! y preparar el plan del prototipo. Referencia y diseño en docs/superpowers/specs/2026-12-01-otra-margot-design.md. Pendientes anteriores: (1) Facu prueba `shhh.html` con el dedo y dice si es fácil/difícil; fijar valores en `CFG`. (2) Paso 2: ranking online abierto: Facu crea proyecto gratis en Supabase y pasa URL + clave anon → completar `3d/js/config.js`, agregar columna `game` a la tabla (`3d/supabase.sql`) y conectar `shhh.html` (hoy usa localStorage `shhh_scores`). (3) Arte: Facu genera los dibujos `shhh_*` (prompts en la sesión; fondo del cuarto con plantas, Margot 3 estados, chupete, 5 perturbaciones, iconos, portada, medallas) → ponerlos en `3d/assets/` y sumar sus nombres al array `ART`. Luego: 2º minijuego (ideas: torre de medialunas, cochecito loco, chupete bajo la taza, papilla al vuelo, Chaky asoma, crayones). Pendientes viejos: bug de tachos sin colisión (`3d/js/props.js`) y brainstorming de la calle (ver `PROJECT_STATUS.md`).
- Ramas remotas abiertas: `add-sakurai-skill`, `audit/continuidad-20261124`, `auditoria-pack`, `fix/3d-lifecycle-review`
- Ramas archivadas el 2026-11-30 (tag `archivo/<rama>`): 7 ramas `claude/*` de sesiones de Claude cloud (tags `archivo/claude/*`).
- Decisiones cerradas (no revertir): La raíz redirige a `3d/` (MARGOUSH 3D · El rescate de Margot, 4 actos). Chupete Rush eliminado y barriles de Big Chaky reemplazados por el duelo de baile: no restaurarlos. Controles táctiles, ES/FR, audio tras gesto. Ranking compartido y abierto en Supabase (decisión de Facu, 2026-12-01; reemplaza «solo puntajes locales»). Rama única: `main` (publica en Pages). `feat-3d` archivada el 2026-12-01 (tag `archivo/feat-3d`, workflow desactivado).

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
