// Prueba E2E del duelo combinado Margot + Chaky 3D (escritorio 1280x720 + emulación iPhone 15 Pro Max 430x932 táctil).
// Chromium emulado en ambos perfiles: no reemplaza la prueba en Safari físico.
import { launch, check, shot } from './harness.mjs';

const LANE_KEYS = ['ArrowLeft', 'ArrowUp', 'Space', 'ArrowRight', 'ArrowDown'];
const PROFILES = [
  { name: 'desktop', opts: { viewport: { width: 1280, height: 720 } }, touch: false, hero: 'douge' },
  { name: 'mobile', opts: { viewport: { width: 430, height: 932 }, mobile: true }, touch: true, hero: 'marine' }
];

async function enterChaky(page, url, hero, touch) {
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
  await page.waitForSelector('#arena-ui .piu.has-toy', { timeout: 15000 });
}

for (const P of PROFILES) {
  console.log('== chaky_margot_3d ' + P.name);
  const { browser, page, errors } = await launch(P.opts);
  try {
    await enterChaky(page, 'http://game.local/3d/index.html?probar=chaky', P.hero, P.touch);

    // Verificar iconos musicales de Margot en los 5 receptores
    const recIcons = await page.locator('#arena-ui .rec .toy-ico').count();
    check(recIcons === 5, '5 iconos de Margot en receptores (' + recIcons + ') en ' + P.name);

    // Saltar intro con interacción real
    if (P.touch) {
      await page.touchscreen.tap(215, 420);
    } else {
      await page.keyboard.press('Space');
    }

    // Esperar a que cargue Chaky 3D por defecto y entre a fight
    await page.waitForFunction(() => {
      const a = window.__game?.arena?.state;
      return a && a.scene === 'fight' && a.bossModel === '3d';
    }, null, { timeout: 15000 });

    // Esperar a que baje una nota cerca de su receptor y tocarla con control real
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
        bossClip: a.bossClip,
        margotCell: a.margot?.cell,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1
      };
    });

    check(after.bossModel === '3d', 'Chaky 3D activo por defecto en ' + P.name);
    check(after.bossClip === 'Hit', 'Chaky 3D reacciona con clip Hit en ' + P.name + ' (fue ' + after.bossClip + ')');
    check(after.margotCell === 3, 'Margot festeja al acertar en ' + P.name + ' (cell=' + after.margotCell + ')');
    check(!after.overflow, 'sin desborde horizontal en ' + P.name);

    await shot(page, 'chaky_margot_3d_' + P.name);
    check(errors.length === 0, 'sin errores de consola en ' + P.name + ' ' + JSON.stringify(errors));
  } catch (err) {
    console.log('ERR ' + P.name + ':', err?.stack || err);
    throw err;
  } finally {
    await browser.close();
  }
}

// Verificar respaldo ?modelo=sprite
console.log('== chaky_margot_3d sprite fallback');
{
  const { browser, page, errors } = await launch({ viewport: { width: 1280, height: 720 } });
  try {
    await enterChaky(page, 'http://game.local/3d/index.html?probar=chaky&modelo=sprite', 'douge', false);
    const model = await page.evaluate(() => window.__game?.arena?.state?.bossModel);
    check(model === 'sprite', 'respaldo ?modelo=sprite mantiene sprite (fue ' + model + ')');
    check(errors.length === 0, 'sin errores de consola en sprite fallback ' + JSON.stringify(errors));
  } catch (err) {
    console.log('ERR sprite:', err?.stack || err);
    throw err;
  } finally {
    await browser.close();
  }
}
console.log('OK chaky_margot_3d e2e');
