## 2026-11-28 · Auditoría Sakurai de la calle, P2: corte astral, punto de contacto, golpe 2, armadura, fundido y anticipación (hecho por Claude)
- **Qué cambió** (solo la calle; las arenas no cambian):
  1. **Corte astral del remate** (`fx.js` `finisherFx`, hero.js `landSwing`): ahora sale solo si el remate conecta con algo que no sea armadura, en dorado (preset nuevo `effekseer_astral_slash_gold`, misma hoja que el cian), `worldSize` 2,2, opacidad 0,8 y cortado a 20F (`maxSeconds` nuevo en `skill_fx_three.js` `play`). Antes salía siempre, cian, 3,1 m y 40F encima del KO. El cian sigue en las arenas y el FX Lab.
  2. **Marca de impacto en el punto de contacto** (`enemies.js` `damage`): x −0,3 hacia el héroe y z +0,3 hacia la cámara, en vez del centro del malo.
  3. **Golpe 2 distinto del 1** (`fx.js` `hit` con `combo`; `hero.js` pasa `combo` en el área): aro 0,75 contra 0,6 y +2 chispas (10 contra 12).
  4. **Patovica con armadura** (`enemies.js`): si embiste y el golpe es chico, chispas grises sin aro, sonido sordo nuevo `thud` (`audio.js`), no se aplasta ni vibra y el congelado es de 2F como máximo. El daño sigue entrando.
  5. **Sin fundido al entrar al golpe** (`sprites.js` `SNAP_POSE`): `attack*`, `strike` y `hurt` cortan en seco; el fundido de 80 ms queda para caminar, correr y reposo (solo héroes y malos de la calle, `snapHit`).
  6. **Anticipación de los malos** (`enemies.js` `melee`): en el `windup` suman `offsetX −0,12` y `stretch −0,06` al `lean` 0,18; se reinician al soltar el golpe.
- **Verificación:** `node --check`, `node tools/stamp_versions.mjs`, `npm test` 124/125 (falla solo `check_sprites.py`: sin `scipy` en el contenedor, no es del cambio). e2e nuevo `tests/e2e/p2_calle.e2e.mjs` (18 checks, Chrome 1280×720 y celu 430×932 táctil, sin errores de consola); `golpe_feel`, `attackfx`, `combat` y `skill_fx` siguen OK. Es Chromium emulado, no Safari físico, y no se midió la sensación jugando.
- **Pendiente:** P3 (shake de pasos del patovica, 2.º argumento de `fx.shake`, `sparkMat.clone()` por chispa) y probar P0 + P1 + P2 en iPhone.
- **Rollback:** `git revert <hash de este commit>` (base previa: `8c6a920`).

## 2026-11-28 · Auditoría Sakurai de la calle, P3: pasos del patovica, duración del shake y pool de chispas (hecho por Claude)
- **Qué cambió** (solo la calle; las arenas no cambian):
  1. **Pasos del patovica** (`feedback.js` `HIT_SHAKE.tiny`): la sacudida chica pasa de 0,01 m a 0,02 m vertical, 3F (era imperceptible). Solo la usan esos pasos (`enemies.js`, `fx.shake(0.04)`).
  2. **2.º argumento de `fx.shake`** (`fx.js` → `createHitShake.set(amount, seconds)`): `cine.js` ya lo pasaba (0,15–0,3 s) y se ignoraba; ahora fija la duración del patrón. Las cinemáticas sacuden un poco más de tiempo que antes.
  3. **`sparkMat.clone()` por chispa** (`fx.js`): pool de materiales de chispa (tope 64), se reciclan al apagarse y en `clear()`; menos basura por golpe.
- **Verificación:** `node tools/stamp_versions.mjs`, `npm test` 125/126 (falla solo `check_sprites.py`: sin `scipy`), prueba nueva en `tests/feedback.test.mjs`. e2e en Chromium: `golpe_feel` (Chrome 1280×720 y celu 430×932 táctil, sin errores de consola), `p2_calle`, `attackfx`, `leaks`, `skill_fx`, `combat`. No es Safari físico y no se midió la sensación jugando.
- **Con esto queda cerrada la auditoría de la calle en el código.** Pendiente: probar P0–P3 en iPhone físico y decidir si se siente bien.
- **Rollback:** `git revert <hash de este commit>` (base previa: `0161594`).

