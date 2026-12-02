import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { setTimeout as delay } from 'node:timers/promises';
import { launch, open, shot } from './harness.mjs';

async function play(name, viewport, mobile) {
  const { browser, page, errors } = await launch({ viewport, mobile });
  page.on('response', response => {
    if (response.url().includes('otra-margot') && response.status() >= 400)
      errors.push(response.status() + ' ' + response.url());
  });
  const hit = async id => {
    if (mobile) await page.locator(id).tap();
    else await page.locator(id).click();
  };
  const mode = async value => page.locator('#stage[data-mode="' + value + '"]').waitFor();
  try {
    await open(page);
    await hit('.pg-rhythm-link');
    await mode('menu');
    assert.ok(await page.locator('.frame img, .pad img').evaluateAll(async images => {
      await Promise.all(images.map(image => image.decode()));
      return images.every(image => image.naturalWidth > 0);
    }));
    if (!mobile) {
      await page.locator('#lang').selectOption('fr');
      assert.equal(await page.locator('#start').innerText(), 'Jouer');
      await page.locator('#lang').selectOption('es');
    }
    await shot(page, 'otra_margot_' + name + '_menu');
    await hit('#start');
    await mode('practice');
    await hit('#cup');
    await hit('#plate');
    const centers = {};
    for (const id of ['cup', 'plate']) {
      const box = await page.locator('#' + id).boundingBox();
      assert.ok(box);
    }
    await hit('#skip');
    await mode('play');
    await page.waitForFunction(() => document.querySelector('#stage').dataset.turn === 'reply');
    const begin = performance.now() - 2350;
    for (const id of ['cup', 'plate']) {
      const box = await page.locator('#' + id).boundingBox();
      centers[id] = [box.x + box.width / 2, box.y + box.height / 2];
    }
    // Escuchar cada llamada y contestar en el compás siguiente con teclado o touch.
    // Mantener el reloj real y usar controles públicos, incluso si se pierde una nota.
    for (let phrase = 0; phrase < 9; phrase++) {
      for (let beat = 0; beat < 3; beat++) {
        await delay(Math.max(0, begin + phrase * 5000 + 2500 + beat * 625 - performance.now()));
        const cup = beat !== 1;
        if (mobile) await page.touchscreen.tap(...centers[cup ? 'cup' : 'plate']);
        else await page.keyboard.press(cup ? 'a' : 'l');
      }
      if (phrase === 3) await shot(page, 'otra_margot_' + name + '_play');
    }
    await mode('result');
    const score = await page.locator('#result-score').innerText();
    assert.ok(Number(score.replace(/\D/g, '')) > 0, 'La entrada real tiene que puntuar');
    await shot(page, 'otra_margot_' + name + '_result');
    await hit('#retry');
    await mode('play');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await mode('interrupted');
    await page.reload();
    const record = await page.locator('#best').textContent();
    assert.equal(record, score);
    assert.deepEqual(errors, []);
    console.log(name, score, 'puntos; partida, revancha e interrupción verificadas');
  } finally {
    await browser.close();
  }
}

await play('iphone', { width: 430, height: 932 }, true);
await play('chrome', { width: 1280, height: 720 }, false);
