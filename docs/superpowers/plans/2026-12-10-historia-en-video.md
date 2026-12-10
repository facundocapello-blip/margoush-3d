# La historia contada en video · Plan de implementación

> **Para agentes:** SUB-SKILL REQUERIDA: usar superpowers:subagent-driven-development (recomendado) o superpowers:executing-plans para implementar este plan tarea por tarea. Los pasos usan casillas (`- [ ]`) para el seguimiento.

**Meta:** reemplazar los tramos de calle/persecución y el bonus BYD de la campaña por 6 videos (Remotion) encadenados con los interludios y los jefes existentes.

**Arquitectura:** un proyecto Remotion en `cine/` renderiza MP4 a `3d/assets/cine/`. En el juego, un módulo puro decide el orden de la campaña (`campaign_flow.js`) y otro reproduce los videos con subtítulos ES/FR en HTML (`video_cine.js`). El flujo nuevo entra detrás de `?historia=video` hasta que Facu aprueba los 6 videos; recién entonces pasa a ser el flujo por defecto y se borra lo viejo.

**Tecnología:** Three.js r128 sin build (`3d/`), módulos ES, `node --test`, Playwright (e2e), Remotion 4 + React (solo en `cine/`, no se publica su código, solo los MP4).

**Spec:** `docs/superpowers/specs/2026-12-09-historia-en-video-design.md`

## Restricciones globales

- Destino real: Safari en iPhone 15 Pro Max. Las pruebas en Chromium emulado se informan como tales, nunca como Safari físico.
- Peso total de `3d/assets` < 25 MB (`tests/assets.test.mjs`, incluye subcarpetas); carga inicial < 5,5 MB. Cada video ≤ 2,5 MB; duración 20–40 s.
- Formato: MP4 H.264 + AAC, `playsinline`. Videos en `3d/assets/cine/<id>.mp4`; V6 en `final_douge.mp4` y `final_marine.mp4`.
- Subtítulos fuera del video: `3d/assets/cine/subs/<id>.json`, todos los textos en `es` y `fr`. Con Marine, femenino («mamá», «campeona»).
- Audio solo después de un gesto (toque en JUGAR). El silencio del juego (`audio.muted`) silencia el video. La música del juego se pausa (`audio.pauseMusic()`) mientras corre el video y se reanuda al terminar.
- Ningún personaje quieto: en los videos todo personaje usa su tira de cuadros (`manifest.json`: `cols`, `rows`, `frames`) o sus cuadros sueltos `*_a0..N` / `*0..N`.
- Margot nunca llora. Historia vigente: `docs/PLAN_TRABAJO.md` § «Historia vigente».
- Reglas de `AGENTS.md` en cada tarea que toque `3d/`: `node --check` de cada JS tocado, `node tools/stamp_versions.mjs`, `npm test`, prueba en Chromium 1280×720 y 430×932 táctil, sección nueva en `PROJECT_STATUS.md` con rollback, push a `main`, link de prueba.
- Sin servicios pagos. Arte faltante se pide a Facu (ZIP), no se inventa.

## Foco de revisión

1. **Safari bloquea el audio del video** tras ganar a un jefe sin toque nuevo → aparece la tarjeta «▶ VER»; nunca una pantalla negra muda. (Prueba en Tarea 2, e2e con `play()` rechazado en Tarea 4.)
2. **El video no carga** (red lenta, 404) → a los 8 s se ofrece Reintentar / Saltar / Volver al menú, igual que los interludios. (Tareas 2 y 4.)
3. **El jugador sale al menú o pausa a mitad de video** → el video se detiene y se libera; Continuar arranca en el jefe siguiente. (Tarea 4.)
4. **Partida guardada con un checkpoint viejo** (`calle`, `acto2`, `byd`, `acto3`, `francia`, `acto4`) → entra directo al jefe siguiente sin repetir video. (Tarea 1.)
5. **Idioma FR o héroe Marine** → subtítulos en francés completos, V6 con Marine en la foto. (Tareas 2, 5 y 7.)

---

### Tarea 1: orden de la campaña como tabla pura

*Modelo sugerido: bajo. Esfuerzo: bajo.*

**Archivos:**
- Crear: `3d/js/campaign_flow.js`
- Test: `tests/campaign_flow.test.mjs`

