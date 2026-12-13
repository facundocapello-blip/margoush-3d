// Portada I («el póster elige», 12/12): prueba como el usuario en Chrome de escritorio (1280×720, mouse)
// y en Chromium táctil emulando iPhone 15 Pro Max (430×932 parado y 932×430 acostado, con zonas seguras simuladas).
// Elige héroe en el selector y en el póster, cambia ES/FR, abre Desafíos y Ranking, arranca de verdad con Douge
// y con Marine desde ¡JUGAR!, y sigue la partida guardada con Continuar. NO reemplaza Safari en un iPhone físico.
// Uso: node tests/e2e/portada_i.e2e.mjs [carpeta de capturas]
import fs from 'node:fs';
import { launch, check } from './harness.mjs';

const OUTDIR = process.argv[2] || 'tests/e2e/out/portada_i';
fs.mkdirSync(OUTDIR, { recursive: true });
const SAVED = { id: 'acto3', heroId: 'douge', score: 18450, time: 612 };
const PERFILES = [
  { name: 'chrome', viewport: { width: 1280, height: 720 }, mobile: false },
  { name: 'iphone', viewport: { width: 430, height: 932 }, mobile: true, insets: { t: 59, b: 34, l: 0, r: 0 } },
  { name: 'iphone-acostado', viewport: { width: 932, height: 430 }, mobile: true, insets: { t: 0, b: 21, l: 59, r: 59 }, corto: true }
];

const rect = (p, s) => p.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length && getComputedStyle(x).visibility !== "hidden"); return e ? e.getBoundingClientRect().toJSON() : null; }, s);
const overlap = (a, b) => a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;