## Para retomar en un chat nuevo (Sakurai, calle)
- Hecho y publicado en `feat-3d` (`fca543d`): P0, ajuste anti-lag, P1 y P2 de la auditoría.
- (P3 hecho, ver la entrada anterior.) Falta: (1) probar P0+P1+P2+P3 en iPhone físico y decidir si se siente bien; (2) P3: `fx.shake(0.04)` de los pasos del patovica (`enemies.js` ~152, imperceptible: sacarlo o pasarlo a vertical 0,02 m / 3F), `cine.js` llama `fx.shake(a, b)` pero `fx.js` ignora el 2.º argumento, y `sparkMat.clone()` por chispa en `fx.js` (le toca a `margoush-perf`).
- Otros pendientes sueltos: poses de héroes (golpe de poder y 2.º golpe), hojas > 2048 px a medir en iPhone, regenerar `arena_lale_throw` en Gemini, y los e2e viejos `enemies.e2e` (`setStage`) y `cover.e2e` (línea 39).
- El documento de la auditoría no está en el repo: está en el chat «Auditoría de impacto en Sakurai» (mensaje largo del 28/11 ~11:30). Si hace falta, pedirlo al usuario.
- Para correr los e2e en este tipo de contenedor: Playwright global en `/opt/node22/lib/node_modules/playwright` (enlazarlo en `node_modules/playwright`) y `node_modules/three/build/three.min.js` (three r128; ojo: `npm install` borra el enlace de Playwright, enlazarlo después). `node_modules/` está en `.gitignore`.
- `check_sprites.py` falla sin `scipy` (no es un bug del juego).

## 2026-11-28 · Feeling del golpe (auditoría Sakurai, segunda pasada)
- Hit-stop local: durante el congelado el héroe y el golpeado se paran; el resto de los malos sigue a 0,12× (`FREEZE_WORLD` en `main.js`). Antes se paraba todo el mundo.
- Sonido: cola del golpe acortada para terminar dentro del hit-stop, click agudo para el altavoz del celu, `hitSoft` para Lale (manteca). Flash de KO blanco y luego oscuro.
- Esquive: cooldown 0,7 → 0,55 s y se resetea con «¡JUSTO!». Joystick: zona muerta de profundidad 0,25.
- Inercia corta del héroe (~4F arrancar, ~3F frenar).
- Verificado: `npm test` 125/126 (falla `assets` por falta de `scipy`, ya fallaba); e2e `golpe_feel` y `combat` OK en Chromium emulado (SwiftShader: los ms de cuadro no sirven como medida). `controls`, `enemies`, `gates`, `mobile` fallan igual sin mis cambios. No probado en Safari físico.
- Rollback: `git revert` del commit de esta entrada.