**Interfaces:**
- Produce:
  - `STEPS: Array<{ id: string, kind: 'video'|'interlude'|'boss', video?: string, interlude?: 'cepi'|'lale'|'pinky'|'facu', boss?: 'chaky'|'cepi'|'lale'|'pinky'|'facu' }>`, en este orden:
    `video:intro → boss:chaky → video:post_chaky → interlude:cepi → boss:cepi → video:post_cepi → interlude:lale → boss:lale → video:post_lale → interlude:pinky → boss:pinky → video:post_pinky → interlude:facu → boss:facu → video:final`
    (los `id` son `'<kind>:<nombre>'`, p. ej. `'video:intro'`, `'boss:chaky'`). Cuadrá la caja sigue dentro de `boss:pinky`, como hoy.
  - `nextStep(id: string): string | null` (null después de `video:final`).
  - `checkpointStep(cpId: string): string` — `chaky`/`boss`/`calle`→`'boss:chaky'`; `cepi`/`acto2`/`byd`→`'boss:cepi'`; `lale`/`acto3`/`francia`→`'boss:lale'`; `pinky`/`acto4`→`'boss:pinky'`; `facu`→`'boss:facu'`; desconocido→`'video:intro'`.
  - `videoFile(video: string, heroId: 'douge'|'marine'): string` — `'cine/final_<heroId>.mp4'` para `final`, si no `'cine/<video>.mp4'`.

- [ ] **Paso 1: escribir el test que falla** — `tests/campaign_flow.test.mjs` con:
  - `nextStep('video:intro') === 'boss:chaky'`, `nextStep('boss:chaky') === 'video:post_chaky'`, `nextStep('video:post_chaky') === 'interlude:cepi'`, `nextStep('video:final') === null`.
  - Recorrer desde `'video:intro'` con `nextStep` da exactamente 15 pasos y 6 videos.
  - `checkpointStep` para los 12 ids de arriba más `'xyz'`.
  - `videoFile('final','marine') === 'cine/final_marine.mp4'`, `videoFile('post_cepi','douge') === 'cine/post_cepi.mp4'`.
- [ ] **Paso 2:** `node --test tests/campaign_flow.test.mjs` → FALLA (módulo inexistente).
- [ ] **Paso 3:** implementar `3d/js/campaign_flow.js` (sin dependencias, sin DOM).
- [ ] **Paso 4:** `node --test tests/campaign_flow.test.mjs` → PASA; `node tools/stamp_versions.mjs && npm test` → todo verde.
- [ ] **Paso 5: commit** `feat(cine): orden de la campaña con videos (tabla pura)`. Sin push todavía (no cambia el juego).

---

### Tarea 2: reproductor de video con subtítulos y recuperación

*Modelo sugerido: medio. Esfuerzo: medio.*

**Archivos:**
- Crear: `3d/js/video_cine.js`
- Modificar: `3d/css/game.css` (después del bloque «Escenas animadas», ~línea 480)
- Modificar: `3d/js/i18n.js` (textos nuevos: `'▶ VER'`, `'No se pudo cargar el video.'`; los demás ya existen: `'Reintentar'`, `'Saltar'`, `'Volver al menú'`, `'SALTAR ⏭'`)
- Test: `tests/video_cine.test.mjs`

**Interfaces:**
- Consume: `videoFile` (Tarea 1); `audio.muted`, `audio.pauseMusic()`, `audio.resumeMusic()` (`3d/js/audio.js`); `tr`, `getLang` (`3d/js/i18n.js`).
- Produce:
  - `subtitleAt(cues: Array<{t0:number,t1:number,es:string,fr:string,es_marine?:string,fr_marine?:string}>, t: number, lang: 'es'|'fr', heroId?: string): string` — texto de la cue con `t0 <= t < t1` (prefiere `<lang>_marine` si `heroId === 'marine'` y existe), o `''`.
  - `createVideoCine({ root: HTMLElement, audio, base = 'assets/' })` → `{ unlock(): void, play(video: string, heroId: string, handlers: { onEnd(): void, onMenu(): void }): void, stop(): void, get playing(): boolean }`.
    - Un único `<video playsinline preload="auto">` reutilizado. `unlock()` se llama dentro del toque en JUGAR: hace `play()` + `pause()` del elemento para dejarlo habilitado en Safari.
    - `play` baja `subs/<video>.json`, carga `videoFile(...)`, pausa la música, aplica `muted = audio.muted`, muestra franjas, subtítulo y SALTAR. Si `el.play()` rechaza, muestra un botón «▶ VER» que reintenta `play()` desde ese toque.
    - Saltar (toque en pantalla o botón) y `ended` → `stop()` + `onEnd()`. Si no hubo `canplay` a los 8000 ms → panel con Reintentar / Saltar (→ `onEnd`) / Volver al menú (→ `onMenu`), mismas clases que `mountMinigame` (`big-btn`, `ghost-btn`, `interlude-recovery-actions`).
    - `stop()` pausa, vacía `src`, oculta la capa y llama `audio.resumeMusic()`.

