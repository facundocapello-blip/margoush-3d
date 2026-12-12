import assert from 'node:assert/strict';
import { launch, shot } from './harness.mjs';

for (const mobile of [false, true]) {
  const viewport = mobile ? { width: 430, height: 932 } : { width: 1280, height: 720 };
  const { page, browser, errors } = await launch({ mobile, viewport });
  const press = sel => mobile ? page.tap(sel) : page.click(sel);
  const wait = fn => page.waitForFunction(fn, null, { timeout: 45000 });
  try {
    await page.goto('http://game.local/3d/index.html');
    await wait(() => window.__game?.state === 'menu');
    await press('.ph-hero[data-hero="marine"]');
    await press('#btn-play');
    await wait(() => window.__game.state === 'intro');
    const afterRepeat = await page.evaluate(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', repeat: true }));
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp' }));
      return __game.state;
    });
    assert.equal(afterRepeat, 'intro', 'la tecla mantenida no descarta la escena');
    await press('.cine-skip:visible');
    await wait(() => window.__game.state === 'chase');
    // Aislar el router de resultados. La derrota por daño se prueba en la partida.
    await page.evaluate(() => {
      const g = window.__game;
      g.chase.dispose();
      g.state = 'playing';
      g.score.addFlat(420);
      g.finish(false);
    });
    await press('#btn-again');
    const state = await page.evaluate(() => [__game.state, __game.heroId, __game.score.total]);
    console.log(viewport.width, 'reinicio', state);
    assert.deepEqual(state, ['intro','marine',0]);
    await page.keyboard.press('Escape');
    await press('#btn-restart');
    await press('#btn-confirm-yes');
    await wait(() => __game.state === 'intro');
    await press('.cine-skip:visible');
    await wait(() => __game.chase.state?.theme === 'caminito');
    await shot(page, 'release-restart-' + viewport.width);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
}
