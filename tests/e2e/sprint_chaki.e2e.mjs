// Sprint «cumple de Chaki»: se juega como un familiar sin experiencia, con entrada real.
// Caminito (llegando con 1 corazón) → mini-escena → BIG CHAKY → persecución del BYD.
// Perfiles: Chrome escritorio 1280×720 (teclado) y emulación táctil 430×932 (dedos sobre los carriles).
// Mismo Chromium en ambos: NO reemplaza la prueba en Safari físico.
import { launch, open, check, shot } from './harness.mjs';

const G = (page, fn, arg) => page.evaluate(fn, arg);
const PERFILES = [
  { name: 'chrome', opts: { viewport: { width: 1280, height: 720 } }, touch: false },
  { name: 'celu', opts: { viewport: { width: 430, height: 932 }, mobile: true }, touch: true }
];
const KEYS = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];

async function tapLane(page, P, lane) {
  if (!P.touch) { await page.keyboard.press(KEYS[lane]); return; }
  const b = await page.locator('#arena-ui .lane.l' + lane).boundingBox();
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height * 0.8);
}

for (const P of PERFILES) {
  console.log('== ' + P.name);
  const { browser, page, errors } = await launch(P.opts);
  try {
    await open(page);
    // 1) Caminito desde su checkpoint, llegando con un solo corazón
    await G(page, () => window.__game.resumeAt({ id: 'calle', heroId: 'douge', score: 0, time: 0 }));
    await page.waitForFunction(() => window.__game.state === 'chase', null, { timeout: 20000 });
    await G(page, () => { window.__game.hero.hp = 1; });
    const len = await G(page, () => window.__game.chase.state.length);
    await page.keyboard.down('ArrowUp');
    for (let i = 0; i < 400; i++) {
      const s = await G(page, () => window.__game.state === 'chase' ? window.__game.chase?.state : null);
      if (!s) break;
      if (s.dist > 51.5 && s.dist < 53.5 && s.y <= 0.01) await page.keyboard.press('Space');
      await page.waitForTimeout(40);
    }
    await page.keyboard.up('ArrowUp');
    // mini-escena pre-Chaky: un toque la saltea
    await page.waitForFunction(() => ['intro', 'arena'].includes(window.__game.state), null, { timeout: 30000 });
    if (await G(page, () => window.__game.state === 'intro')) await page.mouse.click(300, 300);
    await page.waitForFunction(() => window.__game.state === 'arena', null, { timeout: 30000 });
    check(await G(page, () => window.__game.hero.hp === window.__game.hero.hpMax), `${P.name}: Caminito (${len - 6} m) → BIG CHAKY arranca con corazones llenos aunque llegó con 1`);

    // 2) BIG CHAKY: saltear la intro, práctica y tres rondas jugando «flojo»
    await page.waitForTimeout(400);
    if (P.touch) await page.tap('#arena-ui'); else await page.keyboard.press('KeyD');
    await page.waitForFunction(() => window.__game.arena.state.scene === 'fight', null, { timeout: 45000 });
    await page.waitForFunction(() => window.__game.arena.logic.state.dice && !window.__game.arena.logic.state.dice.practice, null, { timeout: 30000 });
    const t0 = await G(page, () => performance.now());
    let shotDone = false, n = 0, misses = 0, r1Missed = 0, r1HpLost = 0;
    const done = new Set();
    for (let k = 0; k < 6000; k++) {
      const st = await G(page, () => {
        const g = window.__game, L = g.arena.logic.state, d = L.dice;
        if (L.phase === 'ko' || g.state !== 'arena') return { end: true };
        if (!d || d.stage !== 'play') return { wait: true, hp: g.hero.hp, round: d?.round };
        const i = d.notes.findIndex(n => !n.judged);
        const nn = d.notes[i];
        return nn ? { id: d.round + ':' + i, dt: nn.time - d.t, lane: nn.lane, round: d.round, hp: g.hero.hp } : { wait: true };
      });
      if (st.end) break;
      if (st.wait || done.has(st.id)) { await page.waitForTimeout(12); continue; }
      if (!shotDone && st.round === 1 && st.dt < 0.8) { await shot(page, 'sprint_chaky_' + P.name); shotDone = true; }
      // Familiar flojo: en la ronda 1 deja pasar una de cada tres notas; después falla ~1 de cada 4 y toca tarde
      const skip = st.round === 0 ? n % 3 === 2 : n % 4 === 3;
      if (st.dt < 0.12) {
        done.add(st.id); n++;
        if (skip) {
          misses++;
          if (st.round === 0) {
            r1Missed++;
            const hp0 = st.hp;
            await page.waitForFunction(id => { const d = window.__game.arena.logic.state.dice; const [r, i] = id.split(':').map(Number); return !d || d.round !== r || d.notes[i]?.judged; }, st.id, { timeout: 5000 });
            r1HpLost += hp0 - (await G(page, () => window.__game.hero.hp));
          }
        } else {
          await page.waitForTimeout(st.round === 0 ? 120 : 60); // toque tardío dentro de la ventana
          await tapLane(page, P, st.lane);
        }
      } else await page.waitForTimeout(10);
    }
    const r = await G(page, (t0) => { const g = window.__game, L = g.arena.logic.state; return { ko: L.phase === 'ko', hp: g.hero.hp, lives: L.lives, secs: (performance.now() - t0) / 1000 }; }, t0);
    check(r1Missed >= 1 && r1HpLost === 0, `${P.name}: en la ronda 1 dejó pasar ${r1Missed} notas sin perder corazones`);
    check(r.ko, `${P.name}: el familiar flojo vence a BIG CHAKY fallando ${misses}/${n} notas (♥ ${r.hp}, ⭐ ${r.lives}, ${r.secs.toFixed(0)} s reales)`);
    await shot(page, 'sprint_chaky_ko_' + P.name);

    // 3) Persecución del BYD: dura menos y se completa sin tocar nada
    await G(page, () => window.__game.resumeAt({ id: 'acto2', heroId: 'douge', score: 0, time: 0 }));
    await page.waitForFunction(() => window.__game.state === 'chase', null, { timeout: 30000 });
    await G(page, () => { window.__game.hero.hp = window.__game.hero.hpMax = 99; });
    await page.waitForFunction(() => window.__game.chase.state?.dist > 120, null, { timeout: 90000 });
    await shot(page, 'sprint_byd_' + P.name);
    await page.waitForFunction(() => window.__game.state === 'bonus', null, { timeout: 120000 });
    const gt = await G(page, () => window.__game.time);
    check(gt > 8 && gt < 17.5, `${P.name}: la persecución del BYD dura ${gt.toFixed(1)} s de juego (antes 27,9 s)`);
    check(errors.length === 0, `${P.name}: sin errores de consola ${JSON.stringify(errors)}`);
  } finally { await browser.close(); }
}
