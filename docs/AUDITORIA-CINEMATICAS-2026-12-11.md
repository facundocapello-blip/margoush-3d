# Auditoría de cinemáticas · 11 de diciembre de 2026

**Decisión propuesta:** conservar V1, remontar V3 y V5, regenerar solo la toma A de V2 y de V4, y producir dos finales en Remotion con el arte animado de la campaña. La auditoría fue de solo lectura. La producción, el gasto de puntos y la publicación quedan sujetos a aprobación.

## Versión y alcance

El checkout oficial, `origin/main` y el despliegue exitoso de Pages coincidieron en `1ce5839`. El HTML coincidió tras normalizar saltos de línea. Los siete MP4 y `campaign_flow.js` y `video_cine.js` coincidieron por SHA-256 con lo servido. Facu aprobó en iPhone **V1 de Flow**. V2–V5 tienen pendiente esa revisión. Los dos V6 publicados son provisorios.

[Campaña en Pages](https://facundocapello-blip.github.io/margoush-3d/3d/?historia=video) · [Guion de Flow](../cine/guiones/videos_flow.md) · [Flujo de campaña](../3d/js/campaign_flow.js) · [Reproductor](../3d/js/video_cine.js) · [Plan de V6](superpowers/plans/2026-12-10-historia-en-video.md#tarea-7-v6-final-en-dos-versiones)

## Decisión por video

Los tiempos corresponden al MP4 publicado. Para ver cada corte aisladamente, usar `?probar=video-<id>&historia=video`. Ambos finales usan `video-final` y se eligen desde la portada.

| Video y versión | Transición | Hallazgo y evidencia reproducible | Gravedad | Decisión y arreglo mínimo |
|---|---|---|---|---|
| [V1 · intro](../3d/assets/cine/intro.mp4), Flow `3903378`, 21,0 s | Jugar → Caminito → Hangar VIP → Chaky | `00:00–00:07` se ven «KIESCO» y «PARRIILA». `00:08–00:13` cambia el parecido de los padres. En `00:20` Margot sigue en el cochecito. Al comenzar el duelo está sentada entre los rivales. El vestuario disco y el hangar sí empalman con la arena. | Media en el empalme y baja en arte | **Conservar.** Si se retoca la entrada de Chaky, aclarar que bajó a Margot del cochecito. El montaje ya quitó la segunda bebé documentada en la fuente. |
| [V2 · post_chaky](../3d/assets/cine/post_chaky.mp4), Flow `6e39d8c`, 13,4 s | KO de Chaky → Cepi y BYD → ¡Otra, Margot! → pádel | En `00:05.35` Cepi entra al BYD con Margot y el cochecito todavía afuera. En `00:07.12` hay un ocupante en el auto y Cepi está en cancha. Desde `00:08–00:09`, Margot asoma dentro del auto. La arena retoma el Punto de Oro y atribuye al jugador el choque mostrado en el video. | Alta | **Regenerar A**, con una carga legible. Recortar B para evitar el plano con el ocupante y conservar el choque y el desafío. Ajustar el reproche inicial de Cepi. |
| [V3 · post_cepi](../3d/assets/cine/post_cepi.mp4), Flow `6e39d8c`, 15,9 s | KO de Cepi → Lale y jet → Le Blé → Torre de medialunas → obrador | En `00:07.65` quedan un jet con escalera y otro en vuelo. El cartel dice «Airpopt». En `00:08–00:15` cambian el parecido de Douge y el vestido de Marine. La manteca y el local enlazan con Lale. La tarjeta del interludio presenta las medialunas. | Media | **Remontar.** Cortar al completar el embarque, usar un puente sonoro a París y acortar el plano de los padres. Conservar la entrada a Le Blé. |
| [V4 · post_lale](../3d/assets/cine/post_lale.mp4), Flow `6e39d8c`, 13,6 s | KO de Lale → campo → Galpón → Crayones → Cuadrá la caja | El cochecito no termina de entrar. En `00:03.71–00:05.34` Pinky corre detrás de su propio auto. El sillón, los billetes y Margot reaparecen juntos en el Galpón desde `00:06`. «Juntá los billetes» se adelanta a la primera interacción, que es dibujar. | Alta | **Regenerar A** con un Pinky, una sola carga y salida clara. Conservar B. Enseñar la fusión de billetes cuando aparece el tablero. |
| [V5 · post_pinky](../3d/assets/cine/post_pinky.mp4), Flow `6e39d8c`, 15,9 s | Victoria en Cuadrá la caja → cheque → HENRIS → Shhh → Facu | El cheque tapa la reacción en `00:06.35`, con escritura generada. En `00:08` el cochecito pasa de Pinky a Facu por corte. HENRIS, la paleta y el gesto del pintor enlazan con la galería. En el combate Margot ya está fuera del cochecito. | Media | **Remontar.** Cortar al ver la reacción y dejar la revelación de la firma en el subtítulo sobre el corte a HENRIS. Aclarar que Facu tiene a Margot. |
| [V6-D · final_douge](../3d/assets/cine/final_douge.mp4), Remotion `c6a93ae`, 7,0 s | KO de Facu → festejo en París → resultado | `00:00–00:07` muestra a Douge y Margot animados sobre una fachada genérica, con pista AAC silenciosa. El juego muestra la foto genérica de respaldo en el resultado. | Alta | **Corregir la integración.** Mostrar la devolución de Margot en HENRIS y el festejo con Douge. Vincular al resultado la foto de esta variante. |
| [V6-M · final_marine](../3d/assets/cine/final_marine.mp4), Remotion `c6a93ae`, 7,0 s | KO de Facu → festejo en París → resultado | `00:00–00:07` selecciona correctamente a Marine y muestra «Margot rentre à la maison !» en FR. Repite la elipsis del rescate, el silencio y la foto genérica. | Alta | **Corregir la integración.** Montaje compartido con Marine levantando a Margot y variaciones de género ES/FR donde corresponda. |

En los originales locales de Flow de V2–V5, los cuadros correspondientes confirman la utilería, las duplicaciones, los carteles y el desenfoque del cheque. Los cambios de parecido apuntan a las referencias y a la generación. Los saltos de acción se agravan en montaje. Los cambios al pasar a la arena y la foto de respaldo son de integración.

Para repetir una verificación visual, por ejemplo la fuga de Pinky:

```powershell
ffmpeg -ss 3.71 -i 3d/assets/cine/post_lale.mp4 -frames:v 1 "$env:TEMP/margoush-v4-3.71.jpg"
```

## Pruebas y límites

- **Reproducción en Pages:** Chromium escritorio 1280×720 y móvil táctil 430×932, con giro a 932×430. Se vieron los MP4 a velocidad normal y se comprobaron los destinos y ambas versiones finales. Se jugaron notas de Chaky con toque. El KO de Chaky y los de Cepi, Lale y Facu fueron dirigidos. En Pinky se preparó el tablero a una fusión de cada meta y se salió por la pantalla real de victoria. Queda pendiente una partida completa sin ayudas.
- **Controles y checkpoint:** Saltar y Passer avanzaron. Escape abre pausa en ambos perfiles y Seguir reinicia el clip. La capa del video tapa el control táctil de pausa. Salir al menú y Continuar conservaron el héroe y entraron en Chaky. El flujo normal guarda el jefe que sigue, incluida la entrada a Facu. Los atajos de prueba no persisten guardado. Continuar va directo al jefe, por lo que se salta video e interludio. Al cerrar V6 se limpia el checkpoint.
- **Recuperación:** se simuló un 503 de V4 en ambos perfiles. Reintentar reprodujo tras retirar el 503. En móvil Passer llevó a Crayones. En consola se vio el 503 intencional y un 404 de `/favicon.ico`, sin excepciones JS observadas en las reproducciones completas. `npm test` dio 234 aprobadas, 0 fallos y 1 omitida por una dependencia local de Python. `node --check` pasó en los JS de `3d/`.
- **Encuadre y sincronía:** imagen 430×242 en vertical y aprox. 764×430 al girar. Los subtítulos observados fueron legibles, con 19 px en móvil vertical y 21,5 px en la muestra horizontal. Se contrastaron momentos del reloj del video con ES/FR. Chromium decodificó el audio tras Jugar. FFmpeg confirmó señal en V1–V5 y silencio en V6-D/V6-M. Quedan para escucha en Safari físico el empalme de sonido, la sincronía con voz si la hay, el desbloqueo con «▶ VER», la vuelta del segundo plano, las áreas seguras y la red móvil. Chromium emulado no equivale a Safari físico.

## Francés para Marine

Revisar todas las entradas `fr` del [directorio de subtítulos](../3d/assets/cine/subs/). Prioridad por clip:

- V1, «Qui ose me défier ?» y «MARGOT : Plus vite, plus vite !» por tono y atribución.
- V2, «dans la BYD» y «Gagne-moi un point en or !».
- V3, «au siège du Blé», incluido el nombre del local.
- V4, «jusqu’à ce que ma caisse soit juste».
- V5, «Pinky n’a jamais réfléchi tout seul…» y «à ma galerie HENRIS».
- V6, «Margot rentre à la maison !» y las futuras variantes `fr_marine`. El reproductor ya admite `es_marine` y `fr_marine`.
- Recuperación, «▶ VOIR» e «Impossible de charger la vidéo.».

## Flujo de producción propuesto

| Tarea | Herramienta y configuración |
|---|---|
| Continuidad, pruebas e integración | Codex GPT-6.2 Sol, medio, con `margoush-qa` y `margoush-gameplay`. Para encuadre y carga, `margoush-visual` y `margoush-perf`. Para implementación y traspaso aprobado, `margoush-dev` y `margoush-handoff`. [OpenAI](https://developers.openai.com/api/docs/guides/model-selection) |
| Análisis de MP4 | Gemini 4 Hydrogen, alto si está disponible, con `margoush-visual`. Confirmar timestamps en el archivo con FFmpeg. Durante la auditoría se usaron Chromium y FFmpeg. [Google AI Studio](https://aistudio.google.com/docs/models/gemini-4-hydrogen) |
| Poses, referencias y fotogramas clave | Nano Banana 3 en Flow con `margoush-art`, 1K nativo, una salida. Usar 2K cuando haga falta detalle. Imágenes a 0 créditos con cupo diario. Comparar parecido y alfa contra Nano Banana 2.1, validado en la tanda anterior. [Cuotas de imágenes](https://support.google.com/flow/answer/16729550?hl=en) |
| Tomas nuevas | Veo 3.1 Lite en Flow, ingredientes, 720p, 16:9, 8 s, ×1. Precio por salida de 5 créditos Ultra o 10 en otros planes. La menor prioridad a 0 depende de elegibilidad. [Modos](https://support.google.com/flow/answer/16352836?hl=en) · [Créditos](https://support.google.com/flow/answer/16526234?hl=en) |
| Edición de un clip o sprites | Omni Flash 1.2 video a video en Flow para continuidad, 720p, 4–8 s, ×1. Hasta 10 s cobra 3 créditos/s a 720p y 1 crédito/s a 360p. Para sprites, el antecedente es 360p, 4 s, ×1 con croma y validación a tamaño de juego. Para iterar en conversación por una sola toma, Gemini con Omni, 16:9, 4–8 s, una salida por turno y resolución según la interfaz. [Edición en Flow](https://support.google.com/labs/answer/16935718?co=GENIE.Platform%3DDesktop) · [Gemini Apps](https://support.google.com/gemini/answer/16126339?hl=en) |

**Comparación pendiente de aprobación:** usar solo V4-A. Mantener las mismas referencias de Pinky, auto rojo y cochecito, ruta de campo, encuadre fijo y acción de cargar a Margot, cerrar el baúl y salir. En Flow, usar modo ingredientes a 720p, 16:9, 8 s con hasta dos intentos ×1 por modelo. Los cuatro intentos suman 58 créditos Ultra estándar o 68 en otros planes, sujetos al costo de la cuenta. Revisar a ciegas parecido, claridad al tamaño de juego, continuidad con V4-B, espera, intentos y puntos por toma aceptada. Aceptar solo si se entiende la carga sin subtítulo, hay un Pinky y una Margot y se preserva la utilería. Cambiar a Omni si resuelve el umbral donde los dos intentos de Veo fallen o si empata en calidad con menor tiempo y costo por toma aceptada. La edición de la toma actual con Omni es una prueba posterior con presupuesto propio.

## Orden para retomar

1. **V6.** Aprobar el guion primero. Partir del KO de Facu en HENRIS. Facu cede y devuelve a Margot, el héroe elegido la levanta, llega la banda con Chaky y todos posan. Remotion con referencias y animaciones vigentes para mantener identidad y escala. Montaje común para Douge y Marine, con el festejo y los textos del héroe elegido. Exportar el cuadro de la foto de cada versión para que el resultado ofrezca la imagen del cierre, incluso si se salta el clip. [Rescate vigente](../3d/js/story.js) · [Resultado y foto](../3d/js/ui.js)
2. **Reparaciones.** Comparar modelos en V4-A, resolver V2-A y remontar V3/V5 con fuentes existentes. Ajustar los subtítulos al corte aprobado y resolver la pausa táctil.
3. **QA y publicación aprobada.** H.264/AAC a 960×540 y máximo 2,5 MB por final. Revisar al menos seis cuadros por variante. Si se toca JS o CSS, ejecutar `node tools/stamp_versions.mjs`. Correr `npm test` y `node tests/e2e/video_cine.e2e.mjs`. Jugar en los dos perfiles Chromium y en iPhone Safari físico con ambos héroes, ES/FR, audio, giro, pausa, reintento, menú, Continuar y foto. Etiquetar con `estable-AAAAMMDD` la base inmediatamente anterior al push, anotar en `PROJECT_STATUS.md` el commit y el `git revert` de la tanda. Mantener el acceso de prueba hasta aprobación del recorrido. Verificar el despliegue de Pages con HTTP 200, hashes de los dos finales y reproducción desde la [URL HTTPS](https://facundocapello-blip.github.io/margoush-3d/3d/?historia=video).
