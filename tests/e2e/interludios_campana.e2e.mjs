// Interludio «Mientras tanto…» enganchado en la campaña: ?probar=interludio-<jefe> abre el iframe,
// al llegar om:result se cierra y el jefe arranca con la vida que ganó Margot.
import assert from 'node:assert/strict';
import { launch, shot } from './harness.mjs';

const CASES = [
  ['cepi', 'S', false, 24], ['lale', 'A', false, 26], ['cepi', 'C', true, 30],
];
async function run(tag, viewport, mobile) {
  const { browser, page, errors } = await launch({ viewport, mobile });
  try {
    for (const [boss, grade, skipped, hpExp] of CASES) {
      await page.goto('http://game.local/3d/index.html?probar=interludio-' + boss);
      await page.waitForFunction(() => window.__game && window.__game.state === 'menu', null, { timeout: 20000 });
      await page.evaluate(() => document.querySelector('#press-start')?.click());
      await page.waitForTimeout(600);
      await page.evaluate(() => document.querySelector('#btn-play').click());
      await page.waitForTimeout(300);
      await page.evaluate(() => document.querySelector('.card[data-hero="marine"]').click());
      await page.waitForFunction(() => window.__game.state === 'interlude', null, { timeout: 15000 });
      const handle = await page.waitForSelector('#interlude-frame');
      const frame = await handle.contentFrame();
      const box = await handle.boundingBox();
      assert.ok(box.width >= viewport.width - 1 && box.height >= viewport.height - 1, 'iframe a pantalla completa');
      await frame.waitForSelector(boss === 'lale' ? '#stage[data-mode="card"]' : '#stage[data-mode="intro"]', { timeout: 15000 });
      await page.waitForTimeout(800);
      await shot(page, `interludios_campana_${tag}_${boss}_iframe`);
      const go = boss === 'lale' ? frame.locator(skipped ? '[data-screen="card"] [data-skip]' : '[data-screen="card"] [data-play]') : frame.locator(skipped ? '#intro-skip' : '#intro-go');
      if (!skipped) { if (mobile) await go.tap(); else await go.click(); await frame.waitForSelector('#stage[data-mode="play"]'); }
      else await go.click();
      if (!skipped) await frame.evaluate((g) => parent.postMessage({ type: 'om:result', grade: g, score: 999, skipped: false }, '*'), grade);
      await page.waitForFunction(() => !document.querySelector('#interlude-frame'), null, { timeout: 10000 });
      const st = boss === 'cepi' ? 'arena-cepi' : 'arena-lale';
      await page.waitForFunction((s) => window.__game.state === s && (window.__game.arenaCepi.active || window.__game.arenaLale.active), st, { timeout: 15000 });
      await page.waitForTimeout(1200);
      const hp = await page.evaluate((b) => (b === 'cepi' ? window.__game.arenaCepi : window.__game.arenaLale).logic.state.hp, boss);
      assert.equal(hp, hpExp, `${boss} arranca con ${hpExp} de vida (tuvo ${hp})`);
      await shot(page, `interludios_campana_${tag}_${boss}_${skipped ? 'saltar' : grade}_arena`);
      console.log(tag, boss, skipped ? 'saltar' : grade, '->', hp, 'OK');
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
}
await run('desktop', { width: 1280, height: 720 }, false);
await run('movil', { width: 430, height: 932 }, true);
