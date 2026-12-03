# Torre de medialunas · Margot suelta y Lale como barra de vida (diseño corto)

Fecha: 2026-12-03 · Tamaño: cambio chico (un archivo de lógica, el HTML y su prueba).

## Por qué
Facu probó la torre: le gusta, pero no entendió **para qué sirve ni cuándo se gana**. Además quiere que **Margot sea la que suelta cada medialuna** (más protagonista) y que **Lale (la manteca) esté más cerca**, porque hoy queda chico y lejos en una esquina.

## Qué cambia (lo que Facu aprobó)
- **Margot arriba**, llevando la medialuna y soltándola al tocar. Sale la soga.
- **Lale pegado a la torre**, grande, con su manteca, reaccionando.
- **Lale tiene barra de vida a la vista.** Cada piso apilado le baja la barra; cada PERFECTA le pega más. Vaciarla antes de que se acabe el tiempo = ganás con «¡Lale KO!». Si no llegás, lo debilitás en proporción.
- Las notas finales y los premios del interludio (S 24 · A 26 · B 28 · C/D/Saltar 30) quedan como están.

## Objetivos / no-objetivos
- Objetivo: que se entienda sin leer nada qué hay que hacer y cuándo se gana.
- No-objetivo: cambiar la jugabilidad del apilado (balanceo, recorte, derrumbes, tiempo de 45 s).
- Anti-objetivo: carteles de instrucciones (Facu no los quiere); la barra y el dibujo tienen que explicarlo solos.

## Alternativas consideradas
- **A. Meta de pisos con estrellas:** simple, pero no conecta con Lale ni con el rescate.
- **B. Lale como barra de vida (elegida por Facu).**

## Mis decisiones (a revisar)
- **Margot arriba** usa la imagen de festejo que ya existe, desplazándose de lado con la medialuna dibujada en código entre sus manos; al soltar, salta. No hay pose «sosteniendo»; si no convence, se pide arte a Gemini.
- **Daño a Lale:** valores en constantes fáciles de ajustar (vida 100; piso apilado y PERFECTA con su peso; el corte resta proporcional a la precisión). Un derrumbe **no** le devuelve vida.
- **KO anticipado:** termina la partida con festejo grande y cuenta para el premio como nota S.
- **Modo suelto** (sin interludio): mismo Lale y misma barra, sin premio del jefe.
- Debe verse en vertical (430×932) y horizontal (932×430) sin tapar la torre ni el HUD.

## Queda para quien construya
Posiciones y tamaños exactos de Margot y Lale, números de daño por piso/PERFECTA, textos ES/FR de la barra y el KO, y ajustar las pruebas (`torre-medialunas.test.mjs`, `torre_medialunas.e2e.mjs`).
