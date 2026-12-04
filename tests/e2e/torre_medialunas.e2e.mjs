import assert from 'node:assert/strict';
import { launch, shot } from './harness.mjs';

// Bot dentro de la página: mira el estado expuesto (window.__torre) y toca con eventos pointerdown reales.
const BOT = ({ jitter, wild }) => {
  const stage = document.getElementById('stage');
  const tap = () => stage.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch' }));
  let stop = false;
  window.__botStop = () => { stop = true; };
  const loop = () => {
    if (stop) return;
    requestAnimationFrame(loop);
    const t = window.__torre;
    if (t.mode !== 'play' || t.busy || t.game.over) return;
    const dx = t.swingX() - t.top().x;
    const target = wild ? 168 : jitter;
    if (wild ? Math.abs(t.swingX()) > target : Math.abs(dx) < Math.max(2, jitter)) tap();
  };
  loop();
};

async function session(name, viewport, mobile, interlude) {
  const { browser, page, errors } = await launch({ viewport, mobile });
  const tag = `torre_${name}_${interlude ? 'int' : 'suelto'}`;
  try {
    await page.addInitScript(() => { window.__msgs = []; addEventListener('message', e => { if (e.data && e.data.type === 'om:result') window.__msgs.push(e.data); }); });
    await page.goto('http://game.local/3d/torre-medialunas.html' + (interlude ? '?interludio=lale' : ''));
    await page.waitForFunction(() => window.__torre);
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => document.getElementById('stage').dataset.mode), interlude ? 'card' : 'cover');
    await shot(page, tag + '_1_inicio');
    if (!interlude) {
      await page.locator('.lang-sel').first().selectOption('fr');
      assert.equal(await page.locator('[data-screen="cover"] [data-play]').innerText(), 'Jouer');
      await page.locator('.lang-sel').first().selectOption('es');
    }
    const play = page.locator('[data-mode] [data-play]:visible').first();
    if (mobile) await play.tap(); else await play.click();
    await page.waitForFunction(() => window.__torre.mode === 'play');
    // Margot está en escena y, sin tocar, aparece la pista del dedito (sin carteles)
    assert.ok(await page.locator('#margot-big').isVisible(), 'Margot en escena');
    await page.waitForFunction(() => window.__torre.hintT > 1.3, null, { timeout: 5000 });
    // Margot arriba lleva la medialuna (sigue el balanceo) y Lale está pegado a la torre sin tapar HUD ni base
    const lay = await page.evaluate(() => {
      const st = document.getElementById('stage').getBoundingClientRect(), t = window.__torre;
      const W = st.width, H = st.height, S = Math.min(W / 460, H / 720);
      const r = q => document.querySelector(q).getBoundingClientRect();
      const m = r('#margot-big'), l = r('#lale'), hud = r('.hud');
      const hit = (a, c) => a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
      return { mx: m.left + m.width / 2 - st.left, want: W / 2 + t.swingX() * S, W, towerR: W / 2 + 110 * S,
        lL: l.left - st.left, lB: st.bottom - l.bottom, mHud: hit(m, hud), lHud: hit(l, hud), mH: m.height };
    });
    assert.ok(Math.abs(lay.mx - lay.want) <= 24, `Margot sigue el balanceo (${lay.mx} vs ${lay.want})`);
    assert.ok(lay.mH > 60, 'Margot se ve grande arriba');
    assert.ok(lay.lL >= lay.towerR - 6, `Lale no tapa la base (${lay.lL} vs ${lay.towerR})`);
    assert.ok(lay.lL - lay.towerR <= 0.25 * lay.W, 'Lale está pegado a la torre');
    assert.ok(lay.lB <= 8, 'Lale apoya abajo');
    assert.ok(!lay.mHud && !lay.lHud, 'Margot y Lale no tapan el HUD');
    const hpW = () => page.evaluate(() => { const b = document.querySelector('.hp'); return b ? b.firstElementChild.getBoundingClientRect().width / b.getBoundingClientRect().width : -1; });
    assert.ok(Math.abs(await hpW() - 1) < 0.05, 'la barra de Lale empieza llena');
    // un toque real (touch/Espacio) antes del bot
    if (mobile) await page.touchscreen.tap(viewport.width / 2, viewport.height * 0.6); else await page.keyboard.press('Space');
    // 1) bot fino hasta tener torre alta
    await page.evaluate(BOT, { jitter: 5, wild: false });
    await page.waitForFunction(() => window.__torre.game.floors.length >= 9 || window.__torre.game.over, null, { timeout: 40000 });
    await page.waitForTimeout(500);
    await shot(page, tag + '_2_torre_alta');
    assert.ok(await hpW() < 0.97, 'la barra de Lale baja al apilar bien');
    // 2) bot salvaje: provoca derrumbes
    await page.evaluate(() => window.__botStop());
    await page.evaluate(BOT, { jitter: 0, wild: true });
    await page.waitForFunction(() => window.__torre.game.collapses >= 1 || window.__torre.game.over, null, { timeout: 30000 });
    await page.waitForTimeout(450);
    await shot(page, tag + '_3_derrumbe');
    // 3) de nuevo fino hasta que termine por tiempo (o derrumbes)
    await page.evaluate(() => window.__botStop());
    await page.evaluate(BOT, { jitter: 5, wild: false });
    await page.waitForFunction(() => window.__torre.mode === 'result', null, { timeout: 60000 });
    await page.waitForTimeout(400);
    await shot(page, tag + '_4_final');
    const info = await page.evaluate(() => ({ g: document.getElementById('grade').textContent, s: window.__torre.game.score, c: window.__torre.game.collapses }));
    console.log(tag, JSON.stringify(info));
    assert.ok(info.s > 0 && info.c >= 1);
    if (interlude) {
      assert.equal(await page.locator('[data-screen="result"] .primary:visible').count(), 1);
      await page.locator('[data-rescue]').click();
      await page.waitForFunction(() => window.__msgs.length >= 1);
      const msgs = await page.evaluate(() => window.__msgs);
      assert.equal(msgs.length, 1);
      assert.equal(msgs[0].type, 'om:result');
      assert.ok('SABCD'.includes(msgs[0].grade) && msgs[0].skipped === false && msgs[0].score === info.s, JSON.stringify(msgs));
    } else {
      assert.ok(Number(await page.evaluate(() => localStorage.getItem('margoush_torre_medialunas_v1'))) > 0);
      // primera partida en un navegador limpio = récord nuevo, con cartel
      assert.equal(await page.evaluate(() => document.getElementById('stage').dataset.record), '1');
      assert.ok(await page.locator('#record').isVisible(), 'cartel de récord');
    }
  } finally { await browser.close(); }
  assert.deepEqual(errors, [], tag + ' errores de consola: ' + errors.join(' | '));
}

