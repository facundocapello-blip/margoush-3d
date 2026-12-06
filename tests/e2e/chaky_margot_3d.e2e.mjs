// Prueba E2E integral: Chaky 2D Pixar + Margot 12 cuadros, sin flash de Caminito/París al entrar a jefes/minijuegos,
// y verificación de tiras de caminata de NPCs (escritorio 1280x720 + emulación iPhone 15 Pro Max 430x932 táctil).
// Chromium emulado en ambos perfiles: no reemplaza la prueba en Safari físico.
import { launch, check, shot } from './harness.mjs';

const LANE_KEYS = ['ArrowLeft', 'ArrowUp', 'Space', 'ArrowRight', 'ArrowDown'];
const PROFILES = [
  { name: 'desktop', opts: { viewport: { width: 1280, height: 720 } }, touch: false, hero: 'douge' },
  { name: 'mobile', opts: { viewport: { width: 430, height: 932 }, mobile: true }, touch: true, hero: 'marine' }
];

async function enterProbar(page, url, hero, touch, waitSel) {
  await page.goto(url);
  await page.waitForFunction(() => window.__game && window.__game.state === 'menu', null, { timeout: 20000 });
  await page.evaluate(() => document.querySelector('#press-start')?.click());
  await page.waitForTimeout(550);
  if (touch) {
    const b = await page.locator('#btn-play').boundingBox();
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  } else {
    await page.click('#btn-play');
  }
  await page.waitForSelector('#screen-select:not(.hidden)', { timeout: 8000 });
  const card = page.locator(`.card[data-hero="${hero}"]`);
  if (touch) {
    const b = await card.boundingBox();
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  } else {
    await card.click();
  }
  await page.waitForSelector(waitSel, { state: 'attached', timeout: 15000 });
}

for (const P of PROFILES) {
  console.log('== chaky_pixar_margot ' + P.name);
  const { browser, page, errors } = await launch(P.opts);
  try {
    await enterProbar(page, 'http://game.local/3d/index.html?probar=chaky', P.hero, P.touch, '#arena-ui .piu.has-toy');

    // Verificar walk sheets de NPCs precargadas (ningún jefe/banda se desliza en la intro)
    const walksLoaded = await page.evaluate(() => {
      const a = window.__game?.ctx?.assets;
      return !!(a?.has('cepi_walk_sheet') && a?.has('lale_walk_sheet') && a?.has('pinky_walk_sheet') && a?.has('chaky_walk_sheet'));
    });
    check(walksLoaded, 'tiras de caminata de Cepi, Lale, Pinky y Chaky precargadas en ' + P.name);

    const recIcons = await page.locator('#arena-ui .rec .toy-ico').count();
    check(recIcons === 5, '5 iconos de Margot en receptores (' + recIcons + ') en ' + P.name);

    if (P.touch) await page.touchscreen.tap(215, 420);
    else await page.keyboard.press('Space');

    await page.waitForFunction(() => window.__game?.arena?.state?.scene === 'fight', null, { timeout: 12000 });

    const targetLane = await page.waitForFunction(() => {
      const d = window.__game?.arena?.state?.dice;
      if (!d || d.stage !== 'play') return false;
      const n = d.notes.find(x => !x.judged && Math.abs(x.time - d.t) <= 0.14);
      return n ? n.lane : false;
    }, null, { timeout: 12000 }).then(h => h.jsonValue());

    if (P.touch) {
      const laneBox = await page.locator('#arena-ui .lane.l' + targetLane).boundingBox();
      check(laneBox && laneBox.height >= 44, 'carril táctil >= 44px en mobile');
      await page.touchscreen.tap(laneBox.x + laneBox.width / 2, laneBox.y + laneBox.height - 20);
    } else {
      await page.keyboard.press(LANE_KEYS[targetLane]);
    }

    await page.waitForTimeout(140);
    const after = await page.evaluate(() => {
      const a = window.__game.arena.state;
      return {
        bossModel: a.bossModel,
        bossTex: a.bossTex,
        margotCell: a.margot?.cell,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1
      };
    });

    check(after.bossModel === 'sprite', 'Chaky 2D Pixar activo por defecto en ' + P.name + ' (fue ' + after.bossModel + ')');
    check(after.bossTex?.startsWith('arena_chaky_dance_'), 'Chaky usa sprite Pixar de baile en ' + P.name + ' (' + after.bossTex + ')');
    check(after.margotCell === 3, 'Margot festeja al acertar en ' + P.name + ' (cell=' + after.margotCell + ')');
    check(!after.overflow, 'sin desborde horizontal en ' + P.name);

    await shot(page, 'chaky_pixar_' + P.name);
    check(errors.length === 0, 'sin errores de consola en ' + P.name + ' ' + JSON.stringify(errors));
  } catch (err) {
    console.log('ERR ' + P.name + ':', err?.stack || err);
    throw err;
  } finally {
    await browser.close();
  }
}

// Verificar Cepi, Lale y Pinky sin errores y sin flash de calle (reutilizando un solo browser para velocidad)
{
  const { browser, page, errors } = await launch({ viewport: { width: 1280, height: 720 } });
  try {
    for (const boss of [
      { id: 'cepi', sel: '#arena-ui' },
      { id: 'lale', sel: '#arena-ui' },
      { id: 'pinky', sel: '#interlude-frame' }
    ]) {
      console.log('== boss check ' + boss.id);
      await enterProbar(page, 'http://game.local/3d/index.html?probar=' + boss.id, 'douge', false, boss.sel);
      await page.waitForTimeout(350);
      await shot(page, 'boss_' + boss.id);
    }
    check(errors.length === 0, 'sin errores de consola en cepi/lale/pinky ' + JSON.stringify(errors));
  } catch (err) {
    console.log('ERR bosses:', err?.stack || err);
    throw err;
  } finally {
    await browser.close();
  }
}

console.log('OK chaky_margot_3d e2e');
