// Regresión visual anti-solapamiento y salida universal (Desktop 1280x720, iPhone 15 Pro Max vertical 430x932 y horizontal 932x430, ES/FR)
// Nota: corre en Chromium emulado (no Safari físico).
import { launch, check, shot } from './harness.mjs';

const vpFilter = process.argv[2];
const VIEWPORTS = [
  { name: 'desktop', viewport: { width: 1280, height: 720 }, mobile: false },
  { name: 'portrait', viewport: { width: 430, height: 932 }, mobile: true },
  { name: 'landscape', viewport: { width: 932, height: 430 }, mobile: true }
].filter(v => !vpFilter || v.name === vpFilter);

function overlapAreaExpr() {
  return `((a, b) => {
    if (!a || !b || a.contains(b) || b.contains(a)) return 0;
    const ok = el => {
      if (el.hidden || el.classList.contains('hidden')) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    };
    if (!ok(a) || !ok(b)) return 0;
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const ox = Math.max(0, Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left));
    const oy = Math.max(0, Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top));
    return Math.round(ox * oy);
  })`;
}

async function pairOverlap(page, selA, selB) {
  return page.evaluate(([a, b, fn]) => {
    const ov = eval(fn);
    return ov(document.querySelector(a), document.querySelector(b));
  }, [selA, selB, overlapAreaExpr()]);
}

async function isVisible(page, sel) {
  return page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el || el.hidden || el.classList.contains('hidden')) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  }, sel);
}

async function openProbar(page, id, lang, targetState) {
  await page.goto(`http://game.local/3d/index.html?probar=${id}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__game && window.__game.state === 'menu', null, { timeout: 15000 });
  await page.evaluate((l) => {
    localStorage.setItem('margoush3d_lang', l);
    document.querySelector(`#lang-pick [data-lang="${l}"], .ph-lang [data-lang="${l}"]`)?.click();
    document.querySelector('#btn-play')?.click();
  }, lang);
  await page.waitForFunction((st) => window.__game.state === st, targetState, { timeout: 15000 });
  await page.waitForTimeout(650);
}