async function skip(viewport, mobile) {
  const { browser, page, errors } = await launch({ viewport, mobile });
  try {
    await page.addInitScript(() => { window.__msgs = []; addEventListener('message', e => { if (e.data && e.data.type === 'om:result') window.__msgs.push(e.data); }); });
    await page.goto('http://game.local/3d/torre-medialunas.html?interludio=lale');
    await page.waitForFunction(() => window.__torre);
    await page.locator('[data-skip]').click();
    await page.waitForTimeout(100);
    assert.deepEqual(await page.evaluate(() => window.__msgs), [{ type: 'om:result', grade: 'C', score: 0, skipped: true }]);
  } finally { await browser.close(); }
  assert.deepEqual(errors, []);
}

// KO: bot fino (jitter 2) hasta dejar a Lale sin vida; a mitad de partida se cambia a FR
async function koRun(name, viewport, mobile, interlude) {
  const { browser, page, errors } = await launch({ viewport, mobile });
  const tag = `ko_${name}_${interlude ? 'int' : 'suelto'}`;
  try {
    await page.addInitScript(() => { window.__msgs = []; addEventListener('message', e => { if (e.data && e.data.type === 'om:result') window.__msgs.push(e.data); }); });
    await page.goto('http://game.local/3d/torre-medialunas.html' + (interlude ? '?interludio=lale' : ''));
    await page.waitForFunction(() => window.__torre);
    const play = page.locator('[data-mode] [data-play]:visible').first();
    if (mobile) await play.tap(); else await play.click();
    await page.waitForFunction(() => window.__torre.mode === 'play');
    await page.evaluate(BOT, { jitter: 2, wild: false });
    await page.waitForFunction(() => window.__torre.game.floors.length >= 4 || window.__torre.game.over, null, { timeout: 20000 });
    await page.locator('.lang-sel').first().selectOption('fr');
    assert.equal(await page.locator('#hp-name').textContent(), 'Lale', 'nombre de la barra tras cambiar a FR');
    await page.waitForFunction(() => window.__torre.mode === 'result', null, { timeout: 70000 });
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({ reason: window.__torre.game.reason, hp: window.__torre.game.laleHp, grade: document.getElementById('grade').textContent, over: document.getElementById('result-over').textContent, score: window.__torre.game.score }));
    await shot(page, tag + '_final');
    if (r.reason !== 'ko' && !interlude) assert.ok(!(await page.locator('#grade-sub').textContent()).match(/KO/), 'sin KO real no se dice que Lale quedó KO');
    if (r.reason === 'ko') {
      assert.equal(r.hp, 0); assert.equal(r.grade, 'S'); assert.equal(r.over, 'Lale est K.O. !', 'cartel KO en francés');
      if (interlude) {
        await page.locator('[data-rescue]').click();
        await page.waitForFunction(() => window.__msgs.length >= 1);
        const msgs = await page.evaluate(() => window.__msgs);
        assert.equal(msgs.length, 1, 'un solo om:result: ' + JSON.stringify(msgs));
        assert.ok(msgs[0].grade === 'S' && msgs[0].skipped === false && msgs[0].score === r.score, JSON.stringify(msgs));
      }
    }
    console.log(tag, JSON.stringify(r));
    return r.reason === 'ko';
  } finally { await browser.close(); assert.deepEqual(errors, [], tag + ' errores de consola: ' + errors.join(' | ')); }
}

