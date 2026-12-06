// Recorre los controles nuevos desde los accesos y checkpoints reales del juego.
import assert from 'node:assert/strict';
import { launch, open, shot } from './harness.mjs';

async function play(tag, viewport, mobile) {
  const { browser, page, context, errors } = await launch({ viewport, mobile });
  const hit = (selector) => mobile ? page.tap(selector) : page.click(selector);
  const waitFor = fn => page.waitForFunction(fn, null, { timeout: 18000 });
  try {
    await page.addInitScript(() => {
      if (!localStorage.getItem('margoush3d_checkpoint')) {
        localStorage.setItem('margoush3d_checkpoint', JSON.stringify({ id: 'acto2', heroId: 'douge', score: 0, time: 0 }));
      }
    });
    await open(page);
    await hit('#btn-continue');
    await waitFor(() => window.__game.chase.state?.dist > 12);
    await page.evaluate(() => {
      const score = window.__game.score;
      const addBonus = score.addBonus;
      window.__sakuraiBonuses = [];
      score.addBonus = points => {
        window.__sakuraiBonuses.push(points);
        return addBonus(points);
      };
    });
    if (mobile) {
      const session = await context.newCDPSession(page);
      const x = viewport.width / 2, y = viewport.height * 0.65;
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 95, y }] });
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await page.keyboard.down('ArrowRight');
      await waitFor(() => window.__game.chase.state.x > 2);
      await page.keyboard.up('ArrowRight');
    }
    await waitFor(() => Math.abs(window.__game.chase.state?.x) > 2 && window.__game.chase.state.dist > 44);
    assert.equal(await page.evaluate(() => window.__game.hero.hp), 5);

    await page.waitForSelector('#chase-ret:not(.hidden)', { timeout: 16000 });
    if (mobile) await page.touchscreen.tap(viewport.width - 63, viewport.height - 140);
    else await page.keyboard.press('KeyJ');
    await waitFor(() => document.querySelector('#chase-help.ready') &&
      window.__sakuraiBonuses.some(points => points === 200 || points === 300));
    if (mobile) await hit('#chase-help');
    else await page.keyboard.press('KeyL');
    await waitFor(() => !document.querySelector('#chase-margot.hidden'));
    assert.ok(await page.evaluate(() => window.__sakuraiBonuses.includes(250)));
    await shot(page, 'sakurai-' + tag + '-chupetazo');
    console.log(tag, 'BYD: esquive, devolución y chupetazo jugados');

    await page.evaluate(() => window.__game.goMenu());
    await waitFor(() => window.__game.state === 'menu');
    await page.evaluate(() => window.__game.openInterlude('cepi', hp => window.__game.resumeAt({
      id: 'cepi', heroId: 'douge', score: 0, time: 0, bossHp: hp
    })));
    const iframe = await page.waitForSelector('#interlude-frame');
    const frame = await iframe.contentFrame();
    await frame.waitForSelector('#intro-go');
    // Fija la nota, para probar el contrato entre la escena y el checkpoint sin jugar 45 s de ritmo.
    await frame.evaluate(() => parent.postMessage({ type: 'om:result', grade: 'S', skipped: false }, location.origin));
    await waitFor(() => window.__game.state === 'arena-cepi' &&
      window.__game.arenaCepi.logic?.state.hp === 24 &&
      /Margot.*20/.test(document.querySelector('.margot-advantage:not([hidden])')?.textContent || ''));
    await shot(page, 'sakurai-' + tag + '-ventaja');
    console.log(tag, 'Cepi conserva los 24 de vida y se ve la ventaja');
    await page.locator('.boss-intro').waitFor({ state: 'hidden', timeout: 10000 });
    await hit('#btn-pause');
    await hit('#btn-restart');
    await hit('#btn-confirm-yes');
    await waitFor(() => window.__game.state === 'arena-cepi' &&
      window.__game.arenaCepi.logic?.state.hp === 24 && !document.querySelector('.boss-intro'));
    console.log(tag, 'reintento conserva la ventaja y entra directo al pádel');

    await page.goto('http://game.local/3d/cuadra-caja.html?hp=28&seed=7', { waitUntil: 'domcontentloaded' });
    assert.match(await page.locator('#c-text').innerText(), /8 segundos/);
    await hit('#c-btn');
    if (mobile) {
      const session = await context.newCDPSession(page);
      const box = await page.locator('#board').boundingBox();
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      for (const [dx, dy] of [[-85, 0], [0, 85], [85, 0], [0, -85]]) {
        await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx, y: y + dy }] });
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForTimeout(210);
      }
    } else {
      for (const key of ['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp']) {
        await page.keyboard.press(key);
        await page.waitForTimeout(210);
      }
    }
    assert.ok(parseInt(await page.locator('#hud-pts').innerText(), 10) > 0);
    await shot(page, 'sakurai-' + tag + '-pinky');
    assert.deepEqual(errors, []);
    console.log(tag, 'Pinky: ventaja de tiempo y fusiones jugadas, sin errores');
  } finally {
    await browser.close();
  }
}

await play('escritorio', { width: 1280, height: 720 }, false);
await play('iphone-emulado', { width: 430, height: 932 }, true);
