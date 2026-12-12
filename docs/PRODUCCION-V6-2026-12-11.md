# MARGOUSH 3D · Producción de los finales · 2026-12-11

## Montaje y entrega

- HENRIS abre con Facu junto a su cuadro. Margot lo hace reír y él cede. Douge o Marine la alzan y la abrazan. Cepi, Chaky, Pinky y Lale llegan para la foto. Lale trae manteca y el flash cierra el retrato.
- Las versiones duran 18,08 s. H.264/AAC, 960×540, 24 fps, `faststart`. Douge pesa 2.121.426 bytes y Marine 2.152.210. El JPG de cada héroe es el último fotograma limpio anterior al flash. El resultado ofrece ese mismo archivo aunque se salte el video. Música y efectos originales con subtítulos ES/FR, sin doblaje.
- Se comparte la apertura y la entrada de la banda. Cada versión tiene su propio abrazo y retrato. Para evitar duplicaciones y marcas arbitrarias se conservó el comienzo limpio de cada plano de grupo y se congeló la pose brevemente después del flash. Hay variaciones menores en el detalle del cartel de fondo y en la utilería a través de los planos.
- V3 remonta el vuelo en 6,29 s y salta al París del metraje original, conservando Le Blé. V5 corta en 5,33 s de la toma de Pinky y liga su reacción a la revelación de Facu. El traspaso de Margot se cuenta por el empalme y los subtítulos. Ambas piezas usan el material existente y transiciones de audio breves.
- El botón de pausa táctil conserva el punto de reproducción. Un toque en la imagen no salta el video. Los subtítulos quedan debajo de la imagen en vertical. La campaña requiere `?historia=video`.

## Google Flow

[Proyecto de producción](https://flow.google.com/project/1b4a2487-f90b-4817-86cb-7da3f3021410). Saldo verificado de 954 a 864. Se solicitaron 100 puntos de video, Flow reintegró 10 por una toma que falló y consumió **90 puntos netos**.

| Toma | Modelo y configuración | Resultado | Puntos netos |
| --- | --- | --- | ---: |
| Cinco pruebas de imagen | Nano Banana 3, 1K, 16:9, una variante, calidad media | Apertura y dos composiciones grupales de referencia. Dos ensayos de abrazo se descartaron por arrastrar texto del prompt anterior. Se prefirieron las composiciones con arte original del juego para fijar el reparto. | 0 |
| A `9d7b7d20` | Veo 3.1 Lite, ingredientes | Gesto de Margot y rendición de Facu, común. | 10 |
| B Douge `fea8a1e9` | Veo 3.1 Lite, ingredientes | Contacto, alzada y abrazo. | 10 |
| B Marine `a2932fe7` | Veo 3.1 Lite, ingredientes | Contacto, alzada y abrazo. | 10 |
| C Douge `e1bda599` | Veo 3.1 Lite, ingredientes | Descartada por cambiar a un acabado fotorrealista. | 10 |
| C Marine `151a61c9` | Veo 3.1 Lite, ingredientes | Descartada por cambio de acabado y adulto adicional. | 10 |
| C2 Douge `3cf4b690` | Veo 3.1 Lite, fotogramas | Inicio aprovechado, antes de que aparezca una segunda criatura. | 10 |
| C2 Marine `7b8f32f7` | Veo 3.1 Lite, fotogramas | Inicio aprovechado, antes de que se deforme el envoltorio. | 10 |
| D `18e1d103` | Veo 3.1 Lite, fotogramas | Entrada de la banda y chiste de la manteca, comunes. | 10 |
| C3 Douge | Veo 3.1 Lite, primer y último fotograma | Flow no pudo generar el audio y devolvió los 10 puntos reservados. | 0 |
| C4 Douge `cd42ac86` | Veo 3.1 Lite, fotogramas | Descartada por duplicaciones y cambio de vestuario. | 10 |

Todos los pedidos de Veo se hicieron a 720p, 16:9, 8 s y una variante por generación. Los nueve MP4 fuente, los descartes, los respaldos de V3/V5/V6, el montaje FFmpeg y el audio quedan en `scratch/v6/` en la máquina de producción. V2-A y V4-A quedan pendientes.

## Verificación y rollback

- Bases de comparación visual V1 y V5. V1 se conserva byte por byte. Ambos finales tienen pistas H.264/AAC y audio medible. Las pruebas de campaña se realizan en Chrome 1280×720 y Chromium táctil, 430×932 y 932×430. La prueba dirigida parte del tramo final del combate en HENRIS y ejecuta el golpe de Margot con el control del juego. Falta Safari en iPhone físico.
- `npm test` dio 235 aprobadas. Las pruebas dirigidas cubrieron reproducción completa con Douge en ES y Marine en FR, pausa y reanudación al girar, reintento tras 503 con Douge en FR, y menú y Continuar con Marine en ES. Se guardó la foto también después de saltar. El reintento cambia el URL del recurso para forzar una nueva solicitud tras un error.
- Base estable `4017ff8`, etiqueta `estable-20261211-pre-v6`. Para restaurar V3, V5, V6 y el reproductor anteriores, revertir primero `8df1f1a` y después `68a131f`, y publicar de nuevo `main`.
