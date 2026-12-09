# MARGOUSH 3D · La historia contada en video — diseño

Fecha: 2026-12-09 · Aprobado en conversación por Facu (brainstorming del 9/12).

## Para qué y por qué

El juego es para reírse en familia: los chicos, el Duque, Marine y la familia francesa de Marine. Se juega la
historia **una vez de punta a punta** (20–30 min), se ve, se comenta; después quedan los minijuegos para repetir
y competir.

Hoy la campaña mezcla ~12 modos de juego y ninguno está terminado del todo. Las partes más flojas son las que
unen a los jefes: los tramos de calle/persecución (Caminito, BYD, París, campo) y el bonus «¡Rompé el BYD!».
Facu: «las peleas en la calle son medio al pedo, lo único que se luce es el escenario»; «la persecución en BYD:
lo mejor es el auto, la jugabilidad es floja».

Decisión: **la historia pasa a contarse con videos** (hechos con Remotion a partir del arte que ya existe) y
cada video desemboca en un interludio de Margot y/o un jefe. Resultado buscado: un juego más corto, más
estructurado y más estable, con los chistes de cada personaje bien a la vista.

## Metas

1. La campaña queda así (V = video, I = interludio de Margot que ya existe, J = jefe que ya existe):
   ```
   Portada → V1 → J Chaky → V2 → I ¡Otra, Margot! → J Cepi → V3 → I Torre → J Lale
          → V4 → I Crayones → J Pinky (+ Cuadrá la caja) → V5 → I Shhh → J Facu → V6 → resultado/foto
   ```
2. Seis videos, uno por traspaso:
   | Video | Reemplaza (hoy) | Qué cuenta |
   |---|---|---|
   | V1 `intro` | intro + tramo Caminito + `pre_chaky` | Domingo en Le Concept, aparece Big Chaky, se lleva a Margot; persecución por Caminito hasta el hangar VIP de Ezeiza |
   | V2 `post_chaky` | `post_chaky` + tramo BYD + bonus BYD + `pre_cepi` | Cepi agarra a Margot y escapa en el BYD; persecución por Buenos Aires (el BYD se luce); el BYD termina roto; Cepi saca la paleta |
   | V3 `post_cepi` | `post_cepi` + tramo París + `pre_lale` | Lale se lleva a Margot a París; persecución hasta la casa central de Le Blé |
   | V4 `post_lale` | `post_lale` + tramo campo + `pre_pinky` | Pinky (viajó en el jet de Chaky) se queda con Margot; campo francés → galpón/estacionamiento |
   | V5 `post_pinky` | `post_pinky` | El cheque rebota y está firmado por Facu → galería HENRIS |
   | V6 `final` | rescate de `story.js` | Facu se ablanda, devuelve a Margot; foto familiar con toda la banda, Chaky incluido |
3. Los guiones salen de la historia vigente (ver `docs/PLAN_TRABAJO.md`, sección «Historia vigente», y las
   mini-escenas actuales de `3d/js/cine.js` / `3d/js/story.js`): mismos hechos y chistes, contados mejor.
   Margot nunca llora: se ríe, tira el chupete, papilla a Pinky, crayones a Facu.
4. Cada video dura 20–40 s, se puede saltar (toque o botón SALTAR, como hoy) y tiene subtítulos ES/FR.

## No-metas

- No se tocan las mecánicas de los 5 jefes ni de los 5 minijuegos/interludios (salvo lo necesario para encadenarlos).
- No hay niveles ni jefes nuevos.
- No hay voces grabadas ni de IA (se mantiene el balbuceo sintetizado y los subtítulos).
- El ranking compartido (Supabase) **no es parte de este proyecto**; se retoma cuando la historia esté cerrada.
- La portada no se rediseña; solo cambia lo que haga falta para que «JUGAR» arranque con V1.

## Anti-metas (si pasa esto, salió mal aunque funcione)

- Un personaje quieto deslizándose en un video. La regla obligatoria de `AGENTS.md` aplica a los videos: todo
  personaje usa sus tiras de cuadros (correr, manejar, festejar, idle de 4 cuadros de los jefes).
- Videos que se sienten como diapositivas: tienen que tener cámara, ritmo y remates (ver skill `sakurai`).
- Que la historia completa pase de ~30 min o que los videos sumados pasen de ~4 min.
- Que un video no cargue y el jugador quede trabado.
- Subtítulos en francés mal escritos (Marine y su familia los van a leer: las frases nuevas en FR se le pasan a
  Marine para revisión, como se hizo en H-2).

## Restricciones

- Destino real: Safari en iPhone 15 Pro Max. Chromium emulado no equivale a Safari físico.
- Peso total de `3d/assets` < 25 MB (test `tests/assets.test.mjs`); carga inicial < 5,5 MB. Los videos cuentan.
  Cada video ≈ 1–2 MB; se baja justo antes de usarse (se precarga el siguiente mientras se juega el jefe).
- Audio solo después de un gesto del usuario (ya lo hay: el toque en JUGAR). El botón de silencio silencia los videos.
- ES/FR en todo. Héroe elegido (Douge o Marine) visible en los videos donde aparece el héroe; con Marine, femenino
  («mamá», «campeona»).
- Three.js r128 sin build en `3d/`; Remotion vive **fuera** de `3d/` y solo se publica el MP4 resultante.
- Sin servicios pagos. Arte faltante: se pide a Facu (ZIP con carpeta por imagen + PROMPT.txt), no se improvisa.
- Reglas de trabajo de `AGENTS.md`: `stamp_versions`, `npm test`, prueba escritorio 1280×720 + móvil 430×932,
  rollback anotado, publicar y entregar link.

## Enfoques considerados