### Cierre de sesión 2026-11-28 · qué falta
- Probar en iPhone real (Safari): hit-stop local con varios malos, sonido del golpe en el altavoz, inercia y esquive. Si el mundo se siente raro durante el hit-stop, ajustar `FREEZE_WORLD` (0,12) en `3d/js/main.js`.
- Confirmar que GitHub Pages desplegó `feat-3d` (https://facundocapello-blip.github.io/margoush-party/); no se verificó desde el contenedor.
- `npm test` 126/126 con `scipy` instalado (pip install scipy). Los e2e `controls`, `enemies`, `gates`, `mobile` y `level` fallan igual sin estos cambios en el contenedor (no investigado: tiempos de espera/entorno); revisar en una máquina con Chrome real.
- Menores sin hacer: popups de daño con DOM por golpe (medir en iPhone con 5 malos), aleatoriedad de chispas con semilla en modo debug, capturas de las 2 pruebas (escritorio 1280×720 y iPhone 430×932) que pide AGENTS.md.

## 2026-11-28 · Douge (tamaño de cabeza), baile de Big Chaky (encuadre, Margot, piso y KO) y Cepi en derrota
- **Qué cambió (respetando todos los FX, partículas y ajustes Sakurai previos):**
  - **Douge (`3d/js/hero.js`):** normalizado `POSE_H.douge` (`idle: 0.96, walk: 1.06, run: 0.85, combo: 0.86, actions: 0.86`) para que la cabeza mantenga el mismo tamaño al estar quieto, caminar, correr y pegar (antes `run: 1.11` la agrandaba ~32 % respecto de `idle` y ~47 % respecto de `walk`).
  - **Baile de Big Chaky (`3d/js/arena.js`, `3d/css/game.css`, `3d/js/cine.js`):**
    - Eliminado el corte horizontal al 62 % de `#arena-ui.dice-mode::before` (ahora viñeta suave a pantalla completa) y ajustado el encuadre en vertical (`zPortrait: 11.4`, `fovPortrait: 58`) y en la intro para que Douge, Margot y Chaky entren completos sin recortes.
    - **Margot en el centro del escenario** (`x = 0, z = STAGE_Z - 0.95`) durante el duelo y al costado interior de Chaky durante la intro (antes quedaba tapada detrás de Chaky y pegada al borde derecho).
    - **Bailarines apoyados en el piso:** pies sobre las baldosas LED (`DANCE_Z`), descuento de `foot`, sombra de contacto más marcada que escala con la altura, ritmo expresado con *squash & stretch* y vaivén desde los pies sin flotar en el aire (salto acotado solo al carril central `●` y `dance_jump`).
    - **Fin del nivel sin tildarse:** oculta el cartel de ronda en KO, mantiene el render animado durante el cierre de cortina, deja a `arena_chaky_dance_ko` arrodillado en el piso sin volcarlo `-66°`, y en `postChaky` (`3d/js/cine.js`) Chaky tiembla en pose `hurt` (sin cochecito duplicado) y sale corriendo hacia la derecha en lugar de quedar congelado.
  - **Cepi en pantalla de derrota (`3d/js/ui.js`, `3d/css/game.css`):** usa `arena_cepi_smash.webp` (alta resolución, ya reparado con `fix_alpha_holes.py`) con clase `.cepi-sprite.cepi-hd` y animación `cepi-rage`, en reemplazo de `cepi_sheet.webp` (baja resolución con halo blanco).
- **Verificación:** `node --check` en los 4 JS editados, `node tools/stamp_versions.mjs`, `npm test` **125/125 en verde** (`0` fallos, `1` omitido: `check_sprites.py` sin `numpy`/`scipy` en la VM). Doble prueba real en **Chromium emulado (no Safari físico)**: escritorio `1280×720` y celular iPhone 15 Pro Max `430×932` táctil jugando calle (quieto/corriendo), intro de Chaky, duelo de baile con flechas/toques en pantalla (`hp: 30 → 28.85`), KO, cinemática `post_chaky` y pantalla de derrota con Cepi HD; `0` errores de consola y capturas revisadas en ambos perfiles.
- **Pendiente:** prueba física en Safari de iPhone 15 Pro Max (encuadre del baile, audio y feeling de la calle).
- **Rollback:** `git revert <hash de este commit>` (base previa en `main`: `3055a31`).

## 2026-11-28 · Regeneración de `douge_run.webp` con la misma proporción cabeza/cuerpo que `douge_idle` y `douge_walk_sheet`
- **Causa raíz:** el sprite anterior `douge_run.webp` tenía una proporción de dibujo distinta (`skull/vis_h = 0,410` contra `0,314` en `douge_idle` y `0,280` en `douge_walk_sheet`), por lo que escalarlo por código solo intercambiaba cabeza grande por cuerpo chico.
- **Qué cambió:**
  - Regenerada la tira completa de 6 cuadros de carrera de Douge (`3d/assets/douge_run.webp`, `1680×400`, `77,3 KB`, `v=f8bff87f`, pies alineados en `foot: 0.985`, sin halos verdes ni restos sueltos) usando `douge_idle.webp` y `douge_walk_sheet.webp` como referencia directa (`skull/vis_h ≈ 0,31`).
  - Actualizado `3d/assets/manifest.json`, `POSE_H.douge` en `3d/js/hero.js` (`idle: 0.96, walk: 0.99, run: 1.00`) y sellado `3d/index.html`. Peso total de `3d/assets/`: `9,2 MB` (`< 10 MB`).
- **Verificación:** `node --check 3d/js/hero.js`, `node tools/stamp_versions.mjs`, `npm test` **125/125 en verde** (1 omitido: `check_sprites.py` sin `numpy`/`scipy`). Doble prueba en **Chromium emulado (no Safari físico)**: escritorio `1280×720` y celular `430×932` táctil comparando `idle` vs `run` (`0` errores de consola, misma cabeza y mismo cuerpo).
- **Rollback:** `git revert <hash de este commit>` (base previa en `main`: `01e1efd`).



## Actualización 2026-11-28 · Atajos a jefes en la portada + nueva música del baile
- Rollback: `a604247`.
- Portada (póster A y portada vieja): fila «JEFES» con 🕺 CHAKY · 🎾 CEPI · 🧈 LALE · 🅿️ PINKY · 🎨 FACU. Cada botón va a elegir héroe y entra directo a la arena (mismo camino que `?probar=<jefe>`, sin recargar ni guardar checkpoint). ¡JUGAR! vuelve a la historia normal. `PROBAR` pasó de `const` a `let` en `main.js`.
- Música del duelo de baile de BIG CHAKY (`disco` en `music.js`): reemplazada por un cachengue (cumbia + dembow) en La menor (Am–F–C–G), estribillo de pluck, bajo 808, güiro y bronces. Sigue sincronizada a la negra de cada ronda (test D-4 OK).
- QA: `npm test` 126/126. Nuevo `tests/e2e/boss_jump.e2e.mjs` (Chrome 1280×720, iPhone 15 Pro Max 430×932 y 932×430 táctil): los 5 atajos entran a su arena con Douge y Marine, sin errores de consola. `probar.e2e` y `chaky_dice.e2e` OK. Chromium emulado, no Safari físico.
- Ya fallaban antes de este cambio (probado sobre `a604247`): `cover.e2e` (espera la persecución tras la intro, ya no existe ahí) e `idioma.e2e` (texto «⚡ POUVOIR PRÊT !» del HUD).
- Chequeo rápido (capturas): en horizontal la frase de Pinky y de Facu cae encima de la cabeza del jefe y a Facu casi no se lo ve detrás del cartel de fase; en vertical el «¡VIDA EXTRA!» del baile queda apenas cortado a la izquierda.

## Actualización 2026-11-28 · Música del baile: «disco de terror» ochentoso
- Rollback: `e8eeb99` (cachengue). Facu no quiso el cachengue; pidió electrónica / hit de los 70-80 tipo Thriller, en chiste. No se copia Thriller (derechos): tema propio con esa onda en Fa# menor: bombo en negras, redoblante «gated», bajo de sinte en octavas, hook de sinte, bronces y un «uuuuh» de theremin cada vuelta. Sigue sincronizado a la negra de cada ronda.
- QA: `npm test` 126/126, `chaky_dice.e2e` OK, baile en 430×932 y 932×430 con la música `disco` sonando y sin errores (Chromium emulado, no Safari físico).

## Actualización 2026-11-28 · Contraseña para la pelea con Facu
- Rollback: el commit anterior de este día («Música del baile: disco de terror…»).
- El atajo 🎨 FACU de la portada y los links `?probar=facu*` piden contraseña en una ventanita del juego (ES/FR) antes de entrar. La contraseña la tiene solo Facu y no está en el repo: en el código queda solo un hash (`PASS_HASH` en `main.js`). Es un candado de juego: alguien que lea el código podría saltearlo. Una vez puesta, no se vuelve a pedir hasta recargar. La historia normal no cambia.
- `boss_jump.e2e` necesita la variable `MARGOUSH_FACU_PASS` (pedírsela a Facu).
- QA: `npm test` 126/126; `boss_jump.e2e` (escritorio + iPhone parado/acostado): pide contraseña, con la incorrecta no entra, con la correcta sigue; `?probar=facu` también la pide y Cancelar no deja entrar. Sin errores de consola. Chromium emulado, no Safari físico.

## Actualización 2026-11-28 · 3 propuestas nuevas de portada (para elegir)
- Facu no quiere más la portada A. Se sumaron como opciones, sin cambiar la portada por defecto: `?portada=d` (fichín de los 80, con los jefes como elección de rival), `?portada=e` (placa roja «URGENTE: SECUESTRARON A MARGOT» con zócalo que corre) y `?portada=f` (flyer «MARGOUSH PARTY» con los jefes como line-up). Las tres mantienen ¡JUGAR!, idioma, podio, ranking, continuar y los atajos a jefes (Facu con contraseña). Fuentes nuevas de Google: Press Start 2P y Monoton.
- QA: Chromium emulado 430×932 y 932×430, sin errores de consola; el atajo a Cepi entra a su arena en las tres. En las capturas de prueba las fuentes de Google no cargan (el arnés corta internet); en el sitio sí.

## 2026-11-28 · Ronda de diversión en la calle (auditoría Sakurai)
- Malos: **devolver el tiro** (golpear la medialuna/pelota de mozo o Cepi cuando baja la manda de vuelta, 2 de daño al que la tiró y a los que estén en el punto de caída, «¡DEVUELTA!»); **punto débil** (tras la embestida del patovica, el mareo del delivery y el bombazo del bombo quedan agotados, 💫 y destellan: el siguiente golpe vale doble). Constantes `WEAK` y `REFLECT` en `3d/js/enemies.js`.
- Cosas para hacer: **12 tachos** rompibles en la calle (`BINS` en `3d/js/props.js`, 2 golpes, sueltan monedas; 4 de ellos una cerveza) y bonus **✨ ¡LIMPIO! +300** al despejar un tramo sin recibir daño (`updateZones` en `3d/js/main.js`).
- Verificado: `tests/e2e/diversion.e2e.mjs` en Chromium emulado, escritorio 1280×720 y iPhone 15 Pro Max 430×932 táctil, sin errores de consola; capturas en `tests/e2e/out/`. `npm test` 125/126 (falla `assets` por falta de `scipy`, ya fallaba). No probado en Safari físico.
- Pendiente de afinar jugando: si 300 de «LIMPIO» o el doble de daño desbalancean el puntaje (rangos S/A/B en `score.js`); ventana de devolver tiro (`REFLECT.from`, alcance +1,6 m en `hitArea`); si las 4 cervezas de tachos regalan demasiada vida.
- Rollback: `git revert` del commit de esta entrada.

## 2026-11-28 · Portada ilustrada (G) + pulido visual de la auditoría estética
- **Portada nueva por defecto (`?portada=g`)**: el póster que mandó Facu (`3d/assets/portada_poster.webp`, 896×1200, 139 KB). El ¡JUGAR! y la pastilla ES|FR dibujados tienen botones reales encima (`#btn-play` transparente con brillo que late; en francés se pinta encima «JOUER !»). Debajo (parado) o al costado (acostado): continuar, podio, ranking y atajos a jefes. Fondo: el mismo póster desenfocado. Las portadas anteriores siguen en `?portada=a|b|c|d|e|f|vieja`. Límite: el subtítulo «El rescate de Margot» está dibujado en español.
- **Bonus del BYD**: acostado, la «CARGA DEL BYD» pasa a la izquierda debajo de la ficha del héroe (antes se apilaba con la barra de Cepi y el objetivo en el centro, tapando los carteles).
- **Francia**: adoquines a escala (≈21×10 cm; antes 44×23 cm y parecía una pared acostada), juntas menos negras; vereda con losas de piedra (antes una franja lisa casi blanca).
- **Tachos**: tacho porteño verde dibujado (antes el emoji 🗑️, que en Chrome/Android es una papelera de oficina celeste y en iPhone otra cosa); con el primer golpe queda abollado y torcido.
- QA (Chromium emulado, no Safari físico): portada en 1280×720, 430×932, 932×430, 390×844 y 320×568 (ES y FR, ¡JUGAR! lleva a elegir héroe); bonus BYD en 3 tamaños; Francia y tacho jugando con teclado (escritorio) y con los botones táctiles (iPhone 430×932). Sin errores de consola. `npm test` 125/126 (falla `assets` por falta de `scipy`, ya fallaba). `diversion.e2e` falla en celu en «devolver la medialuna» también sin estos cambios (tiempos del emulador).
- Pendiente de la auditoría (necesita arte o decisión): BIG CHAKY con 3 proporciones distintas (calle/secuestro/baile), cuadros de preparación del combo, caminatas de Chaky/Pinky en más resolución, enemigos viejos (secuaz, patovica, bombo, delivery, mozo), poses de Chaky dolido en el baile; cámara más cerca en las arenas y menos asfalto en la calle (tocan la jugabilidad: probar en el iPhone antes).
- Rollback: `git revert` del commit de esta entrada.

## 2026-11-28 · Cámara: personajes más grandes en la calle y en las arenas (celu acostado / compu)
- **Calle** (`3d/js/main.js`, constante `LAND`): con el celu acostado y en la compu la cámara está a 10,2 m (antes 11,5), mira un poco más arriba y más atrás (`zOff −0,55`, `y 1,25`) y sigue un poco menos la profundidad del héroe. Personajes ~15 % más grandes, carteles fileteados enteros y menos asfalto vacío abajo. Parado no cambia.
- **Arenas de espalda** (Cepi, Lale, Pinky, Facu): lente horizontal de 64° → 52° (`CAM.fov` en cada `arena_*.js`): jefe y héroe ~30 % más grandes. Parado (`fovPortrait 70`) no cambia. El duelo de baile de Chaky no se tocó.
- QA (Chromium emulado, no Safari físico): calle con el héroe en los dos bordes de la franja (z ±3,6) en 1280×720, 932×430 y 430×932; las 3 arenas en 1280×720, 932×430 y 430×932, y el héroe llevado a las 4 esquinas con teclado: siempre en cuadro (en 932×430 a la derecha queda cerca del botón ESQUIVE pero visible). Sin errores de consola. `npm test` 125/126 (falla `assets` por `scipy`, ya fallaba); e2e `probar`, `combat`, `layout`, `golpe_feel`, `walk`, `cepi_pinky`, `etapa_d` OK; `level1_look` falla en banderines igual que sin el cambio.
- Para afinar en el iPhone: `LAND` (dist/zOff/y) en `main.js` y `fov` de cada arena.
- Rollback: `git revert` del commit de esta entrada.

## Actualización 2026-11-29 · Margot protagonista
- Remate de Margot también contra BIG CHAKY (ronda 3: chupete a la bola de espejos, Chaky congelado), Cepi (fase 3: le muerde y pincha la pelota, aturdido 2 s) y Lale (fase 3: mamadera, charco y culazo, enharinado 2 s). Cada uno: botón «¡TOCÁ: MARGOT …!» una sola vez, 6 de daño, +500, voces y FR.
- `margot_finish.js`: kinds `chupete`, `pelota`, `mamadera`; `MARGOT_GAGS` con la pose de cada uno (fallback a `arena_margot_cheer` + objeto en canvas). Poses `arena_margot_ball` y `arena_margot_bottle` y la portada con la Margot nueva quedan pendientes de generar (ZIP de prompts entregado).
- Botón de Margot en 2 líneas en el celular (antes se cortaba con textos largos).
- QA: `npm test` 133/133; e2e `tests/e2e/margot_remates.e2e.mjs` en Chromium 1280×720 y emulación iPhone 15 Pro Max 430×932 táctil: OK, sin errores de consola. No equivale a Safari físico.
- Rollback: `4d376aa`.
- Spec: `docs/superpowers/specs/2026-11-29-margot-protagonista-design.md` · Plan: `docs/superpowers/plans/2026-11-29-margot-protagonista.md`.
- 29/11 (2): portada con la Margot nueva (pelirroja, enojada, mismo lugar) generada en Gemini desde el Chrome de Facu; `portada_poster.webp?v=20261129`. Las poses `arena_margot_ball`/`arena_margot_bottle` no salieron bien en Gemini (rechazo y estilo realista): siguen los dibujos provisorios. Rollback de la portada: `e1b3147`.
- 29/11 (3): portada con la Margot que mandó Facu (pelusa clarita, brazos arriba) montada sobre el póster original; `?v=20261129b`. Rollback: `c748eb6`.
