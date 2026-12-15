// Muestra del pulido gráfico (?gfx=1) contra la versión actual (?gfx=0), en celu vertical emulado (Chromium, no Safari).
import { launch, check, shot } from './harness.mjs';
const TRAMOS = (process.argv[2] || 'caminito,chaky,cepi,paris').split(',');
for (const t of TRAMOS) for (const g of ['0', '1']) {
  const { browser, page, errors } = await launch({ viewport: { width: 430, height: 932 }, mobile: true });
  try {
    await page.goto(`http://game.local/3d/index.html?probar=${t}&gfx=${g}`);
    await page.waitForFunction(() => window.__game && window.__game.state === 'menu', null, { timeout: 30000 });
    await page.evaluate(() => document.querySelector('#press-start')?.click());
    await page.waitForTimeout(400);
    await page.evaluate(() => document.querySelector('#btn-play')?.click());
    await page.waitForTimeout(6500);
    await shot(page, `gfx_${t}_${g}`);
    check(errors.length === 0, `sin errores ${t} gfx=${g} ` + JSON.stringify(errors.slice(0, 3)));
  } finally { await browser.close(); }
}