for (const vp of VIEWPORTS) {
  const { browser, page, errors } = await launch({ viewport: vp.viewport, mobile: vp.mobile });
  try {
    // 1. Persecución BYD (ES y FR)
    for (const lang of ['es', 'fr']) {
      await openProbar(page, 'persecucion', lang, 'chase');
      const o1 = await pairOverlap(page, '#chase-tip', '#banner');
      const o2 = await pairOverlap(page, '#chase-tip', '.hud-left');
      const o3 = await pairOverlap(page, '#chase-tip', '.hud-center');
      const o4 = await pairOverlap(page, '#byd-coach', '#banner');
      check(o1 === 0 && o2 === 0 && o3 === 0 && o4 === 0, `${vp.name}/${lang} persecucion sin solapamientos (tip/banner=${o1}, left=${o2}, center=${o3}, coach=${o4})`);
      if (vp.name === 'landscape' && lang === 'fr') await shot(page, `audit_chase_${vp.name}_${lang}`);
    }

    // 2. Bonus BYD
    await openProbar(page, 'byd', 'es', 'bonus');
    const oBonus = await pairOverlap(page, '.hud-center', '#boss-bar');
    check(oBonus === 0, `${vp.name} bonus BYD .hud-center vs #boss-bar = ${oBonus}`);
    if (vp.name === 'portrait') await shot(page, `audit_bonus_${vp.name}`);

    // 3. Las arenas 3D principales (Chaky, Cepi, Lale)
    await page.goto('http://game.local/3d/index.html', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__game && window.__game.state === 'menu', null, { timeout: 15000 });
    const arenaLang = vp.name === 'landscape' ? 'fr' : 'es';
    await page.evaluate((l) => {
      localStorage.setItem('margoush3d_lang', l);
      document.querySelector(`#lang-pick [data-lang="${l}"], .ph-lang [data-lang="${l}"]`)?.click();
    }, arenaLang);
    for (const [boss, targetState] of [['chaky', 'arena'], ['cepi', 'arena-cepi'], ['lale', 'arena-lale']]) {
      await page.evaluate((id) => {
        window.__game.goMenu();
        document.querySelector(`#boss-jump [data-probar="${id}"]`)?.click();
      }, boss);
      await page.waitForFunction((st) => window.__game.state === st, targetState, { timeout: 25000 });
      await page.waitForTimeout(700);
      const oBar = await pairOverlap(page, '.hud-center', '#boss-bar');
      const oTell = await pairOverlap(page, '#boss-bar', '.cepi-tell');
      const oCue = await pairOverlap(page, '#boss-bar', '.pinky-margot-cue');
      check(oBar === 0 && oTell === 0 && oCue === 0, `${vp.name}/${arenaLang} arena ${boss} sin solapamientos (bar=${oBar}, tell=${oTell}, cue=${oCue})`);
      if (vp.name !== 'desktop' || boss === 'cepi') await shot(page, `audit_arena_${boss}_${vp.name}`);
    }

    // 4. Minijuego: Torre de medialunas (desktop y landscape overlap .hud vs mute)
    await page.goto(`http://game.local/3d/torre-medialunas.html?lang=es`);
    await page.waitForSelector('[data-play]', { timeout: 10000 });
    await page.click('[data-play]');
    await page.waitForTimeout(400);
    const oTorre = await pairOverlap(page, '.hud', '[data-mute]');
    const torreBack = await isVisible(page, '#bar-back');
    const torreMenu = await isVisible(page, '#btn-menu');
    check(oTorre === 0, `${vp.name} torre-medialunas .hud vs [data-mute] = ${oTorre}`);
    check(torreBack && !torreMenu, `${vp.name} torre-medialunas solo 1 botón de salida`);
    if (vp.name === 'desktop') await shot(page, `audit_torre_${vp.name}`);

    // 5. Minijuego: Crayones en modo interludio (card debe mantener #btn-menu visible)
    await page.goto(`http://game.local/3d/crayones.html?interludio=pinky&lang=fr`);
    await page.waitForSelector('#btn-menu', { timeout: 10000 });
    await page.waitForTimeout(300);
    const crayMenuVis = await isVisible(page, '#btn-menu');
    const crayBackVis = await isVisible(page, '#btn-back');
    check(crayMenuVis && !crayBackVis, `${vp.name} crayones interludio card mantiene #btn-menu visible y oculta #btn-back`);
    if (vp.name === 'portrait') await shot(page, `audit_crayones_card_${vp.name}`);

    // 6. Minijuego: Shhh (standalone solo #btn-back; interludio solo #btn-menu; sin prompt nativo)
    await page.goto(`http://game.local/3d/shhh.html?lang=es`);
    await page.waitForSelector('#btn-back', { timeout: 10000 });
    await page.waitForTimeout(300);
    const shhhBack = await isVisible(page, '#btn-back');
    const shhhMenu = await isVisible(page, '#btn-menu');
    const hasNameSheet = await page.evaluate(() => !!document.getElementById('name-sheet'));
    check(shhhBack && !shhhMenu, `${vp.name} shhh standalone solo muestra ‹ Volver (no ambos botones)`);
    check(hasNameSheet, `${vp.name} shhh tiene modal inline #name-sheet (sin window.prompt)`);
    if (vp.name === 'landscape') await shot(page, `audit_shhh_menu_${vp.name}`);

    // 7. Minijuego: ¡Otra, Margot! (.settings vs h1, pose scared correcta)
    await page.goto(`http://game.local/3d/otra-margot.html?lang=es`);
    await page.waitForSelector('.sheet h1', { timeout: 10000 });
    await page.waitForTimeout(300);
    const oOtra = await pairOverlap(page, '.settings', '.sheet h1');
    const scaredSrc = await page.getAttribute('.pose.scared', 'src');
    check(oOtra === 0, `${vp.name} otra-margot .settings vs h1 = ${oOtra}`);
    check(scaredSrc && scaredSrc.includes('arena_margot_scared'), `${vp.name} otra-margot scared usa arena_margot_scared.webp (${scaredSrc})`);
    if (vp.name === 'landscape') await shot(page, `audit_otra_cover_${vp.name}`);

    // 8. Minijuego: Cuadrá la caja
    await page.goto(`http://game.local/3d/cuadra-caja.html?lang=es`);
    await page.waitForSelector('#back-link', { timeout: 10000 });
    await page.waitForTimeout(300);
    const cuadraBack = await isVisible(page, '#back-link');
    const cuadraMenu = await isVisible(page, '#btn-menu');
    check(cuadraBack && !cuadraMenu, `${vp.name} cuadra-caja solo muestra ‹ Volver`);

    check(errors.length === 0, `${vp.name} sin errores de consola (${errors.join('; ')})`);
  } finally {
    await browser.close();
  }
}

console.log('ALL OVERLAP AUDIT E2E CHECKS PASSED');