// horizontal 932x430: el globo de Lale no puede tapar la medialuna que cuelga de Margot
async function landscape() {
  const { browser, page, errors } = await launch({ viewport: { width: 932, height: 430 }, mobile: true });
  try {
    await page.goto('http://game.local/3d/torre-medialunas.html');
    await page.waitForFunction(() => window.__torre);
    await page.locator('[data-mode] [data-play]:visible').first().tap();
    await page.waitForFunction(() => window.__torre.mode === 'play');
    const r = await page.evaluate(() => {
      const b = document.getElementById('lale-bubble'); b.textContent = '¡NOOO, mis medialunas!'; b.classList.add('on');
      const q = s => document.querySelector(s).getBoundingClientRect(), bb = b.getBoundingClientRect(), m = q('#margot-big');
      const hold = { top: m.bottom - 2, bottom: m.bottom + 40, left: 0, right: innerWidth };
      return { hits: bb.top < hold.bottom && bb.bottom > hold.top, bb: [bb.left, bb.top, bb.right, bb.bottom].map(Math.round), mb: Math.round(m.bottom), off: bb.right > innerWidth };
    });
    assert.ok(!r.hits && !r.off, 'el globo de Lale tapa la medialuna o se sale: ' + JSON.stringify(r));
  } finally { await browser.close(); }
  assert.deepEqual(errors, []);
}

const D = { width: 1280, height: 720 }, M = { width: 430, height: 932 };
await Promise.all([
  session('desk', D, false, false), session('desk', D, false, true),
  session('mob', M, true, false), session('mob', M, true, true),
  skip(D, false), landscape(),
]);
// KO en una segunda tanda: con menos navegadores a la vez el bot llega al tiempo
const [ko1, ko2, ko3] = await Promise.all([
  koRun('desk', D, false, false), koRun('mob', M, true, true), koRun('desk', D, false, true),
]);
assert.ok(ko1 || ko2 || ko3, 'al menos una corrida llegó a KO');
assert.ok(ko2 || ko3, 'al menos una corrida de interludio llegó a KO (om:result grade S)');
console.log('torre e2e OK');