| | Enfoque | A favor | En contra |
|---|---|---|---|
| **A (elegido)** | Todo en video pre-renderizado con Remotion | Lo más estable: no depende del motor 3D en el iPhone; se prueba mirándolo; fácil de dirigir y de rehacer un chiste | Peso (≈ 1–2 MB por video); cambiar algo requiere volver a renderizar |
| B | Mejorar las mini-escenas en el motor (`cine.js`) | Cero peso extra | Sigue atado al 3D, lo que más se rompe; difícil de dirigir con precisión |
| C | Mezcla: video para intro/final, motor para el resto | Menos peso | Dos sistemas para mantener |

Facu eligió A.

## Lo decidido sobre el cómo

1. **Proyecto Remotion** en una carpeta propia en la raíz (`cine/`), con `node_modules` fuera de git. Usa las
   imágenes de `3d/assets/` (y las tiras nuevas de idle de jefes en `scratch/jefes_idle/` una vez optimizadas).
   Un molde común (franjas de cine, fondo con paneo/zoom, actores con tira de cuadros, cortes, temblor de cámara,
   rótulos de lugar) y cada video es una lista de tomas sobre ese molde.
2. **Salida:** MP4 H.264 + AAC (lo más compatible con Safari iPhone) en `3d/assets/cine/<id>.mp4`, con una
   versión por héroe si el héroe aparece (`<id>_douge.mp4`, `<id>_marine.mp4`) **solo si el peso lo permite**;
   si no, el héroe se muestra de forma que sirva para ambos (ver «Queda para el constructor»).
3. **Subtítulos fuera del video:** un JSON por video con tiempos y textos ES/FR, dibujados en HTML encima del
   video. Un solo video sirve para los dos idiomas.
4. **Sonido dentro del video:** música y efectos/balbuceo se mezclan en el render. El juego pausa su música
   mientras corre el video y respeta el silencio.
5. **Reproductor en el juego:** reemplaza `playMiniScene` y los tramos de persecución en el flujo de `3d/js/main.js`
   (`endIntro`, `startChaseRun`, `chaseCaught`, `startBydLevel`, `bydDone`, `enterAct3Street`, `enterAct4Street`,
   `onWin` de cada arena). Video `playsinline`, franjas de cine y botón SALTAR del estilo actual.
   Si el video no carga: reintentar / saltar al siguiente paso (mismo criterio que la recuperación de interludios).
6. **Checkpoints:** uno por jefe (`chaky`, `cepi`, `lale`, `pinky`, `facu`), guardado al empezar el video previo.
   Los checkpoints viejos ya guardados en `localStorage` (`calle`, `acto2`, `byd`, `acto3`, `acto4`, `francia`)
   llevan al video/jefe siguiente más cercano.
7. **Links de prueba:** se agregan `?probar=video-intro`, `video-post_chaky`, … para ver cada video suelto; los
   de jefes siguen igual.
8. **Retiro por etapas:** primero se saca del flujo de la campaña lo reemplazado (tramos de calle/persecución y
   bonus BYD). Recién cuando Facu aprueba los 6 videos jugando la campaña, se borra el código y el arte que quedó
   sin uso (`chase_*`, oleadas de calle, etc.), en un commit aparte con su rollback. El bonus «¡Rompé el BYD!»
   queda entre los desbloqueables solo si funciona bien suelto; si no, se va.
9. **Orden de trabajo:** primero el molde + V1 completo integrado y publicado para que Facu lo vea en su iPhone;
   con su OK, el resto de los videos con el mismo molde.

10. **Héroe en los videos:** V6 (foto familiar) se renderiza en dos versiones, una por héroe; el resto usa una
    sola versión (héroe como capa HTML superpuesta o tomas que no lo necesitan). Hay margen: `3d/assets` pesa 12 MB.
11. **Arte que falta** (Chaky de espaldas con cochecito, Lale patinando de espaldas, Pinky en su auto, idle de
    Pinky): los videos no esperan. Las tomas se arman de frente o de costado con las tiras existentes, y en
    paralelo se le pide el ZIP a Facu; cuando llega, se re-renderiza la toma. *(Decisión de Claude; Facu puede
    pedir lo contrario.)*
12. **Puntaje de la campaña:** queda solo lo que dan jefes e interludios; no se rebalancea. Si hay récords
    locales de campaña guardados, se reinician con la nueva versión. *(Decisión de Claude.)*
13. **Audio en Safari:** se intenta dejar el elemento de video desbloqueado desde el toque en JUGAR. Si en el
    iPhone real no alcanza, se muestra una tarjeta «▶ VER» de un toque antes del video. *(Decisión de Claude.)*
14. **Francés:** cada video se publica con los subtítulos FR en borrador; se corrigen cuando Marine los revisa.
    No se frena la entrega por la revisión. *(Decisión de Claude.)*
15. **Partidas guardadas viejas:** un checkpoint viejo lleva directo al jefe siguiente, sin repetir el video
    (`calle`→Chaky, `acto2`/`byd`→Cepi, `acto3`/`francia`→Lale, `acto4`→Pinky). *(Decisión de Claude.)*

## Queda para el constructor

- Diseño fino de cada toma (encuadres, duración exacta, efectos), dentro de 20–40 s por video.
- Resolución y bitrate del MP4, mientras se vea bien en el iPhone y entre en el presupuesto de peso.
- Cómo mostrar al héroe elegido sin duplicar todos los videos (por ejemplo, tomas donde el héroe va en una capa
  aparte superpuesta en HTML, o tomas que no lo muestran) — elegir lo que mejor respete el peso.
- Qué tests nuevos agregar (al menos: flujo de campaña con videos en `campaign-continuity`, peso de videos,
  subtítulos ES/FR completos por video).
