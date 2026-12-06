# Auditoría de animación (2026-12-06)

Regla: ningún personaje como imagen estática. Revisado con `3d/assets/manifest.json` y el código de las arenas.

## Ya con animación real (cuadros)
- Héroes Douge y Marine: caminata (10 y 8 cuadros) y carrera de espaldas (4 cuadros).
- Perseguidores: Lale, Chaky y Pinky (12 cuadros cada uno, desde video).
- Secundarios con tira de 4 cuadros: mozo, patovica, secuaz, delivery, bombo.
- Cepi, Lale, Pinky y Chaky de calle: tiras de caminata de 6 cuadros.

## Poses sueltas + movimiento por código (cumple "complemento", no "animación real")
| Personaje | Dónde | Qué hay | Falta |
|---|---|---|---|
| Cepi | Arena de jefe | 12 poses; rebote/escala por código | ciclo de idle y de ataque |
| Chaky | Duelo de baile | 6 poses de baile | ciclo de baile (8 cuadros) |
| Lale | Arena de jefe | 9 poses | ciclo de idle/lanzar |
| Pinky | Arena de jefe | 9 poses | ciclo de idle/cargar |
| Facu | Arena de jefe | 10 poses | ciclo de idle/pintar |
| Douge y Marine (vehículo) | Persecución | 4 poses (drive/hit/jump/power) | ruedas/hongo en movimiento |

## Imágenes fijas (sin cuadros)
- Margot: 6 imágenes (hero, scared, cheer, pacifier, papilla, crayons). Aparece en minijuegos y como ayudante.
- Rostros `face_*` (bombo, delivery, mozo, patovica, secuaz): 1 imagen cada uno.

## Orden recomendado (cada video = 1 uso de la cuota diaria de Gemini)
1. Margot (protagonista): ciclo de gateo/saludo.
2. Idle animado de los 4 jefes (un video por jefe).
3. Ciclo de baile de Chaky.
4. Vehículos de los héroes en persecución.

Peso: los assets están en ~9,99 MB de 10 MB (`tests/assets.test.mjs`). Hay que bajar peso o subir el tope antes de sumar cuadros.