for (const P of PERFILES) {
  console.log('== ' + P.name);
  const { browser, context, page: p, errors } = await launch({ viewport: P.viewport, mobile: P.mobile });
  try {
    await context.addInitScript(({ saved, insets }) => {
      if (!sessionStorage.getItem('pi-seeded')) {
        localStorage.setItem('margoush3d_checkpoint', JSON.stringify(saved));
        localStorage.setItem('margoush3d_hero', 'douge');
        sessionStorage.setItem('pi-seeded', '1');
      }
      if (insets) addEventListener('DOMContentLoaded', () => {
        const st = document.createElement('style');
        st.textContent = `:root{--safe-t:${insets.t}px!important;--safe-b:${insets.b}px!important;--safe-l:${insets.l}px!important;--safe-r:${insets.r}px!important}`;
        document.head.append(st);
      });
    }, { saved: SAVED, insets: P.insets });
    const press = (sel) => (P.mobile ? p.locator(sel).first().tap() : p.locator(sel).first().click());
    const toMenu = async (q = '') => {
      await p.goto('http://game.local/3d/index.html' + q);
      await p.waitForFunction(() => window.__game?.state === 'menu', null, { timeout: 30000 });
      await p.waitForTimeout(700);
    };

    await toMenu();
    check(await p.getAttribute('#screen-menu', 'data-v') === 'i', `${P.name}: la portada por defecto es la I`);
    const { width: W, height: H } = P.viewport, ins = P.insets || { t: 0, b: 0, l: 0, r: 0 };
    // Todo a la vista, dentro de la zona segura, sin pisarse y con toque cómodo
    const sel = { play: '#btn-play', cont: '#btn-continue', douge: '.pi-seg [data-hero="douge"]', marine: '.pi-seg [data-hero="marine"]',
      lang: '#lang-pick', mute: '#btn-mute-menu', desafios: '[data-sheet="challenges"]', ranking: '#btn-ranking' };
    const R = {};
    for (const [k, s] of Object.entries(sel)) R[k] = await rect(p, s);
    for (const [k, r] of Object.entries(R)) {
      check(!!r, `${P.name}: se ve ${k}`);
      check(r.left >= ins.l - 1 && r.right <= W - ins.r + 1 && r.top >= ins.t - 1 && r.bottom <= H - ins.b + 1, `${P.name}: ${k} queda dentro de la zona segura ${JSON.stringify([r.left, r.top, r.right, r.bottom].map(Math.round))}`);
      check(r.height >= 44 && r.width >= 44, `${P.name}: ${k} se toca cómodo (${Math.round(r.width)}×${Math.round(r.height)})`);
    }
    const keys = Object.keys(R);
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++)
      if (!(keys[i] === 'lang' && keys[j] === 'mute')) check(!overlap(R[keys[i]], R[keys[j]]), `${P.name}: ${keys[i]} no pisa ${keys[j]}`);
    check(R.play.height >= R.cont.height && R.play.width * R.play.height > R.cont.width * R.cont.height, `${P.name}: ¡JUGAR! es el botón más grande`);
    check(/Acto 3 · París/.test(await p.textContent('#continue-where')) && /DOUGE/i.test(await p.textContent('#continue-where')), `${P.name}: Continuar dice con quién y dónde sigue`);
    check(/con Douge/.test(await p.textContent('#btn-play')), `${P.name}: ¡JUGAR! dice «con Douge»`);
    await p.screenshot({ path: `${OUTDIR}/${P.name}-1-douge.png` });

    // Elegir a Marine con el selector: insignia, reflector y etiqueta cambian; se recuerda
    await press(sel.marine);
    await p.waitForTimeout(800);
    check(await p.getAttribute(sel.marine, 'aria-pressed') === 'true' && await p.getAttribute(sel.douge, 'aria-pressed') === 'false', `${P.name}: el selector marca a Marine`);
    check(/con Marine/.test(await p.textContent('#btn-play')), `${P.name}: ¡JUGAR! pasa a «con Marine»`);
    check(await p.evaluate(() => getComputedStyle(document.querySelector('.pi-tag[data-for="marine"]')).opacity) === '1', `${P.name}: la etiqueta MARINE aparece sobre el póster`);
    check(await p.evaluate(() => localStorage.getItem('margoush3d_hero')) === 'marine', `${P.name}: se guarda Marine como héroe`);
    check(/DOUGE/i.test(await p.textContent('#continue-where')), `${P.name}: Continuar sigue siendo la partida de Douge`);
    await p.screenshot({ path: `${OUTDIR}/${P.name}-2-marine.png` });
    const face = await rect(p, '.pi-face[data-hero="douge"]');
    if (P.mobile) await p.touchscreen.tap(face.left + face.width / 2, face.top + face.height / 2); else await p.mouse.click(face.left + face.width / 2, face.top + face.height / 2);
    await p.waitForTimeout(500);
    check(await p.getAttribute(sel.douge, 'aria-pressed') === 'true', `${P.name}: tocar la cara de Douge en el póster lo elige`);
    check(await p.evaluate(() => window.__game.ctx.audio.current) === 'menu', `${P.name}: tras el primer toque suena la música de la portada`);

    // Idioma
    await press('#lang-pick [data-lang="fr"]');
    await p.waitForTimeout(300);
    const playFr = (await p.textContent('#btn-play')).replace(/\s+/g, ' ').trim();
    check(/JOUER !/.test(playFr) && /avec Douge/.test(playFr), `${P.name}: en francés dice «${playFr}»`);
    check(/Défis/.test(await p.textContent(sel.desafios)) && /CONTINUER/.test(await p.textContent('#btn-continue')), `${P.name}: Défis y CONTINUER traducidos`);
    await p.screenshot({ path: `${OUTDIR}/${P.name}-3-fr.png` });
    const frR = { play: await rect(p, '#btn-play'), lang: await rect(p, '#lang-pick'), d: await rect(p, sel.desafios), r: await rect(p, sel.ranking) };
    check(!overlap(frR.r, frR.lang) && frR.r.right <= W, `${P.name}: «Classement» entra sin pisar el idioma`);
    await press('#lang-pick [data-lang="es"]');

    // Desafíos y Ranking
    await press(sel.desafios);
    await p.waitForTimeout(400);
    check(await p.evaluate(() => document.getElementById('ph-sheet').open), `${P.name}: Desafíos abre la hoja`);
    await press('.ph-x');
    await p.waitForTimeout(300);
    check(!(await p.evaluate(() => document.getElementById('ph-sheet').open)), `${P.name}: la hoja se cierra`);
    await press(sel.ranking);
    await p.waitForTimeout(500);
    check(await p.evaluate(() => !document.getElementById('screen-ranking')?.classList.contains('hidden')), `${P.name}: Ranking abre su pantalla`);

    // Arranque real con cada héroe desde ¡JUGAR!
    for (const hero of ['douge', 'marine']) {
      await toMenu();
      await press(`.pi-seg [data-hero="${hero}"]`);
      await p.waitForTimeout(250);
      await press('#btn-play');
      await p.waitForFunction((h) => window.__game.state !== 'menu' && window.__game.heroId === h, hero, { timeout: 15000 });
      await p.waitForTimeout(1600);
      const st = await p.evaluate(() => ({ state: window.__game.state, hero: window.__game.heroId, music: window.__game.ctx.audio.current }));
      check(st.hero === hero, `${P.name}: ¡JUGAR! arranca con ${hero} (${JSON.stringify(st)})`);
      await p.screenshot({ path: `${OUTDIR}/${P.name}-4-arranque-${hero}.png` });
      await toMenu();
      check(await p.getAttribute(`.pi-seg [data-hero="${hero}"]`, 'aria-pressed') === 'true', `${P.name}: al volver, ${hero} sigue elegido`);
    }
    // Continuar sigue con el héroe guardado aunque esté elegida Marine
    await p.evaluate((s) => localStorage.setItem('margoush3d_checkpoint', JSON.stringify(s)), SAVED);
    await toMenu();
    await press('.pi-seg [data-hero="marine"]');
    await press('#btn-continue');
    await p.waitForFunction(() => window.__game.state !== 'menu', null, { timeout: 15000 });
    await p.waitForTimeout(1200);
    const cs = await p.evaluate(() => ({ hero: window.__game.heroId, cp: window.__game.checkpoint?.id }));
    check(cs.hero === 'douge' && cs.cp === 'acto3', `${P.name}: Continuar retoma a Douge en el Acto 3 (${JSON.stringify(cs)})`);
    await p.screenshot({ path: `${OUTDIR}/${P.name}-5-continuar.png` });
    check(errors.length === 0, `${P.name}: sin errores de consola ${JSON.stringify(errors)}`);
  } finally { await browser.close(); }
}
console.log('PORTADA I OK');
