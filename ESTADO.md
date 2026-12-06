# ESTADO — MARGOUSH 3D

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Actualizado el 2026-12-06 por Antigravity. Auditoría visual integral (`impeccable` + `margoush-visual` + `Awesome Design MD`) y tanda completa de pulido visual y continuidad (P0–P2).
- Carpeta oficial `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama única `main`.
- Publicado: https://facundocapello-blip.github.io/margoush-3d/3d/ · Duelo Chaky 4 carriles + Margot: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=chaky · Cepi: https://facundocapello-blip.github.io/margoush-3d/3d/?probar=cepi · Crayones: https://facundocapello-blip.github.io/margoush-3d/3d/crayones.html.
- Base de rollback previa a esta tanda: `8a896b6` (y bases previas `3936118`, `884572b`).
- En curso: nada. Cambios publicados:
  - **Continuidad de Margot (P0):** en arenas y minijuegos SIEMPRE sin cochecito (`arena.js`, `arena_cepi.js`, `arena_lale.js`, `story.js`, `otra-margot.html`) usando sus 12 cuadros animados `arena_margot_cheer_a0..11`; en traslados (`cine.js`) SIEMPRE con cochecito. Eliminado el teletransporte lateral→centro y el mesh fantasma duplicado `MCheer` en `arena.js`.
  - **Big Chaky unificado con ¡Otra, Margot! (P1):** 4 carriles de juguetes (Sonajero, Chupete, Mamadera, Pato) con pista en perspectiva, orbes brillantes, receptores circulares y haz de luz; cámara mucho más cercana (`STAGE_CAM` `z: 1.1` / `zPortrait: 4.5`); héroe animado al compás en idle; texto corregido ("juguete", no "flecha").
  - **Portada, Intro, Cepi/Lale y Resultado (P1/P2):** `ES/FR` movido a la esquina superior derecha (≥ 44 px, sin tapar la "H" de `MARGOUSH`); `#btn-play` ≥ 52 px y sin bloqueo de 450 ms; eliminado doble cartel 3D `LE CONCEPT` en `world.js`; `#boss-bar` oculto durante el diálogo inicial de Cepi/Lale y Margot elevada sobre la red en Cepi; cápsula oscura en `Tocá para empezar`; `🔑 Gemini` oculto tras `?gemini=1`; removidas 4 Google Fonts sin uso de `3d/index.html`.
  - **4 minijuegos unificados (P2):** `crayones.html` integrado con `minigames.css` + `Fredoka`/`Nunito` + `100dvh` + safe-areas + acceso en Desafíos (`cover.js`); `‹ Volver` ≥ 44 px en `cuadra-caja.html`, `torre-medialunas.html` y `otra-margot.html`; contraste corregido en nota `S` de `torre-medialunas.html`.
- QA: `npm test` 208/208 (0 fallos, 1 omitido); verificación Playwright con capturas inspeccionadas en Chromium escritorio `1280×720` y móvil emulado iPhone 15 Pro Max `430×932` táctil (Portada, Intro, Chaky 4 carriles, Cepi, Crayones, Cuadrá la caja, Torre de medialunas) con 0 errores de consola y 0 desborde horizontal. No es Safari físico (pendiente validación de Facu en iPhone real).
- Próxima tarea: Facu valida en Safari físico (iPhone 15 Pro Max) y decide si avanzamos con la tanda de arte (`margoush-art`) para las tiras faltantes de 1 cuadro (vehículos, lanzamientos de Lale/Pinky, `arena_margot_scared_floor`).
- Decisiones vigentes: Chaky 2D Pixar + 4 carriles estilo ¡Otra, Margot! por defecto (`?modelo=3d` solo experimental), Margot sin cochecito en arenas/minijuegos y con cochecito solo en traslados, `🔑 Gemini` solo con `?gemini=1`, ES/FR y audio tras gesto. Supabase sigue pendiente. Rama `feat-3d` archivada.

## Historial
Historial detallado de cada tanda: `PROJECT_STATUS.md`.
