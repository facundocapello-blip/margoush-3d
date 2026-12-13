// Reproducir un corte externo después del primer cuadro, no una pausa solicitada al juego.
// El video es real; la detención se induce con el propio elemento multimedia.
import assert from 'node:assert/strict';
import { launch, shot } from './harness.mjs';

for (const mobile of [false, true]) {
  const viewport = mobile ? { width: 430, height: 932 } : { width: 1280, height: 720 };
  const { browser, page, errors } = await launch({ viewport, mobile });
  const hit = sel => mobile ? page.tap(sel) : page.click(sel);
  const video = '#video-cine video';
  const recovery = '#video-cine .interlude-recovery-actions';
  const playing = () => page.waitForFunction(() => {
    const v = document.querySelector('#video-cine video');
    return window.__game.state === 'video' && v && !v.paused && v.currentTime > 0.3;
  }, null, { timeout: 30000 });
  try {
    await page.goto('http://game.local/3d/index.html?historia=video');
    await page.waitForFunction(() => window.__game?.state === 'menu', null, { timeout: 45000 });
    await hit('.pi-seg [data-hero="' + (mobile ? 'marine' : 'douge') + '"]');
    await hit('#btn-play');
    await playing();
    await page.locator(video).evaluate(v => v.pause());
    if (mobile) await page.setViewportSize({ width: 932, height: 430 });
    await page.locator(recovery).waitFor({ timeout: 14000 });
    assert.deepEqual(await page.locator(recovery + ' button').allTextContents(),
      ['Reintentar', 'Saltar', 'Volver al menú']);
    await shot(page, 'video_stall_' + (mobile ? 'giro' : 'desktop'));
    if (mobile) {
      await page.setViewportSize(viewport);
      await hit(recovery + ' button:text-is("Reintentar")');
      await playing();
      assert.match(await page.getAttribute(video, 'src'), /retry=1/);
      await hit('#video-cine .cine-pause');
      await page.waitForFunction(() => window.__game.state === 'paused');
      await hit('#btn-resume');
      await playing();
      await page.waitForTimeout(750);
      await hit('#video-cine .cine-skip');
    } else await hit(recovery + ' button:text-is("Saltar")');
    await page.waitForFunction(() => window.__game.state === 'arena', null, { timeout: 45000 });
    assert.equal(await page.locator(recovery).count(), 0);
    assert.equal(await page.getAttribute(video, 'src'), null);
    assert.deepEqual(errors, []);
    console.log('OK', mobile ? 'Marine, giro, reintento, pausa, seguir' : 'Douge, saltar', '→ Chaky');
  } finally { await browser.close(); }
}
