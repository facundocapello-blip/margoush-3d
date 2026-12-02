// ¡Otra, Margot! en modo interludio (?interludio=cepi): tarjeta -> partida con bot -> resultado -> om:result al padre.
import assert from 'node:assert/strict';
import { launch, shot } from './harness.mjs';

const HOST = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;overflow:hidden}iframe{display:block;border:0;width:100vw;height:100vh}</style>' +
  '<iframe id="f" src="/3d/otra-margot.html?interludio=INTERLUDIO"></iframe>' +
  '<script>window.__msgs=[];addEventListener("message",e=>window.__msgs.push(e.data))</script>';

async function run(name, viewport, mobile, { boss = 'cepi', lang = 'es', skip = false } = {}) {
  const { browser, page, errors } = await launch({
    viewport, mobile,
    routes: [['**/__host.html*', route => route.fulfill({ contentType: 'text/html', body: HOST.replace('INTERLUDIO', boss + (lang === 'fr' ? '&lang=fr' : '')) })]],
  });
  try {
    await page.goto('http://game.local/__host.html');
    const f = page.frameLocator('#f');
    const frame = await (await page.waitForSelector('#f')).contentFrame();
    const mode = v => frame.waitForSelector('#stage[data-mode="' + v + '"]');
    await mode('intro');
    // sin menú de temas, tema fijo
    assert.equal(await f.locator('[data-screen="menu"]').isVisible(), false);
    assert.equal(await f.locator('#songs button').count() > 0 && await f.locator('#songs').isVisible(), false);
    await frame.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
    const line = await f.locator('#intro-line').innerText();
    assert.match(line, lang === 'fr' ? /ne se fatigue jamais/ : /¿Esta nena no se cansa nunca\?/);
    await shot(page, 'interludio_' + boss + '_' + lang + '_' + name + '_tarjeta');
    if (skip) {
      await f.locator('#intro-skip').click();
      await page.waitForFunction(() => window.__msgs.length === 1);
      const [m] = await page.evaluate(() => window.__msgs);
      assert.deepEqual(m, { type: 'om:result', grade: 'C', score: 0, skipped: true });
      assert.deepEqual(errors, []);
      console.log(name, 'saltar -> om:result skipped OK');
      return;
    }
    if (mobile) await f.locator('#intro-go').tap(); else await f.locator('#intro-go').click();
    await mode('play');
    assert.equal(await frame.evaluate(() => window.__otraMargot.song.id), 'suenos');
    assert.match(await f.locator('.boss img').getAttribute('src'), new RegExp('arena_' + boss + '_idle'));
    // bot: dentro de la página, toca cada nota a su hora con eventos DOM reales (keydown / pointerdown) que
    // pasan por los mismos manejadores que el jugador. Desde Node la latencia de CDP los hace fallar.
    await frame.evaluate(mobile => {
      const keys = ['d', 'f', 'j', 'k'];
      const notes = window.__otraMargot.song.notes;
      let i = 0;
      const step = () => {
        if (window.__otraMargot.mode !== 'play') return;
        const t = window.__otraMargot.songTime();
        while (i < notes.length && notes[i].t <= t) {
          const lane = notes[i++].lane;
          if (mobile) document.querySelectorAll('.lane')[lane].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', button: 0 }));
          else document.body.dispatchEvent(new KeyboardEvent('keydown', { key: keys[lane], bubbles: true }));
        }
        requestAnimationFrame(step);
      };
      step();
    }, mobile);
    let shotFever = false, shotPlay = false, sawHurt = false;
    while (await frame.evaluate(() => window.__otraMargot.mode) === 'play') {
      await page.waitForTimeout(200);
      const t = await frame.evaluate(() => window.__otraMargot.songTime()).catch(() => 99);
      if (!shotPlay && t > 14) { shotPlay = true; await shot(page, 'interludio_' + boss + '_' + name + '_juego'); }
      if (!shotFever && await frame.evaluate(() => window.__otraMargot.round.fever).catch(() => false)) {
        shotFever = true;
        await page.waitForTimeout(150);
        sawHurt = /hurt/.test(await f.locator('.boss img').getAttribute('src'));
        await shot(page, 'interludio_' + boss + '_' + name + '_fiebre');
      }
    }
    await mode('result');
    assert.ok(shotFever, 'el bot tiene que llegar a la fiebre');
    assert.ok(sawHurt, 'el jefe pasa a hurt en la fiebre');
    const grade = await f.locator('#grade').innerText();
    assert.match(grade, /^[SAB]$/, 'nota ' + grade);
    const effect = await f.locator('#effect').innerText();
    assert.match(effect, grade === 'S' ? /K\.?O/ : grade === 'A' ? /mareado|étourdi|tourne/ : /aturdido|sonné/);
    assert.match(await f.locator('.boss img').getAttribute('src'), grade === 'S' ? /_ko/ : grade === 'A' ? /_(stun|floured)/ : /_idle/);
    assert.equal(await f.locator('#back').isVisible(), true);
    assert.equal(await f.locator('[data-screen="result"] .actions').isVisible(), false, 'un solo botón');
    await frame.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await shot(page, 'interludio_' + boss + '_' + lang + '_' + name + '_resultado');
    if (mobile) await f.locator('#back').tap(); else await f.locator('#back').click();
    await page.waitForFunction(() => window.__msgs.length === 1);
    const [m] = await page.evaluate(() => window.__msgs);
    assert.equal(m.type, 'om:result');
    assert.equal(m.grade, grade);
    assert.equal(m.skipped, false);
    assert.ok(m.score > 0);
    assert.deepEqual(errors, []);
    console.log(name, boss, 'nota', grade, m.score, 'puntos; om:result recibido en el padre');
  } finally { await browser.close(); }
}

// suelto, sin parámetro: sigue mostrando el menú de temas
async function standalone() {
  const { browser, page, errors } = await launch({ viewport: { width: 430, height: 932 }, mobile: true });
  try {
    await page.goto('http://game.local/3d/otra-margot.html');
    await page.waitForSelector('#stage[data-mode="menu"]');
    assert.equal(await page.locator('#songs button').count(), 3);
    assert.equal(await page.locator('.boss').isVisible(), false);
    assert.equal(await page.locator('#stage').getAttribute('data-interlude'), null);
    assert.deepEqual(errors, []);
    console.log('modo suelto intacto');
  } finally { await browser.close(); }
}

await standalone();
await run('desktop', { width: 1280, height: 720 }, false);
await run('movil', { width: 430, height: 932 }, true);
await run('movil', { width: 430, height: 932 }, true, { lang: 'fr' });
await run('desktop', { width: 1280, height: 720 }, false, { skip: true });