- [ ] **Paso 1: tests que fallan** en `tests/video_cine.test.mjs`:
  - `subtitleAt([{t0:0,t1:2,es:'Hola',fr:'Salut'}], 1, 'fr') === 'Salut'`; con `t = 2` → `''`.
  - Con un DOM falso mínimo (objetos con `classList`, `addEventListener`, `play` que devuelve `Promise.reject()`), `play('intro', 'douge', …)` deja visible un botón con texto `'▶ VER'`.
  - Con `audio.muted = true`, el elemento queda `muted === true`; `audio.pauseMusic` se llamó una vez y `stop()` llama `audio.resumeMusic` una vez.
  - Sin `canplay` tras 8000 ms (temporizadores falsos de `node:test` `mock.timers`): existen los tres botones; «Saltar» llama `onEnd` una vez.
- [ ] **Paso 2:** `node --test tests/video_cine.test.mjs` → FALLA.
- [ ] **Paso 3:** implementar `video_cine.js`, CSS (`#video-cine` a pantalla completa, `object-fit: contain`, fondo `#0b0712`, z-index 30; reusar `.cine-bar`, `.cine-sub`, `.cine-skip`) y los dos textos en `i18n.js` con su francés (`'▶ VOIR'`, `'Impossible de charger la vidéo.'`).
- [ ] **Paso 4:** `node --test tests/video_cine.test.mjs` → PASA; `node --check 3d/js/video_cine.js 3d/js/i18n.js`; `node tools/stamp_versions.mjs && npm test` → verde (incluye el test de claves i18n repetidas).
- [ ] **Paso 5: commit** `feat(cine): reproductor de video con subtítulos ES/FR y recuperación`. Sin push todavía.

---

### Tarea 3: proyecto Remotion con el molde y 6 videos provisorios

*Modelo sugerido: medio. Esfuerzo: medio.*

**Archivos:**
- Crear: `cine/package.json`, `cine/remotion.config.ts`, `cine/src/index.ts`, `cine/src/Root.tsx`
- Crear: `cine/src/molde/` — `Franjas.tsx`, `Fondo.tsx`, `Actor.tsx`, `Rotulo.tsx`, `manifest.ts`
- Crear: `cine/src/videos/` — `Intro.tsx`, `PostChaky.tsx`, `PostCepi.tsx`, `PostLale.tsx`, `PostPinky.tsx`, `Final.tsx`
- Crear: `cine/render.mjs`
- Crear: `3d/assets/cine/subs/{intro,post_chaky,post_cepi,post_lale,post_pinky,final}.json`
- Modificar: `.gitignore` (`cine/node_modules/`, `cine/out/`)
- Test: `tests/cine_assets.test.mjs`

**Interfaces:**
- Consume: `3d/assets/manifest.json` (formato `{ file, w, h, frames, cols, rows }`).
- Produce:
  - Composiciones Remotion con ids `intro`, `post_chaky`, `post_cepi`, `post_lale`, `post_pinky`, `final_douge`, `final_marine`; 1280×720, 30 fps.
  - `<Actor sprite="douge_run" fps={12} x y height flip />`: lee `manifest.ts` (que importa el JSON de `3d/assets/manifest.json`) y recorta el cuadro `Math.floor(frame * fps / 30) % frames` de la tira (`cols`×`rows`); también acepta `frames={['chase_chaky_run0', …]}` para cuadros sueltos.
  - `<Fondo src="chase_ba_fondo" paneo={[x0, x1]} zoom={[z0, z1]} />`, `<Franjas />`, `<Rotulo texto="Buenos Aires" />` (sin texto de diálogo: los diálogos van en los subs JSON).
  - `node cine/render.mjs [id...]` renderiza a `3d/assets/cine/<id>.mp4` (H.264, `crf` que deje cada video ≤ 2,5 MB, audio AAC).
  - Formato de subs: `{ "cues": [{ "t0": 0.5, "t1": 3.2, "es": "…", "fr": "…" }] }`.

