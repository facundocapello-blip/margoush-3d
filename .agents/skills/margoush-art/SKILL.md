---
name: margoush-art
description: >-
  Preparar y producir arte para MARGOUSH 3D con Google Flow. Usar para revisar
  referencias y prompts, armar packs para Facu, generar imágenes o animaciones
  autorizadas, extraer sprites de clips y montar cinemáticas con subtítulos ES/FR.
---

# MARGOUSH ART · Producción con Google Flow

Leé `AGENTS.md`, el bloque «Continuidad» de `ESTADO.md` y las entradas pertinentes de `PROJECT_STATUS.md`. Revisá el recurso vigente en `3d/assets/` y dónde se usa. Usá referencias del juego para mantener parecido, vestuario, proporciones y estilo Pixar cabezón 3D.

## Antes de generar

- Presentá la escena o animación, las referencias, los archivos finales previstos, sus claves de manifest cuando correspondan y el impacto de peso. Confirmá qué generación e integración autorizó Facu. Para una tanda con puntos, acordá el presupuesto antes de generarla y registrá la configuración y el gasto real. Revisá el costo que muestra Flow para esa cuenta antes de lanzar la tanda. Los modelos, ajustes y costos anotados en el historial describen tandas concretas.
- Si Facu genera o si falta acceso a Flow, entregá un ZIP local con una carpeta por imagen o clip. Incluí las referencias listas para cargar, un `PROMPT.txt`, los ajustes sugeridos y el nombre de archivo esperado al descargar. Si ya hay clips, revisalos antes de presupuestar otra generación. Conservá localmente los originales, los descartes y los ZIP.

## Imágenes, poses y fondos

- Usá Nano Banana en Flow para variantes de pose, props, fondos y tiras dibujadas. Ejemplos del 8/12 en `PROJECT_STATUS.md` con Nano Banana 2.1 a 0 puntos en esa tanda: 9 poses HD de Facu, fondo de Shhh y festejos `4×1` de Douge y Marine.
- Para poses sueltas, fijá encuadre, eje y escala con una referencia vigente. Para tiras pedí celdas iguales, una pose completa por celda y margen para manos, pies y accesorios. Elegí un fondo que contraste con la silueta y el vestuario.
- Recortá, revisá y exportá a WebP. Reutilizá `tools/cut_sheet.py` para hojas, `tools/cut_white.py` para fondos blancos o los importadores `tools/import_art.py` y `tools/import_arena.py` según el destino. Validá dimensiones, anclaje y escala contra los sprites actuales.

## Clips para sprites animados

1. Armá una referencia `16:9` centrada con margen para toda la acción. Usá croma plano verde `#00FF00`, o azul si el personaje o el vehículo llevan verde, como la hiedra del auto de Marine. Pedí cámara fija, sin cortes, zoom ni paneo, iluminación pareja, sin sombra proyectada sobre el croma y un movimiento claro. Para un ciclo pedí un cierre que empalme con el comienzo.
2. Usá como antecedente `Omni 1.2 Flash · 360p · 4 s · x1`, la configuración con la que salieron los vehículos de persecución y los remates de papilla y chupete. Revisá la toma completa y elegí el tramo que conserva la identidad, la silueta y los accesorios. Las acciones de una sola vez, como un remate, se ordenan por el gesto del inicio al impacto y a la reacción.
3. Extraé los cuadros útiles, limpiá el croma y el tinte en los bordes, y calculá un recorte común sobre todos los cuadros. Conservá lienzo, escala y apoyo de pies o ruedas. Usá el formato que ya consume la escena, sea una tira `N×1` o WebP numerados. Las tandas de Flow usaron seis cuadros para vehículos y remates. `scratch/extract_flow_v2.py`, si está en el checkout local, ilustra la extracción y el recorte común. Sus rutas pertenecen a la tanda original.
4. Mirá una hoja de contacto sobre el fondo del juego y reproducí el ciclo en la escena. Buscá halos, agujeros en ropa y accesorios, saltos de escala, recortes y fundidos entre cuadros. Todo personaje necesita animación visible acorde a su acción. Priorizá cuadros reales (habitualmente 4–8) y luego 3D animado. El rebote o balanceo por código complementa una animación existente. Si falta material, entregá el pack para generarlo.

## Cinemáticas de campaña

1. Partí del guion y dividí el video por acciones que se puedan verificar toma por toma. El molde de `cine/guiones/videos_flow.md` usa Veo 3.1 Lite, clips de 8 s en `16:9` y tres referencias por pedido. Combiná referencias de personaje, objeto y lugar. En la intro se agrupó a Douge, Marine y Margot en una referencia familiar. Cuando el grupo produjo padres clonados, el guion dejó como alternativa referencias separadas de Douge y Marine.
2. Pedí continuidad de tamaños, vestuario y utilería, pies en el suelo y Margot alegre. En el prompt indicá que carteles, texto y subtítulos quedan fuera de la generación. Mirá cada clip completo y anotá los cortes exactos. Revisá parecido, escala, personajes duplicados, cochecito y accesorios entre tomas. En V1 se cortó antes de que apareciera una segunda bebé. En V2 y V4 se recortaron tramos que rompían la acción.
3. Montá con FFmpeg y ajustá el sonido de las tomas. Exportá MP4 a `960×540` como los videos publicados y cargá los subtítulos ES/FR en `3d/assets/cine/subs/`, con tiempos ajustados al corte final. El tope por MP4 es 2,5 MB según `tests/cine_assets.test.mjs`. Anotá las frases FR pendientes de revisión por Marine.
4. Verificá la cinemática desde `?probar=video-<id>&historia=video` y su transición en la campaña. Probá reproducción tras un gesto, subtítulos, audio, saltar y volver al menú. Conservá el acceso vigente descrito en `ESTADO.md` hasta que Facu apruebe el cambio de campaña.

## Integración, pruebas y publicación

- Para imágenes y sprites, registrá dimensiones y metadatos de las claves en `3d/assets/manifest.json`. Revisá la carga diferida en `3d/js/assets.js` y que la animación esté conectada a la acción real. Medí peso anterior y posterior. `tests/assets.test.mjs` exige menos de **25 MB** en `3d/assets/` y menos de **5,5 MB** de precarga inicial.
- Si tocaste JS o CSS de `3d/`, corré `node tools/stamp_versions.mjs`. Corré `npm test` y jugá el tramo en Chromium de escritorio `1280×720` y móvil táctil emulado `430×932`. Mirá capturas y consola. El chequeo de alineación de tiras usa NumPy, Pillow y SciPy. Para cinemáticas, usá también `node tests/e2e/video_cine.e2e.mjs`. Registrá por separado cualquier revisión en Safari físico.
- Documentá en `PROJECT_STATUS.md` referencias, configuración, cortes o cuadros elegidos, peso, pruebas y rollback. Actualizá la Continuidad de `ESTADO.md`. Publicá por `main` con la autorización del proyecto, verificá Pages y entregá el enlace HTTPS para probar.
