# Margot protagonista — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remate de Margot (botón → travesura graciosa con daño) también contra BIG CHAKY, Cepi y Lale, y portada con la Margot nueva.

**Architecture:** Se replica el patrón existente de Pinky: la lógica pura de cada arena expone `state.margotReady`, `state.margotT` y `triggerMargot()`; la vista muestra `.margot-btn` y anima con `createMargotFinish` (nuevos `kind`).

**Tech Stack:** JS módulos ES + Three.js (r1xx global), `node --test`, Python `tools/import_arena.py` para arte.

**Spec:** `docs/superpowers/specs/2026-11-29-margot-protagonista-design.md`

## Global Constraints
- Siempre gracioso, nunca Margot llorando en el remate.
- Botón solo visible cuando se puede usar (HUD limpio en iPhone vertical 430×932).
- Textos nuevos con traducción FR en `3d/js/i18n.js`.
- Tras editar `3d/`: `node tools/stamp_versions.mjs` y `npm test` (hoy 126/126).
- Duración del remate: `margotT = 2.0` s; puntos `margot: 500` (igual que Pinky).
- Arte nuevo opcional: si falta el asset, fallback a `arena_margot_cheer` + prop en canvas.

## Review Focus
- Tocar el botón dos veces seguidas → solo un remate (`triggerMargot` devuelve `[]` la 2.ª vez).
- Remate cuando el jefe ya está en `ko` → no hace nada.
- Remate que bajaría la vida a 0 → el jefe queda KO por el flujo normal (no se cuelga el estado).
- BIG CHAKY: tocar el botón durante la ronda 3 no cuenta como paso errado ni «toque vacío».
- `?probar=chaky-enojado`, `?probar=cepi`, `?probar=lale` entran y el botón aparece en la fase correcta.

---

### Task 1: Nuevos remates en `margot_finish.js`

**Files:** Modify `3d/js/margot_finish.js` · Test `tests/margot.test.mjs`

**Interfaces — Produces:**
- `export const MARGOT_GAGS = { papilla:{asset:'arena_margot_papilla'}, crayons:{asset:'arena_margot_crayons'}, chupete:{asset:'arena_margot_pacifier'}, pelota:{asset:'arena_margot_ball'}, mamadera:{asset:'arena_margot_bottle'} }`
- `createMargotFinish({..., kind})` acepta los 5 kinds; `draw(dt,t,mT,dur,boss,idle,extra)` igual que hoy.

- [ ] Test `MARGOT_GAGS has the five kinds with asset keys` (assert claves y `asset` de cada una).
- [ ] Implementar: `chupete` = chupete en canvas que vuela en arco a `boss` (bola de espejos a `boss.h*1.05`) + estrellitas; `pelota` = Margot gatea hasta el jefe (como crayons) y una pelota amarilla se achica/desinfla con «pfff» visual; `mamadera` = mamadera en arco al piso frente al jefe + charco blanco (elipse) que queda ~2 s.
- [ ] `npm test` pasa · commit.

### Task 2: BIG CHAKY — lógica

**Files:** Modify `3d/js/arena_logic.js` · Test `tests/arena.test.mjs`

**Interfaces — Produces:** `state.margotReady:boolean`, `state.margotT:number`, `triggerMargot(): Event[]` con eventos `{type:'margotChupete'}`, `{type:'voice',event:'margot'}`, `bossHit by 'margot'`.

- [ ] Tests: `chaky: margot becomes ready when round 3 starts` (forzar `_setHp(ARENA.rageAt)` y avanzar hasta `state.phase===3` → `margotReady===true`, evento `margotReady`); `chaky: triggerMargot deals 6 damage once` (hp baja 6, segunda llamada `[]`, `margotReady===false`, `margotT===2`); `chaky: triggerMargot does nothing after ko`.
- [ ] Implementar: en `startRound(idx===2)` → `margotReady=true` + evento; `triggerMargot` → `damage(6,'margot',evs)`; mientras `margotT>0` la pose de Chaky es `'dance_idle'` congelada (no avanza `bossX` sway) — se descuenta en `update`.
- [ ] `npm test` · commit.

### Task 3: BIG CHAKY — vista

**Files:** Modify `3d/js/arena.js`, `3d/js/i18n.js`

- [ ] Botón `.margot-btn` con `tr('¡TOCÁ: MARGOT LE TIRA EL CHUPETE!')` (FR `'TOUCHE : MARGOT LANCE LA TÉTINE !'`), `pointerdown` con `stopPropagation` para que no llegue a los carriles.
- [ ] Eventos: `margotReady` → pop `'👶 ¡MARGOT ESTÁ LISTA!'`; `margotChupete` → pop `'👶 ¡AHÍ VA EL CHUPETE!'`, a 0.6 s pop `'¡SE TRABÓ LA BOLA! 🪩'`, sfx `power`/`hit`, shake, puntos.
- [ ] `createMargotFinish({kind:'chupete'})`: durante `margotT>0` ocultar la Margot central existente y dibujar el remate; la bola de espejos de Chaky deja de girar (si existe mesh/rotación).
- [ ] stamp + `npm test` · commit.

### Task 4: Cepi — lógica + vista

**Files:** `3d/js/arena_cepi_logic.js`, `3d/js/arena_cepi.js`, `3d/js/i18n.js` · Test `tests/arena_cepi.test.mjs`

- [ ] Tests análogos a Task 2: listo al entrar en fase 3; `triggerMargot` → 6 de daño, `mode='stun'` por 2 s, una sola vez, nada en `ko`. Evento `margotPelota`.
- [ ] Vista: botón `'¡TOCÁ: MARGOT LE MUERDE LA PELOTA!'` (FR `'TOUCHE : MARGOT MORD LA BALLE !'`); pops `'👶 ¡ÑAM!'` → `'¡PFFFF! 🎾💨'`; `kind:'pelota'`; ocultar la Margot del costado durante el remate.
- [ ] stamp + test · commit.

### Task 5: Lale — lógica + vista

**Files:** `3d/js/arena_lale_logic.js`, `3d/js/arena_lale.js`, `3d/js/i18n.js` · Test `tests/arena_lale.test.mjs`

- [ ] Tests análogos; efecto `mode='floured'` (ya vulnerable) por 2 s + 6 daño. Evento `margotMamadera`.
- [ ] Vista: botón `'¡TOCÁ: MARGOT LE TIRA LA MAMADERA!'` (FR `'TOUCHE : MARGOT LANCE LE BIBERON !'`); pops `'👶 ¡TOMÁ LECHITA!'` → `'¡CULAZO! 🍼💥'`; `kind:'mamadera'`.
- [ ] stamp + test · commit.

### Task 6: Arte (Gemini en el Chrome de Facu)

- [ ] Generar: (a) portada con Margot nueva, (b) `arena_margot_ball` (Margot mordiendo pelota de pádel), (c) `arena_margot_bottle` (Margot revoleando mamadera). Fondo verde liso en (b)(c).
- [ ] (b)(c): `python3 tools/import_arena.py` (key_green, alto 512) + entrada en `manifest.json`. (a): reemplazar `3d/assets/portada_poster.webp` (896×1200, webp) y subir `v`.
- [ ] stamp + test · commit.

### Task 7: Verificación y entrega

- [ ] `npm test` todo verde.
- [ ] e2e Chromium 1280×720 y iPhone 15 Pro Max emulado en `?probar=chaky-enojado`, `?probar=cepi`, `?probar=lale`, portada: capturas + consola sin errores.
- [ ] `PROJECT_STATUS.md` con rollback; push a `feat-3d`; verificar la acción y Pages; doc de sesión en el Proyecto.
