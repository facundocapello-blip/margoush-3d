import assert from 'node:assert/strict';
import { launch, shot } from './harness.mjs';

for (const mobile of [false, true]) {
  const viewport = mobile ? { width: 430, height: 932 } : { width: 1280, height: 720 };
  const { browser, page, errors } = await launch({ viewport, mobile });
  const press = (locator) => mobile ? locator.tap() : locator.click();
  const checkpoint = { id: 'pinky', heroId: 'marine', score: 1234, time: 45, bossHp: 26 };
  const key = 'margoush3d_checkpoint';
  let failPinky = true;
  let failShhh = true;
  const unavailable = (route) => route.fulfill({ status: 503, contentType: 'text/html', body: 'Unavailable' });
  await page.route('**/cuadra-caja.html?*', (route) => failPinky ? unavailable(route) : route.fallback());
  await page.route('**/shhh.html?*', (route) => failShhh ? unavailable(route) : route.fallback());
  try {
    await page.goto('http://game.local/3d/index.html', { waitUntil: 'commit' });
    await page.waitForFunction(() => window.__game?.state === 'menu');
    await page.evaluate(([key, checkpoint]) => localStorage.setItem(key, JSON.stringify(checkpoint)), [key, checkpoint]);
    await page.reload({ waitUntil: 'commit' });
    await page.waitForFunction(() => window.__game?.state === 'menu');

    await press(page.locator('#btn-continue'));
    const recovery = page.locator('#interlude-cover');
    await recovery.getByRole('button', { name: 'Reintentar' }).waitFor({ timeout: 12000 });
    assert.equal(await recovery.getByRole('button', { name: 'Saltar' }).count(), 0);
    await shot(page, `minigame_recovery_${viewport.width}`);
    failPinky = false;
    await press(recovery.getByRole('button', { name: 'Reintentar' }));
    const pinky = page.frameLocator('#interlude-frame');
    await press(pinky.locator('#c-btn'));
    await pinky.locator('#board').waitFor({ state: 'visible' });
    assert.equal(await pinky.locator('body').evaluate(() => window.__cc.state.goal), 32);
    await press(pinky.locator('#btn-menu'));
    await press(pinky.locator('#ps-exit'));
    await page.waitForFunction(() => window.__game.state === 'menu');
    assert.deepEqual(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key), checkpoint);

    const openInterlude = (boss) => page.evaluate(boss => window.__game.openInterlude(boss, hp => {
      window.__game.auditHp = hp;
      window.__game.goMenu();
    }), boss);
    await openInterlude('facu');
    await recovery.getByRole('button', { name: 'Saltar', exact: true }).waitFor({ timeout: 12000 });
    await press(recovery.getByRole('button', { name: 'Saltar', exact: true }));
    assert.equal(await page.evaluate(() => window.__game.auditHp), 30);
    assert.equal(await page.locator('#interlude-cover, #interlude-frame').count(), 0);

    failShhh = false;
    await press(page.locator('#lang-pick [data-lang="fr"]'));
    for (const boss of ['cepi', 'lale', 'pinky', 'facu']) {
      await openInterlude(boss);
      const ready = page.frameLocator('#interlude-frame[data-ready]');
      await press(ready.getByRole('button', { name: 'Passer', exact: true }));
      await recovery.waitFor({ state: 'detached' });
      assert.equal(await page.evaluate(() => window.__game.auditHp), 30);
      assert.equal(await page.locator('#interlude-cover, #interlude-frame').count(), 0);
    }
    assert.deepEqual(errors, []);
    console.log(`${viewport.width}×${viewport.height}: Pinky recupera la ventaja, Shhh permite saltar y los cuatro interludios abren en FR`);
  } finally {
    await browser.close();
  }
}
