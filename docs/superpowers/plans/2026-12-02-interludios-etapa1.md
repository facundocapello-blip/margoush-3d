# Plan · Interludios etapa 1 (Cepi + Lale) · 2026-12-02

Diseño: `docs/superpowers/specs/2026-12-02-mientras-tanto-margot-design.md`. Premio: S→24, A→26, B→28, C/D/salteado→30 (la tabla manda; el «21» de «Cómo se prueba» es una errata).

Contrato común (iframe → campaña): `parent.postMessage({ type: 'om:result', grade, score, skipped }, '*')`. Saltar = `{ grade: 'C', skipped: true }`.

## Tarea A · ¡Otra, Margot! en modo interludio (Sonnet)
- `3d/otra-margot.html?interludio=cepi`: sin menú de temas, tema fijo *Sueños de papilla*.
- Tarjeta «Mientras tanto…» estilo cómic (CSS) con Cepi (`arena_cepi_idle`) y su frase ES/FR, botones «¡A molestar!» (destraba el audio) y «Saltar».
- Durante la partida, Cepi en la esquina superior sin tapar carriles: idle → hurt en fiebre → ko (S) / stun (A) al final.
- Al terminar: tarjeta de resultado con nota + efecto («¡Cepi quedó KO de los nervios! −20 % de vida») y un solo botón «Volver al rescate», que envía `om:result`.
- Exportar `interludeReward(grade)` → `{ hp, key }` en un módulo puro `3d/js/interlude.js` (lo usan la campaña y la torre).
- Tests en `tests/otra-margot.test.mjs` / `tests/interlude.test.mjs`.

## Tarea B · Torre de medialunas (Sonnet, en paralelo con A)
- `3d/torre-medialunas.html` + `3d/js/torre-medialunas.js` (lógica pura exportada y testeable) + `tests/torre-medialunas.test.mjs`.
- Un toque (pointer/espacio) suelta la medialuna que se balancea; lo que sobresale se corta y cae; caída perfecta (centrada) = bonus y no recorta; el balanceo acelera cada 5 pisos; ~45 s o 3 derrumbes. Nota con `gradeOf` (S ≥ 95 %, A ≥ 85 %, B ≥ 70 %) sobre precisión media.
- Arte: medialunas y manteca en SVG/canvas; fondo de Le Blé si hay asset; Lale en la esquina (idle/hurt/floured/ko), se agarra la cabeza; manteca volando.
- Modo suelto (con récord en localStorage) y `?interludio=lale` con la misma tarjeta «Mientras tanto…» y el mismo `om:result`. ES/FR.

## Tarea C · Enganche en la campaña (Sonnet, después de A y B)
- `3d/js/main.js`: `pre_cepi → interludio cepi → spawnCepi({hp})`, `pre_lale → interludio lale → spawnLale({hp})`. Iframe a pantalla completa, `game.state = 'interlude'`, música pausada y retomada.
- `saveCheckpoint` suma `bossHp`; Reintentar/CONTINUAR usan ese `hp` y no repiten el interludio.
- `?probar=interludio-cepi|interludio-lale` abren directo; otros `?probar=` lo saltean.

## Cierre (Haiku lo mecánico, Opus revisa)
`node tools/stamp_versions.mjs`, `npm test`, bot Chromium 1280×720 y 430×932 táctil con capturas, `PROJECT_STATUS.md` con rollback a `646d39f`, push a `main`, link.
