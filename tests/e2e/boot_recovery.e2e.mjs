// Si falta Three.js o el módulo de entrada, boot() ni siquiera se ejecuta.
// Simular la caída una vez, tocar Reintentar y llegar al menú sin perder el guardado.
import assert from 'node:assert/strict';
import { launch, shot } from './harness.mjs';

for (const mobile of [false, true]) {
  const viewport = mobile ? { width: 430, height: 932 } : { width: 1280, height: 720 };
  const { browser, page, errors } = await launch({ viewport, mobile });
  const selector = '#screen-loading #boot-retry';
  const route = mobile ? '**/js/main.js*' : '**/three.min.js';
  try {
    await page.addInitScript(lang => {
      localStorage.setItem('margoush3d_lang', lang);
      if (!sessionStorage.getItem('init')) {
        localStorage.setItem('margoush3d_checkpoint', JSON.stringify({ id: 'pinky', heroId: 'marine', score: 17300, time: 70 }));
        sessionStorage.setItem('init', '1');
      }
    }, mobile ? 'fr' : 'es');
    await page.route(route, r => r.fulfill({ status: 503, body: '' }), { times: 1 });
    await page.goto('http://game.local/3d/index.html', { waitUntil: 'domcontentloaded' });
    await page.locator(selector).waitFor({ timeout: 6000 });
    assert.equal(await page.textContent(selector), mobile ? 'Réessayer' : 'Reintentar');
    await shot(page, 'boot_recovery_' + (mobile ? 'mobile' : 'desktop'));
    // La falta provocada de Three.js puede dejar referencias sin definir en el módulo.
    assert.ok(errors.every(x => x.includes('THREE is not defined')), errors.join('\n'));
    errors.length = 0;
    if (mobile) await page.tap(selector); else await page.click(selector);
    await page.waitForFunction(() => window.__game?.state === 'menu', null, { timeout: 45000 });
    assert.equal(await page.locator(selector).count(), 0);
    assert.equal(await page.evaluate(() => window.__game.storedCheckpoint().score), 17300);
    assert.equal(await page.isVisible('#btn-continue'), true);
    assert.deepEqual(errors, []);
    console.log('OK:', mobile ? 'módulo, FR, toque' : 'Three.js, ES, mouse', '→ reintento y guardado');
  } finally { await browser.close(); }
}
