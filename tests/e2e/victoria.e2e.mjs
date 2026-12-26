// Pantalla de victoria (?probar=victoria): prueba táctil en Chromium emulando iPhone 15 Pro Max. NO reemplaza Safari físico.
// Entra tocando ¡JUGAR!, saltea la cuenta tocando la tarjeta, guarda el puntaje, vuelve al menú, y revisa derrota y efectos suaves.
import { launch, check } from './harness.mjs';

const { browser, page: p, errors } = await launch({ viewport: { width: 430, height: 932 }, mobile: true });
try {
  await p.goto('http://game.local/3d/index.html?probar=victoria');
  await p.waitForFunction(() => window.__game?.state === 'menu', null, { timeout: 40000 });
  await p.tap('#btn-play');
  await p.waitForSelector('#screen-result.won', { timeout: 20000 });
  check(await p.isVisible('.win-margot') && await p.isVisible('.victory-sprite'), 'el héroe y Margot festejan juntos');
  await p.tap('.breakdown');
  check(await p.evaluate(() => document.querySelector('#screen-result').classList.contains('counted')), 'tocar la tarjeta saltea la cuenta');
  check(await p.evaluate(() => document.querySelector('#result-total').textContent === Math.round(window.__game.lastResult.total).toLocaleString('es-AR')), 'el puntaje final es el correcto');
  const small = await p.evaluate(() => [...document.querySelectorAll('#screen-result button')].filter((b) => b.getClientRects().length).map((b) => [b.id, b.getBoundingClientRect()]).filter(([, r]) => r.height < 44 || r.width < 44 || r.right > innerWidth || r.left < 0).map(([id]) => id));
  check(!small.length, 'todos los botones se tocan cómodos y entran en pantalla ' + small);
  await p.tap('#btn-result-menu');
  await p.waitForFunction(() => window.__game.state === 'menu');

  // Partida que suma récord: guardar
  const finish = (won) => p.evaluate((w) => { const g = window.__game; g.quickStart('marine'); return new Promise((ok) => { const t = setInterval(() => { if (g.state === 'playing') { clearInterval(t); g.score.addFlat(9000); g.probar = null; g.finish(w); ok(); } }, 50); }); }, won);
  await p.goto('http://game.local/3d/index.html');
  await p.waitForFunction(() => window.__game?.state === 'menu', null, { timeout: 40000 });
  await finish(true);
  await p.fill('#nick', 'Prueba');
  await p.tap('#btn-save');
  await p.waitForSelector('#btn-save.saved');
  check(true, 'guardar el puntaje lo confirma en el botón');
  await p.tap('#btn-show-ranking');
  check(await p.isVisible('#screen-ranking'), 'se abre el ranking');

  await finish(false);
  check(await p.evaluate(() => !document.querySelector('#screen-result').classList.contains('won') && !document.querySelector('#screen-result .festejo')), 'la derrota queda sin festejo');

  await p.emulateMedia({ reducedMotion: 'reduce' });
  await finish(true);
  check(await p.evaluate(() => document.querySelector('#screen-result').classList.contains('counted')), 'con movimiento reducido el resultado aparece entero');
  check(!errors.length, 'sin errores de consola ' + errors.join(' | '));
  console.log('VICTORIA OK');
} finally { await browser.close(); }
