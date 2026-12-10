// La historia en video (?historia=video): JUGAR → video de la intro → SALTAR → arena de Chaky; un video termina y
// abre el interludio; video caído (503) → Reintentar/Saltar/Volver al menú; Safari bloquea el sonido → «▶ VER»;
// subtítulos en francés; salir al menú corta el video. Chromium emulado: NO reemplaza la prueba en Safari físico.
import fs from 'node:fs';
import { launch, check, shot } from './harness.mjs';

const subs = id => JSON.parse(fs.readFileSync(new URL(`../../3d/assets/cine/subs/${id}.json`, import.meta.url), 'utf8')).cues;
const PERFILES = [
  { name: 'chrome', opts: { viewport: { width: 1280, height: 720 } }, touch: false },
  { name: 'celu', opts: { viewport: { width: 430, height: 932 }, mobile: true }, touch: true }
];

async function session(P, { query = 'historia=video', routes = [], init = null, lang = 'es' } = {}) {
  const s = await launch({ ...P.opts, routes });
  await s.page.addInitScript(([lang, init]) => {
    localStorage.setItem('margoush3d_lang', lang);
    if (init) (0, eval)(init);
  }, [lang, init]);
  await s.page.goto('http://game.local/3d/index.html?' + query);
  await s.page.waitForFunction(() => window.__game?.state === 'menu', null, { timeout: 20000 });
  s.tap = async sel => {
    const loc = s.page.locator(sel).first();
    if (P.touch) await loc.tap(); else await loc.click();
  };
  await s.tap('#screen-menu');
  await s.page.waitForTimeout(400);
  return s;
}
const playing = page => page.waitForFunction(() => {
  const v = document.querySelector('#video-cine video');
  return window.__game.state === 'video' && v && !v.paused && v.currentTime > 0.3;
}, null, { timeout: 12000 });

for (const P of PERFILES) {
  console.log('== ' + P.name);
  const name = (n) => `video_cine_${n}_${P.name}`;

  // 1) JUGAR → intro en video con subtítulo → SALTAR → Chaky
  let s = await session(P);
  try {
    await s.tap('#btn-play');
    await playing(s.page);
    check(true, 'JUGAR arranca el video de la intro');
    await s.page.waitForFunction(t => document.querySelector('#video-cine .cine-sub')?.textContent === t, subs('intro')[0].es, { timeout: 5000 });
    check(true, 'se ve el subtítulo en castellano');
    check(await s.page.evaluate(() => JSON.parse(localStorage.getItem('margoush3d_checkpoint')).id === 'chaky'), 'queda guardado el checkpoint de Chaky');
    await shot(s.page, name('intro'));
    await s.tap('#video-cine .cine-skip');
    await s.page.waitForFunction(() => window.__game.state === 'arena', null, { timeout: 15000 });
    check(await s.page.evaluate(() => document.querySelector('#video-cine').classList.contains('hidden')), 'SALTAR lleva a la arena de Chaky');
    await shot(s.page, name('chaky'));
    check(s.errors.length === 0, 'sin errores de consola ' + JSON.stringify(s.errors));
  } finally { await s.browser.close(); }

  // 2) ?probar=video-post_chaky: al terminar el video abre ¡Otra, Margot!
  s = await session(P, { query: 'probar=video-post_chaky&historia=video' });
  try {
    await s.tap('#btn-play');
    await playing(s.page);
    await s.page.waitForFunction(() => document.querySelector('#interlude-frame')?.src.includes('otra-margot.html'), null, { timeout: 20000 });
    check(true, 'al terminar el video de Chaky se abre ¡Otra, Margot!');
    check(s.errors.length === 0, 'sin errores de consola ' + JSON.stringify(s.errors));
  } finally { await s.browser.close(); }

  // 3) El video no carga: a los 8 s Reintentar/Saltar/Volver al menú; Saltar → Chaky
  s = await session(P, { routes: [['**/cine/intro.mp4', r => r.fulfill({ status: 503, body: 'no' })]] });
  try {
    await s.tap('#btn-play');
    await s.page.locator('#video-cine button', { hasText: 'Reintentar' }).waitFor({ timeout: 12000 });
    const labels = await s.page.locator('#video-cine .interlude-recovery-actions button').allTextContents();
    check(labels.join('|') === 'Reintentar|Saltar|Volver al menú', 'video caído: ' + labels.join(' / '));
    await shot(s.page, name('caido'));
    await s.tap('#video-cine .interlude-recovery-actions button:text-is("Saltar")');
    await s.page.waitForFunction(() => window.__game.state === 'arena', null, { timeout: 15000 });
    check(true, 'Saltar lleva a la arena de Chaky');
    check(s.errors.length === 0, 'sin errores de consola ' + JSON.stringify(s.errors));
  } finally { await s.browser.close(); }

  // 4) El navegador no deja sonar el video: «▶ VER» y ese toque lo reproduce
  const block = `{ const real = HTMLMediaElement.prototype.play; window.__allow = false;
    HTMLMediaElement.prototype.play = function () { return window.__allow ? real.call(this) : Promise.reject(new DOMException('bloqueado', 'NotAllowedError')); }; }`;
  s = await session(P, { init: block });
  try {
    await s.tap('#btn-play');
    await s.page.locator('#video-cine button', { hasText: '▶ VER' }).waitFor({ timeout: 8000 });
    await shot(s.page, name('ver'));
    await s.page.evaluate(() => { window.__allow = true; });
    await s.tap('#video-cine button:has-text("▶ VER")');
    await playing(s.page);
    check(true, 'con el sonido bloqueado aparece «▶ VER» y al tocarlo se ve el video');
    await s.page.evaluate(() => window.__game.goMenu());
    check(await s.page.evaluate(() => {
      const v = document.querySelector('#video-cine video');
      return window.__game.state === 'menu' && v.paused && !v.getAttribute('src') && document.querySelector('#video-cine').classList.contains('hidden');
    }), 'volver al menú corta y libera el video');
    check(s.errors.length === 0, 'sin errores de consola ' + JSON.stringify(s.errors));
  } finally { await s.browser.close(); }

  // 5) Francés con Marine: subtítulo en francés
  s = await session(P, { lang: 'fr', query: 'historia=video' });
  try {
    await s.page.evaluate(() => localStorage.setItem('margoush3d_hero', 'marine'));
    await s.tap('#btn-play');
    await playing(s.page);
    await s.page.waitForFunction(t => document.querySelector('#video-cine .cine-sub')?.textContent === t, subs('intro')[0].fr, { timeout: 5000 });
    check(true, 'en francés el subtítulo es el del JSON en francés');
    check(await s.page.locator('#video-cine .cine-skip').textContent() === 'PASSER ⏭', 'el botón dice PASSER');
    await shot(s.page, name('fr'));
    check(s.errors.length === 0, 'sin errores de consola ' + JSON.stringify(s.errors));
  } finally { await s.browser.close(); }
}
