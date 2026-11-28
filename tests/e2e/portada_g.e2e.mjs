// Portada G (la ilustración de Facu): se ve entera, ¡JUGAR! e idioma andan, extras visibles. Chromium emulado, no Safari físico.
import { launch, check, shot } from './harness.mjs';
const rect = (page, sel) => page.evaluate((s) => document.querySelector(s)?.getBoundingClientRect().toJSON(), sel);
for (const [name, opts] of [['chrome', { viewport: { width: 1280, height: 720 } }], ['celu', { viewport: { width: 430, height: 932 }, mobile: true }], ['celu-acostado', { viewport: { width: 932, height: 430 }, mobile: true }]]) {
  const { browser, page, errors } = await launch(opts);
  try {
    await page.goto('http://game.local/3d/index.html');
    await page.waitForFunction(() => window.__game && window.__game.state === 'menu', null, { timeout: 20000 });
    await page.waitForFunction(() => { const i = document.querySelector('.pg-art'); return i && i.complete && i.naturalWidth > 0; });
    const W = opts.viewport.width, H = opts.viewport.height;
    check(await page.$('.pg-art') !== null, `${name}: es la portada G por defecto`);
    const art = await rect(page, '.pg-art'), play = await rect(page, '#btn-play'), pod = await rect(page, '#cover-podium'), boss = await rect(page, '#boss-jump'), mute = await rect(page, '#btn-mute-menu');
    for (const [n, r] of [['arte', art], ['jugar', play], ['podio', pod], ['jefes', boss], ['mute', mute]]) check(r.left >= -1 && r.right <= W + 1 && r.top >= -1 && r.bottom <= H + 1, `${name}: ${n} entra en pantalla ${JSON.stringify([r.left, r.top, r.right, r.bottom].map(Math.round))}`);
    check(play.height >= 40 && play.width >= 100, `${name}: ¡JUGAR! tiene tamaño tocable`);
    await shot(page, 'portada_g_' + name);
    await page.tap('#lang-pick [data-lang="fr"]').catch(() => page.click('#lang-pick [data-lang="fr"]'));
    check(await page.evaluate(() => document.querySelector('#lang-pick [data-lang="fr"]').classList.contains('on')), `${name}: FR cambia el idioma`);
    await page.click('#lang-pick [data-lang="es"]');
    await page.click('#btn-play');
    await page.waitForSelector('#pick-marine', { state: 'visible', timeout: 5000 });
    check(true, `${name}: ¡JUGAR! lleva a elegir héroe`);
    check(errors.length === 0, `${name}: sin errores de consola ${JSON.stringify(errors)}`);
  } finally { await browser.close(); }
}
