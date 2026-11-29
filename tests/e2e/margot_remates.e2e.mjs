// Remates de Margot contra BIG CHAKY (chupete), Cepi (pelota) y Lale (mamadera): como el usuario,
// entra por ?probar=, espera el botón de Margot, lo toca y mira que el jefe pierda vida. Capturas en tests/e2e/out.
// Chromium emulado (escritorio 1280×720 y iPhone 15 Pro Max 430×932 táctil): NO reemplaza Safari físico.
import { launch, check, shot } from './harness.mjs';

const G = (page, fn, arg) => page.evaluate(fn, arg);
// Estado lógico del jefe según la arena (Chaky: __game.arena.logic · Cepi/Lale: __game.arenaCepi / arenaLale)
const BOSS = `(() => { const g = window.__game; return g.state === 'arena' ? g.arena?.logic?.state : g.state === 'arena-cepi' ? g.arenaCepi?.state : g.state === 'arena-lale' ? g.arenaLale?.state : null; })()`;
const CASES = ['chaky-enojado', 'cepi-carton', 'lale-furia'];
const PERFILES = [
  { name: 'chrome', opts: { viewport: { width: 1280, height: 720 } }, touch: false },
  { name: 'celu', opts: { viewport: { width: 430, height: 932 }, mobile: true }, touch: true }
];

for (const P of PERFILES) {
  const { browser, page, errors } = await launch(P.opts);
  try {
    for (const id of CASES) {
      await page.goto('http://game.local/3d/index.html?probar=' + id);
      await page.waitForFunction(() => window.__game && window.__game.state === 'menu', null, { timeout: 20000 });
      await G(page, () => document.querySelector('#press-start')?.click());
      await page.waitForTimeout(500);
      await G(page, () => document.querySelector('#btn-play').click());
      await page.waitForTimeout(300);
      await G(page, () => document.querySelector('.card[data-hero="marine"]').click());
      await page.waitForFunction(BOSS + ' != null', null, { timeout: 20000 });
      await G(page, () => { const g = window.__game; g.hero.hp = g.hero.hpMax = 99; });
      const ok = await page.waitForFunction(() => {
        const b = document.querySelector('#arena-ui .margot-btn');
        return b && !b.classList.contains('hidden') && b.getBoundingClientRect().height > 0;
      }, null, { timeout: 25000 }).then(() => true, () => false);
      check(ok, `${P.name} · ${id}: aparece el botón de Margot`);
      if (!ok) { await shot(page, `margot_${id}_${P.name}_sin_boton`); continue; }
      await shot(page, `margot_${id}_${P.name}_0boton`);
      const hp0 = await page.evaluate(BOSS + '.hp');
      const b = await page.locator('#arena-ui .margot-btn').boundingBox();
      if (P.touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
      else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
      await page.waitForTimeout(350);
      await shot(page, `margot_${id}_${P.name}_1vuela`);
      await page.waitForTimeout(700);
      await shot(page, `margot_${id}_${P.name}_2efecto`);
      const s = await page.evaluate(`(() => { const st = ${BOSS}; return { hp: st.hp, ready: st.margotReady, phase: st.phase }; })()`);
      check(s.hp <= hp0 - 6 + 0.01 || s.phase === 'ko', `${P.name} · ${id}: el remate le saca vida (${hp0} → ${s.hp})`);
      check(!s.ready, `${P.name} · ${id}: el botón se usa una sola vez`);
      const hidden = await G(page, () => document.querySelector('#arena-ui .margot-btn').classList.contains('hidden'));
      check(hidden, `${P.name} · ${id}: el botón desaparece después de usarlo`);
    }
    check(errors.length === 0, `sin errores de consola en ${P.name} ` + JSON.stringify(errors));
  } finally { await browser.close(); }
}