- [ ] **Paso 1: test que falla** `tests/cine_assets.test.mjs`:
  - Existen los 7 MP4 (`intro`, `post_chaky`, `post_cepi`, `post_lale`, `post_pinky`, `final_douge`, `final_marine`) y cada uno pesa ≤ 2 500 000 bytes.
  - Existen los 6 JSON de subs; cada cue tiene `t0 < t1`, `es` y `fr` no vacíos, y las cues no se pisan.
- [ ] **Paso 2:** `node --test tests/cine_assets.test.mjs` → FALLA.
- [ ] **Paso 3:** crear el proyecto con `remotion.config.ts` usando `Config.setPublicDir('../3d/assets')`. Si la descarga del navegador de Remotion está bloqueada, `Config.setBrowserExecutable('/opt/pw-browsers/chromium')`. Instalar con `cd cine && npm install`.
- [ ] **Paso 4:** armar el molde y los 6 videos **provisorios**: 6–8 s cada uno, fondo del lugar + el personaje principal corriendo con su tira + rótulo del lugar. Subs provisorios de una cue por video, en ES y FR. Renderizar los 7.
- [ ] **Paso 5:** `node --test tests/cine_assets.test.mjs` → PASA; `npm test` → verde (peso total < 25 MB). Mirar un cuadro de cada video (`npx remotion still`) y comprobar que ningún personaje está quieto.
- [ ] **Paso 6: commit** `feat(cine): proyecto Remotion con molde y videos provisorios`. Sin push todavía.

---

### Tarea 4: campaña con videos detrás de `?historia=video`

*Modelo sugerido: fuerte. Esfuerzo: alto (es la tarea que toca el flujo de `main.js`).*

**Archivos:**
- Modificar: `3d/js/main.js` — `endIntro` (~466), `startChaseRun` (~489), `chaseCaught` (~503), `bydDone`, `playMiniScene` (~623), `onWin` de las 5 arenas (~1395–1440), `openCuadraCaja` (~609), `resumeAt` (~353), el tap de JUGAR (`launchWithHero`, ~1497), `QUICK_TESTS` (~1052)
- Test: `tests/campaign-continuity.test.mjs` (agregar casos), `tests/e2e/video_cine.e2e.mjs` (nuevo)

**Interfaces:**
- Consume: `STEPS`, `nextStep`, `checkpointStep`, `videoFile` (Tarea 1); `createVideoCine` (Tarea 2); los MP4 y subs (Tarea 3); `openInterlude(boss, done)`, `spawnBoss`, `spawnCepi`, `spawnLale`, `spawnPinky`, `spawnFacu`, `saveCheckpoint`, `game.goMenu` (existentes).
- Produce:
  - `const VIDEO_FLOW` = `true` si la URL tiene `historia=video` (o `localStorage['margoush3d_historia'] === 'video'`), si no `false`. Con `false` el juego hace exactamente lo de hoy.
  - `runStep(id: string): void` en `main.js`: `video:*` → guarda checkpoint del jefe siguiente (`saveCheckpoint(<boss>)`) y llama `videoCine.play(video, game.heroId, { onEnd: () => runStep(nextStep(id)), onMenu: game.goMenu })`; `interlude:<b>` → `openInterlude(b, hp => runStep(nextStep(id)) con ese hp)`; `boss:<b>` → `spawn…` del jefe. El `onWin` de cada arena, con `VIDEO_FLOW`, llama `runStep(nextStep('boss:<b>'))`; `video:final` termina en el rescate/resultado actual.
  - `?probar=video-<id>` reproduce solo ese video (y al terminar, el paso siguiente).

- [ ] **Paso 1: tests que fallan** en `tests/campaign-continuity.test.mjs` (mismo estilo `runInNewContext` que los tests existentes):
  - Con `VIDEO_FLOW = true`, `runStep('video:post_chaky')` guarda el checkpoint `'cepi'` y, al llamar `onEnd`, abre `openInterlude('cepi', …)`; nunca llama `startChaseRun` ni `startBydLevel`.
  - Con `VIDEO_FLOW = true`, `resumeAt({ id: 'byd', … })` termina en `spawnCepi` sin reproducir video.
  - Con `VIDEO_FLOW = false`, el test existente «la intro de Marine termina en la persecución del Acto 1» sigue pasando sin cambios.
