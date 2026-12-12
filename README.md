# MARGOUSH 3D · El rescate de Margot

- **Jugar ahora (GitHub Pages):** [https://facundocapello-blip.github.io/margoush-3d/3d/](https://facundocapello-blip.github.io/margoush-3d/3d/) (la raíz `/` redirige directo a `/3d/` conservando parámetros como `?probar=`).
- **Código vigente:** rama `main` · carpeta `3d/`.

## Qué incluye
- [¡Otra, Margot!](https://facundocapello-blip.github.io/margoush-3d/3d/otra-margot.html) es el minijuego de ritmo de Le Concept. Repetí las nueve frases de Marine tocando la taza y el plato, o con A y L en el teclado. La partida dura 45 segundos y conserva el récord en el dispositivo.
- **Campaña de cinco actos** con Douge o Marine. Las escenas animadas se pueden saltar. El modo de video se prueba con `?historia=video`.
  - **Acto 1 (Buenos Aires → Aeropuerto):** Intro en *Le Concept* → Caminito a pie → **BIG CHAKY** (duelo de baile disco en escenario con 3 rondas y 3 vidas extra `⭐⭐⭐`).
  - **Acto 2 (Buenos Aires):** Persecución del BYD → bonus *¡Rompé el BYD!* → ¡Otra, Margot! → **Cepi «el Niño»** (Arena de pádel en 3 fases: peloteo/Punto de Oro, duelo de flechita y señuelos de cartón).
  - **Acto 3 (Francia → Obrador de Le Blé):** Persecución en París → Torre de medialunas → **Lale «Mantecoso»** (Arena en 3 fases: manteca + bolsas de harina para enharinarlo, patinada y *«Subí el horno»*).
  - **Acto 4 (Tramo final → Galpón):** Persecución en el campo → Crayones → **Pinky** en *Cuadrá la caja*. La campaña limita la meta a $64. El desafío independiente llega a $256.
  - **Acto 5 (HENRIS):** Shhh… Margot duerme → **Facu** en la galería → rescate y foto familiar.
- **Kit completo de poses y movimientos integrado (Grupos A–F):** caminatas y corridas de 6/8/10 cuadros + poses dedicadas de alta resolución para Big Chaky, Cepi, Lale, Pinky, Douge, Marine y Margot, con carga inteligente bajo demanda por arena.
- **Idiomas:** Español y Francés (`ES` / `FR`).
- **Controles:** Joystick táctil flotante y botones en arco para iPhone (vertical y horizontal) + teclado en escritorio.
- **Checkpoints y vida extra:** Guardado automático por acto y por jefe + segunda oportunidad (`⭐`) en cada combate.

## Importante sobre el ranking
**El ranking es local.** Al ganar o perder una campaña, escribí un apodo y tocá Guardar puntaje. Cada navegador muestra la mejor partida por apodo para el período elegido. Las prácticas quedan fuera. La conexión a Supabase en `3d/js/config.js` sigue vacía.

## Cómo actualizar y probar
Al cambiar archivos de `3d/js/` o `3d/css/`, corré:
```bash
node tools/stamp_versions.mjs
npm test
```
El historial detallado del proyecto está en [PROJECT_STATUS.md](PROJECT_STATUS.md).
