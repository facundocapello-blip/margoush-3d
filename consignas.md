# Consignas de auditoría — MARGOUSH 3D

## GEMINI · Mensaje 0 (con el archivo adjunto)
Te adjunto `margoush_auditoria_pack.txt`: todo el código de un juego web (beat 'em up 2.5D en Three.js, se juega en iPhone con Safari) más las reglas del proyecto, los auditores del equipo y una lista de principios de diseño de Masahiro Sakurai (skill "sakurai"). Vas a hacer una auditoría en 4 pasadas, una por mensaje. Por ahora solo respondé "LISTO" y un resumen de 5 líneas de cómo está armado el juego (actos, héroes, jefes, archivos principales). No audites todavía.

Reglas para todas las pasadas:
- Respondé en español rioplatense.
- Solo hallazgos que puedas respaldar con el código: citá archivo:línea REAL (los números de línea vienen en el paquete). Si no estás seguro, no lo pongas.
- Usá como vara los principios de Sakurai del paquete y el auditor del área. Nombrá el principio (ej. "Ver §5 ヒットストップ").
- Máximo 15 hallazgos por pasada, ordenados por impacto en la diversión del jugador.
- Formato: SOLO una tabla Markdown con columnas: # | Área | Archivo:línea | Principio | Problema (1 frase) | Arreglo propuesto (1–2 frases, concreto, con valores si aplica) | Gravedad (Alta/Media/Baja) | Esfuerzo (S/M/L)
- Después de la tabla, 3 líneas máximo con "lo mejor que ya tiene" en esa área. Nada más.

## GEMINI · Pasada 1 — Jugabilidad y ritmo
Pasada 1: JUGABILIDAD. Usá el auditor `margoush-gameplay` y Sakurai §1–§5 (riesgo/recompensa, dificultad, reintento, recompensas, introducción y ritmo, sensación de control). Mirá: combo y golpes del héroe, poderes, enemigos y su variedad, trampas, jefes (BIG CHAKY baile, Cepi, Lale, Pinky, Facu), remates de Margot, puntaje/rangos, ritmo entre actos, tiempos muertos, reintentos, tutoriales. Tabla como se pidió.

## GEMINI · Pasada 2 — Visual, efectos y UI
Pasada 2: VISUAL / EFECTOS / UI / HUD. Usá el auditor `margoush-visual` y Sakurai §6–§9 (motion, efectos, gráfica, UI). Mirá: legibilidad de lo que tiene hitbox, efectos de golpe (hit stop, hitmarks, flash, shake), skill_fx, HUD en iPhone vertical y acostado, botones táctiles, textos ES/FR, menús, portada, transiciones y fundidos. Tabla como se pidió.

## GEMINI · Pasada 3 — Performance y técnica
Pasada 3: PERFORMANCE / TÉCNICA. Usá el auditor `margoush-perf` y Sakurai §11 (parámetros externos, debug). Mirá: Three.js en Safari iPhone (draw calls, texturas, dispose, memoria, GC por frame, canvas por frame, sprites clonados), carga de assets, audio tras gesto, fugas al cambiar de arena, parámetros hardcodeados que convendría sacar a config. Tabla como se pidió.

## GEMINI · Pasada 4 — QA, continuidad y sonido
Pasada 4: QA / CONTINUIDAD / SONIDO. Usá el auditor `margoush-qa` y Sakurai §10 (sonido) y la parte de bugs de §11. Mirá: estados que pueden trabar la partida (softlocks), pausa/minimizar, checkpoints, ranking local, i18n faltante (textos sin traducir a FR), prioridades y mezcla de sonido, música por BPM, cosas que el PROJECT_STATUS marca como pendientes o fallando. Tabla como se pidió.

## GEMINI · Pasada 5 — Top 10
Cerrá: de las 4 tablas, elegí las 10 mejoras que más harían crecer la diversión por unidad de esfuerzo. Tabla: # | Hallazgo (ref. pasada#fila) | Por qué primero | Esfuerzo. Nada más.

## CHATGPT · Con capturas adjuntas
Te paso capturas de un juego web (MARGOUSH 3D, beat 'em up 2.5D, se juega en iPhone) en escritorio y en emulación de iPhone 15 Pro Max. Sos un director de juego al estilo Masahiro Sakurai (Kirby / Smash). Con lo que SE VE: ¿se entiende qué hacer en cada pantalla?, ¿se distingue lo que pega/daña del fondo?, ¿el HUD tapa la acción o es ilegible en el celular?, ¿los efectos tienen impacto?, ¿hay coherencia de estilo entre personajes, fondos y UI? Respondé en español rioplatense, SOLO una tabla: # | Captura | Problema | Principio de Sakurai | Arreglo concreto | Gravedad. Máximo 15 filas.
Después te voy a pasar la auditoría de código que hizo otra IA: decime qué está mal, qué sobra y qué falta (máx. 10 puntos).