- [ ] **Paso 2:** `npm test` → los nuevos FALLAN.
- [ ] **Paso 3:** implementar. `videoCine.unlock()` dentro del handler del toque en JUGAR. Salir al menú o pausar durante un video llama `videoCine.stop()`.
- [ ] **Paso 4:** `node --check 3d/js/main.js && node tools/stamp_versions.mjs && npm test` → verde.
- [ ] **Paso 5: e2e** `tests/e2e/video_cine.e2e.mjs` (base: `tests/e2e/golpe_feel.e2e.mjs`), en 1280×720 y 430×932 táctil, con `?historia=video`:
  - JUGAR → aparece `#video-cine video` reproduciendo; SALTAR → arena de Chaky.
  - `?probar=video-post_chaky&historia=video` → al terminar abre el interludio de ¡Otra, Margot!.
  - Interceptar `cine/intro.mp4` con 503 → a los 8 s aparecen Reintentar/Saltar/Volver al menú; Saltar → arena de Chaky.
  - Forzar `HTMLMediaElement.prototype.play` a rechazar → aparece «▶ VER»; tocarlo reproduce.
  - Con FR: el subtítulo visible es el `fr` del JSON.
  - 0 errores de consola. Guardar capturas en el scratchpad y mirarlas.
- [ ] **Paso 6:** jugar a mano en ambas vistas un tramo completo intro → Chaky → video → interludio de Cepi.
- [ ] **Paso 7: commit, `PROJECT_STATUS.md` (con rollback) y push a `main`.** Link: `…/3d/?historia=video`. Decir que es Chromium emulado. El juego por defecto no cambió.

---

### Tarea 5: V1 (intro) definitivo — punto de control con Facu

*Modelo sugerido: medio para armarlo; fuerte para revisarlo antes de mostrarlo. Esfuerzo: medio.*

**Archivos:**
- Modificar: `cine/src/videos/Intro.tsx`, `3d/assets/cine/subs/intro.json`
- Regenerar: `3d/assets/cine/intro.mp4`

- [ ] **Paso 1:** guion en `cine/guiones/intro.md` a partir de la intro actual (`3d/js/cine.js`, tipo `intro`) y el tramo Caminito: Le Concept con Margot → aparece Big Chaky y se la lleva → persecución por Caminito hasta el hangar VIP de Ezeiza. 20–40 s, cada toma con fondo, actores (tiras existentes), duración y la línea de subtítulo ES/FR. Mostrar al héroe solo en tomas donde sirva para los dos, o como silueta de espaldas (`arena_<héroe>_back_*`) de modo que no dependa de quién se eligió; si hace falta, tomas sin héroe.
- [ ] **Paso 2:** revisar el guion con la skill `sakurai` (ritmo, remate, que se lea sin sonido) y ajustar.
- [ ] **Paso 3:** implementar las tomas sobre el molde y renderizar. `node --test tests/cine_assets.test.mjs` → PASA (≤ 2,5 MB).
- [ ] **Paso 4:** mirar 6 cuadros sueltos (`npx remotion still … --frame=N`) repartidos en el video: ningún personaje quieto, subtítulos sin tapar caras en 430×932.
- [ ] **Paso 5:** `npm test`, e2e de la Tarea 4, commit, `PROJECT_STATUS.md` (con rollback y las frases FR nuevas para que Marine las revise), push a `main`.
- [ ] **Paso 6: FRENAR.** Pasarle a Facu `…/3d/?historia=video` y pedirle que lo mire en su iPhone. No seguir con la Tarea 6 sin su OK sobre el molde (ritmo, estilo, largo). Sus cambios se aplican al molde antes de seguir.

---

### Tarea 6: V2 a V5 definitivos

*Modelo sugerido: bajo o medio (sigue el molde aprobado). Esfuerzo: medio. Un video por commit.*

**Archivos (por video):** `cine/guiones/<id>.md`, `cine/src/videos/<Comp>.tsx`, `3d/assets/cine/subs/<id>.json`, `3d/assets/cine/<id>.mp4`

Contenido de cada uno (spec, tabla de videos):
- `post_chaky`: Cepi agarra a Margot y escapa en el BYD; persecución por Buenos Aires con `chase_cepi_drive0..5` y el auto del héroe; el BYD termina roto (`chase_cepi_dead`); Cepi saca la paleta.
- `post_cepi`: Lale se lleva a Margot a París; persecución hasta la casa central de Le Blé.
- `post_lale`: Pinky (viajó en el jet de Chaky) se queda con Margot; campo francés → galpón/estacionamiento.
- `post_pinky`: el cheque rebota y está firmado por Facu → galería HENRIS.

