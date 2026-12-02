# Escena viva · motor reutilizable + ¡Otra, Margot! final

2 de diciembre de 2026 · para aprobación de Facu

## Por qué
¡Otra, Margot! se veía como una portada fija con cambios de foto («tac, tac»). Facu quiere minijuegos dignos de un juego online profesional, con personajes que se muevan, y poder sumar minijuegos nuevos rápido y barato. La prueba `3d/otra-margot-prueba.html` mostró que la animación por capas en código anda y queda en sincro con la música.

## Objetivos
- Un motor de «escena viva» reutilizable por todos los minijuegos 2.5D.
- ¡Otra, Margot! final con ese motor y la pantalla vertical como la maqueta aprobada.
- Cada minijuego nuevo solo aporta fondo, objetos, regla de juego y pocas imágenes.

## No objetivos
- Personajes que caminan o bailan de cuerpo entero (eso pediría 3D o video).
- Cambiar la lógica de ritmo o el puntaje de ¡Otra, Margot!, que ya están bien.
- Ranking online (sigue pendiente aparte).

## Fracaso aunque funcione
- Halo o «fantasma» visible detrás de los personajes.
- Cara de un personaje que cambia entre poses.
- Menos de 60 fps en el iPhone 15 Pro Max o que el sonido se desfase.

## Enfoques considerados
- **A. Capas animadas en código (elegido por Facu).** Movimiento fluido, en sincro, liviano y reutilizable. El costo está en el arte por capas.
- B. Videos de Grok en loop: orgánico pero difícil de sincronizar, pesado y la cara cambia.
- C. 3D con Three.js para los personajes: modelos animables caros y peor resultado visual con lo que hay.

## Diseño
**Motor** `3d/js/escena/` (módulos ES, sin dependencias nuevas):
- `rig.js`: arma la escena con fondo y capas posicionadas en coordenadas de la imagen base (1200×800), con punto de giro por capa. Encuadre que llena la pantalla en vertical y se ajusta en horizontal.
- `moves.js`: movimientos reutilizables con anticipación, contacto y rebote: respirar, cabecear al pulso, mirar hacia algo, golpear, saltar/aplastar objeto, festejar, error («uy»).
- `fx.js`: canvas de efectos: aros, chispas, estrellas, papel picado, «+100», luces que laten y motitas.
- `camera.js`: deriva lenta, golpe en el compás y temblor.
- Movimiento reducido: sin cámara ni idle; se mantienen las señales de turno y contacto.

**¡Otra, Margot! final**
- La lógica actual se mantiene. La escena deja de usar las fotos enteras de poses y usa el motor.
- Pantalla vertical como la maqueta: escena a pantalla completa, taza y plato sobre la mesa como botones táctiles grandes, secuencia flotando encima, puntos y tiempo arriba. En horizontal y escritorio, escena a la izquierda y panel a la derecha como hoy.
- Brazos de Margot con cuchara como capas propias (golpe real a la taza y al plato), brazo de Marine que marca, Duque que levanta la bandeja.
- Taza y plato: se decide en el plan si quedan como recortes animados o pasan a 3D con Three.js. Se elige lo que se vea mejor en el iPhone.

**Arte que genera Facu en Gemini (ZIP de prompts):** fondo de Le Concept sin gente; Marine, Margot y Duque sin fondo en la pose base; brazos aparte (Margot ×2 con cuchara, Marine ×1, Duque con bandeja ×1); Margot cara feliz y cara «uy».

## Forma de trabajo
Opus (yo) dirige, escribe el plan y revisa. Sonnet ejecuta las tareas de código. Haiku hace tareas mecánicas (recortes, versiones, capturas). Cada entrega: 2 pruebas (escritorio 1280×720 y celular 430×932), `npm test`, push a `main` y link directo. La prueba actual se borra cuando sale la versión final.

## Queda a criterio del constructor
Curvas y amplitudes exactas, cantidad de partículas y orden interno de los módulos, siempre validados con capturas.
