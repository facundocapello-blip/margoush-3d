// Pausa en persecuciones y peleas: las capas táctiles del juego no pueden tapar el menú de pausa
// (bug del 12/12: #chase-pad se comía el toque en SEGUIR). También: el Acto 4 entra directo al Galpón.
import { launch, check, OUT } from './harness.mjs';

const MODES = ['persecucion', 'paris', 'campo', 'caminito', 'byd', 'cepi', 'lale', 'pinky']; // Facu usa la misma capa #arena-ui y su atajo pide clave
const PROFILES = [{ name: 'iphone', viewport: { width: 430, height: 932 }, mobile: true }, { name: 'chrome', viewport: { width: 1280, height: 720 } }];

for (const P of PROFILES) {
  console.log('==', P.name);
  const { browser, page: p, errors } = await launch(P);
  const press = (s) => P.mobile ? p.tap(s, { timeout: 20000 }) : p.click(s, { timeout: 20000 });
  const state = () => p.evaluate(() => window.__game.state);
  const open = async (query) => {
    await p.goto('http://game.local/3d/index.html' + query);
    await p.waitForFunction(() => window.__game?.state === 'menu', null, { timeout: 40000 });
  };
  for (const mode of MODES) {
    await open(`?probar=${mode}`);
    await p.waitForTimeout(600);
    await press('#btn-play');
    await p.waitForFunction(() => /^(chase|bonus|arena)/.test(window.__game.state) || !!document.querySelector('iframe'), null, { timeout: 60000 });
    await p.waitForTimeout(1200);
    const before = await state();
    if (await p.locator('iframe').count()) { console.log('ok - ', `${P.name} ${mode}: corre en iframe propio, sin capas del juego`); continue; }
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => window.__game.state === 'paused', null, { timeout: 5000 });
    const covered = await p.evaluate(() => [...document.querySelectorAll('#btn-resume, #btn-restart, #btn-home, #btn-reduce-fx')].filter((b) => {
      const r = b.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !(t === b || b.contains(t));
    }).map((b) => b.id));
    check(covered.length === 0, `${P.name} ${mode}: menú de pausa libre ${covered.join(' ')}`);
    if (mode === 'persecucion') await p.screenshot({ path: `${OUT}/pausa-${P.name}.png`, timeout: 90000 });
    await press('#btn-resume');
    await p.waitForTimeout(400);
    check(await state() === before, `${P.name} ${mode}: SEGUIR vuelve a «${before}»`);
  }
  // Continuar desde el Acto 4: escena del Galpón, sin persecución en auto
  await p.goto('http://game.local/3d/index.html');
  await p.evaluate(() => localStorage.setItem('margoush3d_checkpoint', JSON.stringify({ id: 'acto4', heroId: 'douge', score: 100, time: 60 })));
  await open('');
  await press('#btn-continue');
  await p.waitForFunction(() => window.__game.state !== 'menu' && window.__game.state !== 'curtain', null, { timeout: 30000 });
  check(await state() === 'intro' && !(await p.locator('#chase-pad, #chase-ui').count()), `${P.name}: Acto 4 entra a la escena del Galpón, sin auto`);
  await p.waitForTimeout(3000);
  await p.screenshot({ path: `${OUT}/galpon-${P.name}.png`, timeout: 90000 });
  check(errors.length === 0, `${P.name}: consola sin errores ${errors.join(' | ')}`);
  await browser.close();
}
console.log('PAUSA OK');
