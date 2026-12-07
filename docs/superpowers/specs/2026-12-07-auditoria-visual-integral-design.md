# Auditoría visual integral — armonía de UI, textos, escenarios y animación de personajes

Fecha: 2026-12-07 · Proyecto: MARGOUSH 3D · Rama: `main` · Opción A aprobada por Facu.

## Intención
Facu quiere validar que botones, movimientos de personajes, assets, escenarios y textos estén armoniosamente colocados: **ningún texto superpuesto** y **ningún personaje estático**. Los videos para las tiras que falten los genera él en **Gemini**; hay que entregarle imágenes base + prompts.

## Método y evidencia (Impeccable)
- Evaluación A (dirección de diseño, sin detector): 27/40 en heurísticas de Nielsen. Informe en la conversación.
- Evaluación B (detector + barrido en navegador): `impeccable detect` = exit 2 (solo advertencias de estilo: sombras con brillo, `bounce` easing, gradiente en texto; son rasgos de la marca juguetona, **no se tocan**). Barrido en `1280×720`, `430×932`, `932×430` × `ES`/`FR`: 15 superficies medidas (portada, pausa, cinemáticas `intro` y `post_pinky`, rescate, 5 persecuciones y 5 minijuegos). Evidencia en `scratch/visual_audit/` (JSON + ~200 capturas). El agente B se cortó por cuota antes de las 4 arenas 3D: se cubren con una pasada propia en la implementación.
- Falsos positivos descartados: cartas/modales que tapan elementos del fondo a propósito (cover/card de minijuegos), contenedores que envuelven a sus hijos, botón `SALTAR` de 42 px (≥ 24 px WCAG, aceptado).
- Discrepancia verificada: el agente A afirmó que en `cuadra-caja.html` horizontal el jefe pisaba el tablero; la captura `mg_cuadra_play_landscape_es.png` muestra que **no** ocurre (queda un hueco limpio). No se cambia.

## Hallazgos confirmados (a corregir)
### Textos / botones
1. **P1 Persecuciones horizontal `932×430`:** `#chase-tip` pisa `#banner`, `.hud-left` y `.hud-center` (BYD, París, Campo; ES y FR). → una sola franja ordenada: el consejo se apila debajo del banner o se oculta mientras hay banner.
2. **P1 Rescate horizontal:** `#banner` y los globos `.pop` de la banda (`¡Bravo!…`, `¡Aguante Margot!…`) se pisan entre sí. → pasar los globos del rescate por `placePops` con límite superior bajo el banner.
3. **P2 BYD vertical:** `.hud-center` roza `#boss-bar` (9×9 px). → separar 12 px.
4. **P2 `torre-medialunas` escritorio:** `.hud` pisa el botón de silencio 11×41 px. → quitar el margen negativo y reservar su ancho.
5. **P2 `crayones` vertical y `otra-margot`:** `#crayons` cerca de la silueta de Margot (ya medido sin choque duro; se revisa en la captura final).
6. **P2 FR sin traducir (verificado en `i18n.js`):** faltan `'Tocá cada juguete cuando llegue al aro'`, `'Cuentas · Pinky'`, `'Crayones en París'`, `'Dibujo · París'`, `'Shhh… Margot duerme'`, `'Equilibrio · HENRIS'`.
7. **P0 `crayones` en campaña:** el botón `‹ Menú` queda invisible en las pantallas `card` y `result` (agente A: `crayones.html:51,146`). Se verifica con la captura `mg_crayones_interlude_card_*` y se corrige: la salida siempre visible.
8. **P1 `shhh`:** `window.prompt()` nativo al hacer récord → entrada inline en el mismo estilo del juego.

### Personajes estáticos o incoherentes
| Dónde | Hoy | Solución hoy (con arte existente) | Arte nuevo (Gemini) |
|---|---|---|---|
| Facu en `post_pinky` y rescate | 1 cuadro `facu.webp` se desliza | alternar poses reales `arena_facu_*` + rebote por código | `facu_walk_sheet` (6 cuadros) |
| Margot en remates de Cepi y Lale | falta `arena_margot_ball` / `bottle`; queda 1 cuadro | ciclar los 12 `arena_margot_cheer_a0..11` | tiras `ball` y `bottle` |
| Margot en jaula (rescate) | celda fija | ciclar 12 cuadros `cheer_a*` | — |
| Margot en `crayones` mientras dibuja | congelada | ciclar `cheer_a*` | tira `crayons` (dibujando) |
| Margot en `shhh` | usa `margot_sheet` con cochecito y ojos abiertos | usar poses sin cochecito disponibles | tira `sleep` (duerme/se despierta) |
| Margot en `otra-margot` al fallar | `scared`/`cry` usan `arena_margot_hero` (pose de heroína) | usar `arena_margot_scared.webp` | — |
| Pinky (`cuadra-caja`), Lale (`torre`), jefes en cartas | 1 cuadro fijo | respiración/alternancia de poses existentes (`hurt`/`idle`/`strike`) con anticipación | — |
| Héroe y pareja en cinemáticas | quietos 8–19 s | ciclo `idle` con respiración y alternancia de cuadros de `actions_sheet` | — |
| Marine con poder en arenas | `hk: 1.68` de salto brusco de 68% | normalizar `hk` | — |

## Metas, no metas
- Meta: cero solapamientos medidos en 3 tamaños × 2 idiomas; cero personajes de un solo cuadro sin movimiento visible; salida siempre visible en los 5 minijuegos.
- No metas: rediseño de la estética; arte nuevo hecho por código; tocar Supabase; tocar los avisos de `impeccable detect` de estilo.

## Restricciones
`AGENTS.md`: `node tools/stamp_versions.mjs`, `npm test`, 2 pruebas Chromium (`1280×720` y `430×932` táctil, más `932×430`), commit y push a `main`, rollback en `PROJECT_STATUS.md`. Peso de `3d/assets/` < 12,0 MB (hoy 10,69 MB). Margot sin cochecito en arenas y minijuegos.

## Aproximaciones consideradas
A (elegida): barrido + sistema anti-solapamiento + animación con arte existente + pack Gemini. B: parches puntuales (se escapan casos FR/horizontal). C: arte nuevo fuera de Flow cuadro a cuadro (menos consistente que video).

## Entregable para Gemini
Carpeta + ZIP `margoush_gemini_video_pack/` (fuera de git): una subcarpeta por tira con `referencia.png` en `1280×720` con fondo verde croma `#00FF00` uniforme y el personaje centrado con margen, `PROMPT.txt` (en inglés, para Veo / Omni de Gemini: cámara fija, sin cortes, loop, fondo verde plano, sin sombras ni texto) e instrucciones de extracción de 6 cuadros. Tiras: `facu_walk`, `margot_ball`, `margot_bottle`, `margot_crayons`, `margot_sleep`. Al volver los videos, extraigo cuadros, los meto como WebP y se activan solos.

## Lo que queda al constructor
Elegir valores exactos de espaciado, cuántos cuadros por tira finalmente, y la forma del test de no-solapamiento (se agrega `tests/e2e/overlap_audit.e2e.mjs` reutilizando el barrido).