- [ ] Para cada video: los pasos 1–5 de la Tarea 5 (guion → sakurai → render ≤ 2,5 MB → 6 cuadros revisados → tests, commit, `PROJECT_STATUS.md`, push). Tomas que necesitan arte faltante (Chaky de espaldas con cochecito, Lale patinando de espaldas, Pinky en su auto, idle de Pinky) se resuelven de frente o de costado con lo que hay, y se anota en `docs/ARTE_FALTANTE.md` qué toma mejora cuando llegue el arte.
- [ ] Al terminar los cuatro: armar el ZIP para Facu (carpeta por imagen + `PROMPT.txt`) con el arte faltante y avisarle.

---

### Tarea 7: V6 (final) en dos versiones

*Modelo sugerido: medio. Esfuerzo: medio.*

**Archivos:** `cine/guiones/final.md`, `cine/src/videos/Final.tsx` (recibe `heroId` como prop), `3d/assets/cine/subs/final.json`, `3d/assets/cine/final_{douge,marine}.mp4`

- [ ] **Paso 1:** guion a partir del rescate actual (`3d/js/story.js`: `RESCUE`, `CREW` y sus líneas): Facu se ablanda y devuelve a Margot → entra la banda → foto familiar con todos, Chaky incluido. Margot festeja con `arena_margot_cheer_a0..11`. Héroe ganador con `arena_<héroe>_victory_sheet`.
- [ ] **Paso 2:** subtítulos con femenino cuando el héroe es Marine: si una línea cambia según el héroe, el JSON usa `es_marine` / `fr_marine` y `subtitleAt` los prefiere cuando `heroId === 'marine'`. Ya lo soporta `subtitleAt` (Tarea 2); agregar el caso al test: `subtitleAt([{t0:0,t1:1,es:'campeón',es_marine:'campeona',fr:'champion',fr_marine:'championne'}], 0.5, 'es', 'marine') === 'campeona'`.
- [ ] **Paso 3:** render de las dos versiones (≤ 2,5 MB cada una), 6 cuadros revisados por versión, `npm test`, e2e con Marine en FR, commit, `PROJECT_STATUS.md`, push.

---

### Tarea 8: el flujo con videos pasa a ser el normal y se borra lo viejo

*Modelo sugerido: fuerte para revisar el borrado. Esfuerzo: medio. **Solo con el OK de Facu después de jugar la campaña completa con `?historia=video` en su iPhone.***

**Archivos:** `3d/js/main.js`, `3d/js/chase.js`, `3d/js/bonus.js` (si el bonus no queda como desbloqueable), `3d/js/cine.js` (mini-escenas reemplazadas), `3d/assets/manifest.json`, `3d/assets/chase_*`, tests de persecución/bonus/cine, `README.md`, `AGENTS.md`, `ESTADO.md`.

- [ ] **Commit 1 — flujo por defecto:** `VIDEO_FLOW` pasa a `true` siempre; `?historia=vieja` queda como salida de emergencia durante una semana. Como el puntaje de campaña ahora sale solo de jefes e interludios (spec, decisión 12), se borran los récords locales de campaña guardados por la versión vieja (clave de `localStorage` que use `3d/js/ranking.js` / `score.js` para el mejor puntaje de campaña), con un test que lo compruebe. Tests, e2e, `PROJECT_STATUS.md`, push.
- [ ] **Commit 2 — bonus BYD:** probarlo suelto. Si funciona, pasa a la lista de minijuegos desbloqueables (después de terminar la historia); si no, se borra. Preguntar a Facu antes de borrarlo.
- [ ] **Commit 3 — borrado:** quitar código y arte que ya nadie usa (tramos `caminito`/`byd`/`paris`/`campo`, oleadas de calle, mini-escenas `pre_*`/`post_*` de `cine.js`, `?historia=vieja`) y sus tests. Comprobar con `grep` que ningún nombre borrado sigue referenciado. `npm test`, e2e de todos los jefes (`boss_jump.e2e.mjs`, `video_cine.e2e.mjs`), peso de `3d/assets` antes/después en `PROJECT_STATUS.md`, rollback = `git revert` de este commit.
- [ ] **Commit 4 — documentos:** README (estructura nueva de la campaña), `AGENTS.md` (sacar la mención a tramos de calle, sumar `cine/` y cómo renderizar), bloque «Continuidad» de `ESTADO.md`.
