# Instructivo paso a paso — animaciones de personajes y pantalla de inicio (MARGOUSH 3D)

Para pasar tal cual a Gemini / GPT (Astra). Orden: 0 → 1 → 2 → 3 → 4 → 5. Cada bloque dice QUIÉN lo hace.
Repo: `facundocapello-blip/margoush-3d`, rama `main`. Prueba: https://facundocapello-blip.github.io/margoush-3d/3d/

## 0. Pegá esto primero a la IA (contexto)
> Trabajás en MARGOUSH 3D (juego Three.js sin build, Safari iPhone 15 Pro Max vertical, ES/FR). Antes de tocar nada: `git pull origin main`, leé `AGENTS.md` y las últimas secciones de `PROJECT_STATUS.md`. **Regla obligatoria:** ningún personaje puede ser una imagen estática; todos con animación real. **Sin servicios pagos.** Al terminar cada paso: `node tools/stamp_versions.mjs`, `npm test` (debe dar todo verde), probar en Chromium 430×932 táctil y 1280×720, commit + `git pull --rebase origin main` + `git push origin HEAD:main`, esperar que GitHub Pages despliegue y entregar el link `?probar=…` y cómo deshacer (commit anterior). Antes de hacer algo visual nuevo, mostrar una muestra y esperar el OK de Facu. Anotá lo hecho en `PROJECT_STATUS.md`.

## 1. Facu: generar los videos (Grok o Gemini/Veo, gratis)
Para cada personaje: subí la imagen base (carpeta indicada) y pegá el prompt. Elegí el mejor video de 3-4 s y guardalo como `lale.mp4`, `pinky.mp4`, `chaky.mp4`.
Regla común para los 3 prompts: *«Fondo verde liso #00FF00, cámara fija sin zoom ni movimiento, el personaje entero siempre dentro del cuadro y siempre del mismo tamaño, centrado, loop perfecto de 3 segundos, mismo estilo caricatura 3D del personaje de la imagen, sin texto, sin otros personajes.»*
- **Lale** (base: `3d/assets/arena_lale_skate.webp` + Margot en cochecito rosa): *«El personaje patina hacia atrás en patines en línea empujando el cochecito rosa con la beba Margot; ciclo de patinaje fluido, brazos y piernas se mueven, leve rebote del cochecito.»*
- **Pinky** (base: `3d/assets/arena_pinky_car.webp` + `arena_pinky_wave.webp`): *«Auto rojo visto de atrás avanzando, rebota suave con el camino; el hombre asomado al techo saluda con el brazo; en la luneta trasera se ve a la beba.»*
- **Chaky** (base: ZIP `arte-chaky-espaldas` ya preparado): *«El personaje corre de espaldas a cámara empujando un cochecito rosa; ciclo de carrera con balanceo de hombros y rebote.»*

## 2. IA: videos → cuadros → tira de animación (hacer un personaje por vez)
1. Extraer 8 cuadros parejos del loop: `ffmpeg -i lale.mp4 -vf "fps=8" -frames:v 8 f_%02d.png`.
2. Sacar el fondo verde (rembg o chroma key). Recortar cada cuadro al mismo rectángulo (la caja que contiene todos los cuadros) para **igualar tamaño y el punto de apoyo en el suelo** entre cuadros; si no, el personaje "salta" de tamaño (problema ya visto con un video anterior de Douge).
3. Exportar `3d/assets/chase_lale_run0.webp … chase_lale_run7.webp` (alto ≤ 768 px; el prefijo `chase_` ya se carga y descarga solo, ver `DEFERRED/UNLOADABLE` en `3d/js/assets.js`). Registrarlos en `3d/assets/manifest.json` con el mismo formato que `arena_douge_back_run0` (`file, w, h, frames:1, cols:1, rows:1`).
4. En `3d/js/chase.js`: en el tema (`THEMES.paris` / `campo`) poner `chaserFrames: 8` y, en el bloque de ese tema (buscar `reg('cust_chaser'`), reemplazar el armado de la imagen fija por `for (let f = 0; f < 8; f++) reg('cust_chaser' + f, <canvas con chase_lale_run{f}>)`. El código ya cambia de cuadro a 12 por segundo y le da rebote/balanceo (ver línea con `chaserFrames`). Para Chaky (Caminito) hoy usa 6 cuadros de `chaky_run` visto de costado: reemplazar por los de espaldas.
5. Probar: `?probar=paris`, `?probar=campo`, `?probar=caminito`. Verificar que no cambie de tamaño entre cuadros y que no haya errores de consola.

## 3. Resto de personajes con animación (misma regla)
Auditar y listar cuáles siguen estáticos: jefes en sus arenas (Chaky, Cepi, Lale, Pinky, Facu), Margot en minijuegos y secundarios. Para cada uno: proponer a Facu el video (paso 1) o movimiento por código solo como complemento. No cerrar la tarea mientras quede uno fijo.

## 4. Pantalla de inicio (Facu elige A, B o C)
Maquetas: `docs/inicio-propuestas/inicio-A.png` (póster limpio), `inicio-B.png` (mapa de aventura), `inicio-C.png` (menú con pestañas).
Problemas de la actual: jefes, minijuego, podio, ranking e idioma apilados; el botón ¡JUGAR! tapa a Margot.
Implementar la elegida en `3d/index.html` (`#screen-menu`), `3d/css/game.css`, `3d/js/cover.js`. **No romper** los ids que usa el JS: `btn-play`, `btn-continue`, `continue-where`, `lang-pick`, `boss-jump` (`data-probar`), `cover-podium`, `podium-list`, `btn-ranking`, y el botón de música. Los accesos a jefes y minijuegos (incluido «¡Otra, Margot!») pasan a un lugar secundario (A: «Jefes y minijuegos»; B: nodos del mapa; C: pestañas). Reglas: un solo botón principal, objetivos táctiles ≥ 44 px, respetar `safe-area`, textos en ES y FR (`3d/js/i18n.js`).

## 5. Entrega y prueba en el iPhone
Pasar a Facu: link, qué cambió, cómo deshacer. Facu prueba en Safari físico y avisa: ¿se ve fluido?, ¿los personajes se mueven?, ¿alguna pantalla se traba?
