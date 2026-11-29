# Margot protagonista — diseño corto (29/11/2026)

## Por qué
Facu siente que Margot perdió protagonismo: hoy solo la rescatan. Quiere que **aparezca y haga algo**.
Prioridad del juego: jugable en iPhone vertical, HUD limpio, chiste bien evidente, sin carteles de instrucciones.

## Enfoques considerados
1. **Remate de Margot en cada jefe** (ELEGIDO por Facu). Extiende el patrón que ya existe con Pinky (papilla) y Facu (crayones) a BIG CHAKY, Cepi y Lale. Arte casi todo existente, encaja con la historia (Margot ya está en cada arena), no carga el HUD.
2. Barra de ayuda de Margot que se llena juntando mamaderas: presencia constante, pero suma HUD.
3. Tramo jugable con Margot gateando: máximo protagonismo, máximo costo de arte y animación.

## Qué se construye
Mismo mecanismo que Pinky/Facu (`margotReady` → aparece el botón de Margot → un toque → remate):

| Jefe | Cuándo se habilita | Qué hace Margot | Efecto |
|---|---|---|---|
| BIG CHAKY (baile) | antes de la ronda 3 | le revolea el chupete a la bola de espejos: la bola se traba, la música hace «rrrrr» y Chaky queda congelado en una pose ridícula | Chaky pierde una vida / la ronda final arranca con ventaja |
| Cepi (pádel) | fase 3 | gatea, le muerde la pelota y la pincha justo antes del remate: «pfffff», Cepi queda mirando la pelota desinflada | aturdido ~2 s + daño grande |
| Lale (manteca) | fase 3 | le revolea la mamadera; Lale patina en la leche y se da un culazo | aturdido ~2 s + daño grande |

- Pinky y Facu quedan como están.
- Siempre gracioso, nunca llorando.
- Cada remate con popup de texto corto y bien visible + sonido.
- Margot aparece con la pose `arena_margot_cheer` y después la del gag.

## Portada
Reemplazar a la Margot vieja (castaña) del póster `assets/portada_poster.webp` por la nueva (pelirroja, pelo cortito, cachetes gorditos, vincha rosa con moño, enterito rosa), **misma pose y lugar**, resto del póster intacto. Facu la genera en Gemini con el ZIP de siempre (póster + referencia `arena_margot_cheer` + PROMPT.txt).

## Arte
- **Reuso:** `arena_margot_cheer` y `arena_margot_pacifier`, y el chupete para Chaky.
- **Nuevo, que pido a Facu en el mismo ZIP de la portada:** Margot mordiendo la pelota de pádel y Margot revoleando la mamadera.
- **Mientras tanto:** fallback a `arena_margot_cheer` + objeto dibujado en canvas (como la papilla), así se puede probar antes del arte.

## Decisiones mías (corregibles)
- Momento de cada remate: ronda 3 / fase 3, igual que Pinky.
- Daño equivalente al remate de Pinky, ajustado a la vida de cada jefe.

## Fuera de alcance
- Nuevos botones fijos en el HUD.
- Tramo jugable con Margot.
- Cambios a Pinky y Facu.

## Pruebas
- Tests de lógica de cada arena (`npm test`).
- Links `?probar=chaky`, `?probar=cepi`, `?probar=lale`.
