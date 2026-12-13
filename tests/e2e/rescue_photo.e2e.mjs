// Encuadre de la foto final real, sin omitir cuadros del renderizador.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { launch, OUT } from './harness.mjs';

for (const mobile of [false, true]) {
  const hero = mobile ? 'marine' : 'douge';
  const viewport = mobile ? { width: 430, height: 932 } : { width: 1280, height: 720 };
  const { browser, page, errors } = await launch({ viewport, mobile });
  const hit = s => mobile ? page.tap(s) : page.click(s);
  const sheets = ['cepi_actions_sheet', 'pinky_actions_sheet', 'lale_actions_sheet'];
  const requests = [];
  page.on('request', r => requests.push(r.url()));
  try {
    if (mobile) await page.addInitScript(() => localStorage.setItem('margoush3d_checkpoint',
      JSON.stringify({ id: 'facu', heroId: 'marine', score: 20330, time: 300 })));
    await page.goto('http://game.local/3d/index.html' + (mobile ? '' : '?probar=final'));
    await page.waitForFunction(() => window.__game?.state === 'menu', null, { timeout: 60000 });
    for (const id of sheets) assert.equal(requests.filter(u => u.includes(id)).length, 0);
    if (mobile) {
      await hit('#btn-continue');
      await page.waitForFunction(() => window.__game.state === 'arena-facu', null, { timeout: 60000 });
      // Solo prueba el encuadre: se omite el combate, no se cuenta una victoria real.
      await page.evaluate(() => {
        const g = window.__game;
        g.arenaFacu.dispose();
        g.onBossDown();
      });
    } else {
      await hit('.pi-seg [data-hero="' + hero + '"]');
      await hit('#btn-play');
    }
    await page.waitForFunction(() => window.__game.state === 'result', null, { timeout: 150000 });
    const result = await page.evaluate(async () => {
      const g = window.__game;
      const project = actor => {
        const p = actor.position.clone();
        p.y += actor.heightM * 0.8 + actor.lift;
        const { x, y } = p.project(g.ctx.camera);
        return { x, y, tex: new URL(actor.poses.idle.tex.image.src).pathname.split('/').pop() };
      };
      const { photo } = g.lastResult;
      const img = new Image();
      img.src = photo;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = 128; c.height = 72;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 128, 72);
      const colors = ctx.getImageData(0, 0, 128, 72).data.filter((_, i) => i % 4 !== 3);
      return {
        photo, hero: project(g.hero.actor), cast: g.story.rescue.crew.map(c => project(c.actor)),
        nonBlack: colors.filter(x => x > 10).length / colors.length, carry: g.hero.actor.pose
      };
    });
    fs.writeFileSync(path.join(OUT, 'rescue_photo_' + hero + '.jpg'), Buffer.from(result.photo.split(',')[1], 'base64'));
    assert.ok(result.nonBlack > 0.25);
    assert.equal(result.carry, 'carry');
    assert.equal(result.cast.length, 5);
    for (const p of result.cast) {
      assert.ok(Math.abs(p.x) < 0.92 && Math.abs(p.y) < 0.92, 'fuera de cuadro: ' + p.tex);
      assert.ok(Math.abs(p.x - result.hero.x) > 0.18 || Math.abs(p.y - result.hero.y) > 0.16,
        'cara superpuesta al rescate: ' + p.tex);
      assert.ok(!p.tex.startsWith('courier'), 'repartidor suplente: ' + p.tex);
    }
    for (const id of sheets) assert.equal(requests.filter(u => u.includes(id)).length, 1, id);
    assert.deepEqual(errors, []);
    console.log('OK', hero, result.hero, result.cast);
  } finally { await browser.close(); }
}
