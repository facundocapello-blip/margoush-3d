// Torre de medialunas · minijuego de un toque (Margot apila medialunas de Le Blé).
// Lógica pura (sin DOM) exportada y probada en tests/torre-medialunas.test.mjs; el render en canvas 2D
// y la interfaz viven más abajo en install(), que solo corre en el navegador.
import { BOSS_LINES, interludeReward } from './interlude.js';

export const W0 = 220;            // ancho de la base
export const BH = 34;             // alto de cada medialuna
export const AMP = 170;           // amplitud del balanceo (unidades de mundo)
export const ROPE = 320;          // largo de la soga
export const PERFECT_TOL = 10;    // tolerancia de «PERFECTA» (unidades)
export const MIN_W = 34;          // por debajo de este solape, derrumbe
export const DURATION = 45;       // segundos de partida
export const MAX_COLLAPSES = 3;
export const FALL_T = 0.3;        // segundos de caída (solo visual)
export const BASE_SPEED = 2.1;    // rad/s del balanceo
export const SPEED_STEP = 1.16;   // multiplicador cada 5 pisos
export const REGROW = 8;          // ancho que se recupera con perfectas encadenadas

export function gradeOf(accuracy) {
  return accuracy >= 0.95 ? 'S' : accuracy >= 0.85 ? 'A' : accuracy >= 0.7 ? 'B' : accuracy >= 0.5 ? 'C' : 'D';
}

export function createGame() {
  return {
    floors: [{ x: 0, w: W0 }], // la base es el piso 0
    phase: 0, elapsed: 0, score: 0,
    streak: 0, maxStreak: 0, perfects: 0, placed: 0, bestHeight: 0,
    collapses: 0, accuracies: [], over: false, reason: null, busy: false,
  };
}

export const height = s => s.floors.length - 1;               // pisos apilados sobre la base
export const level = s => Math.floor(height(s) / 5);          // el balanceo acelera cada 5 pisos
export const swingSpeed = s => BASE_SPEED * Math.pow(SPEED_STEP, level(s));
export const swingX = s => AMP * Math.sin(s.phase);
export const top = s => s.floors[s.floors.length - 1];
export const hangingWidth = s => top(s).w;

export function tick(s, dt) {
  if (s.over) return s;
  s.elapsed = Math.min(DURATION, s.elapsed + dt);
  s.phase += swingSpeed(s) * dt;
  if (s.elapsed >= DURATION && !s.busy) { s.over = true; s.reason = 'time'; }
  return s;
}

export function finish(s) { // cierra la partida si ya se acabó el tiempo y no hay caída pendiente
  if (!s.over && s.elapsed >= DURATION) { s.over = true; s.reason = 'time'; }
  return s;
}

// Resuelve la caída de la medialuna soltada en x. Devuelve el evento para el render.
export function resolveDrop(s, x) {
  if (s.over) return null;
  const t = top(s);
  const delta = x - t.x;
  const adx = Math.abs(delta);
  const overlap = t.w - adx;
  if (adx <= PERFECT_TOL) {
    s.streak++; s.perfects++; s.maxStreak = Math.max(s.maxStreak, s.streak);
    const w = Math.min(W0, t.w + (s.streak >= 2 ? REGROW : 0));
    s.floors.push({ x: t.x, w });
    s.placed++; s.accuracies.push(1);
    const points = 10 + 2 * height(s) + 50 + 25 * Math.min(s.streak - 1, 8);
    s.score += points;
    s.bestHeight = Math.max(s.bestHeight, height(s));
    return { type: 'perfect', x: t.x, w, accuracy: 1, points, streak: s.streak, floor: height(s) };
  }
  if (overlap < MIN_W) {
    const old = s.floors.slice();
    s.collapses++; s.streak = 0; s.accuracies.push(0);
    s.floors = [{ x: 0, w: W0 }];
    if (s.collapses >= MAX_COLLAPSES) { s.over = true; s.reason = 'collapses'; }
    return { type: 'collapse', x, w: t.w, accuracy: 0, points: 0, oldFloors: old, miss: overlap <= 0 };
  }
  const accuracy = overlap / t.w;
  const nx = delta > 0 ? t.x + delta / 2 : t.x + delta / 2; // centro del solape
  const ncx = (Math.max(x - t.w / 2, t.x - t.w / 2) + Math.min(x + t.w / 2, t.x + t.w / 2)) / 2;
  const piece = delta > 0 ? { x0: t.x + t.w / 2, x1: x + t.w / 2 } : { x0: x - t.w / 2, x1: t.x - t.w / 2 };
  s.streak = 0;
  s.floors.push({ x: ncx, w: overlap });
  s.placed++; s.accuracies.push(accuracy);
  const points = Math.round((10 + 2 * height(s)) * accuracy);
  s.score += points;
  s.bestHeight = Math.max(s.bestHeight, height(s));
  void nx;
  return { type: 'cut', x, w: t.w, accuracy, points, cx: ncx, cw: overlap, piece, side: delta > 0 ? 1 : -1, floor: height(s) };
}

export const drop = s => resolveDrop(s, swingX(s));
export const meanAccuracy = s => s.accuracies.length ? s.accuracies.reduce((a, b) => a + b, 0) / s.accuracies.length : 0;
export const finalGrade = s => gradeOf(meanAccuracy(s));

// =============================================================== textos
const TEXT = {
  es: {
    kicker: 'Le Blé · obrador', title: 'Margot apila…', sub: 'Torre de medialunas',
    how: 'Una medialuna se balancea arriba. Tocá la pantalla (o Espacio) para soltarla justo sobre la torre. Lo que sobresale se corta. ¡Centrada = PERFECTA!',
    play: 'Jugar', again: 'Otra vez', back: 'Volver', best: 'Récord', score: 'Puntos', time: 'Tiempo', collapses: 'Derrumbes',
    mute: 'Silenciar', unmute: 'Activar sonido', lang: 'Idioma', floors: 'Pisos',
    meanwhile: 'Mientras tanto…', lale: 'Lale', laleLine: '¡Ni se te ocurra tocar mis medialunas, Margot!',
    go: '¡A apilar!', skip: 'Saltar', backRescue: 'Volver al rescate',
    perfect: '¡PERFECTA!', cut: '¡CORTE!', collapse: '¡SE CAYÓ!', over: 'Fin de la partida', overTime: 'Se acabó el tiempo', overFall: 'Tres derrumbes',
    grades: { S: '¡Margot es la reina de la manteca!', A: '¡Qué pulso tiene esta nena!', B: 'Bien ahí, panadera.', C: 'Se te ladea un poquito…', D: '¡BUAAA! ¡Otra torre, otra!' },
    laleVerdict: { S: '¡Lale quedó KO de la envidia!', A: '¡Lale quedó KO de la envidia!', B: '¡Lale quedó enharinado!', C: 'Lale se rió de la torre torcida.', D: 'Lale se rió de la torre torcida.' },
    shouts: ['¡MI MANTECA!', '¡Mis medialunas!', '¡NOOO!', '¡Eso se paga!', '¡Con cuidado!'],
    hurtShouts: ['¡MI MANTECA!', '¡NOOO, mis medialunas!', '¡Qué desastre!'],
    perfShouts: ['¡Me hace llorar de manteca!', '¡Imposible!', '¡Una torre así no existe!'],
  },
  fr: {
    kicker: 'Le Blé · fournil', title: 'Margot empile…', sub: 'Tour de croissants',
    how: 'Un croissant se balance en haut. Touche l’écran (ou Espace) pour le lâcher pile sur la tour. Ce qui dépasse est coupé. Centré = PARFAIT !',
    play: 'Jouer', again: 'Encore', back: 'Retour', best: 'Record', score: 'Points', time: 'Temps', collapses: 'Chutes',
    mute: 'Couper le son', unmute: 'Activer le son', lang: 'Langue', floors: 'Étages',
    meanwhile: 'Pendant ce temps…', lale: 'Lale', laleLine: 'Ne touche surtout pas à mes croissants, Margot !',
    go: 'On empile !', skip: 'Passer', backRescue: 'Retour au sauvetage',
    perfect: 'PARFAIT !', cut: 'COUPÉ !', collapse: 'ÇA TOMBE !', over: 'Fin de la partie', overTime: 'Temps écoulé', overFall: 'Trois chutes',
    grades: { S: 'Margot est la reine du beurre !', A: 'Quelle main sûre, cette petite !', B: 'Pas mal, boulangère.', C: 'Ça penche un peu…', D: 'OUINNN ! Une autre tour !' },
    laleVerdict: { S: 'Lale est KO de jalousie !', A: 'Lale est KO de jalousie !', B: 'Lale est tout enfariné !', C: 'Lale rit de la tour de travers.', D: 'Lale rit de la tour de travers.' },
    shouts: ['MON BEURRE !', 'Mes croissants !', 'NOOON !', 'Ça va coûter cher !', 'Doucement !'],
    hurtShouts: ['MON BEURRE !', 'NOOON, mes croissants !', 'Quel désastre !'],
    perfShouts: ['Je pleure du beurre !', 'Impossible !', 'Une tour pareille n’existe pas !'],
  },
};
export const LALE_POSE = (grade) => grade === 'S' || grade === 'A' ? 'ko' : grade === 'B' ? 'floured' : 'idle';

const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
const store = (k, v) => { try { localStorage.setItem(k, String(v)); } catch { /* privado */ } };

// =============================================================== sonido (WebAudio sintetizado)
function makeAudio() {
  let ctx = null, master = null, muted = false;
  const ensure = () => {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.6; master.connect(ctx.destination); } catch { ctx = null; }
    return ctx;
  };
  const tone = (f0, f1, dur, type = 'sine', vol = 0.3, delay = 0) => {
    if (!ensure()) return;
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  };
  const noise = (dur, f0, f1, vol = 0.25, delay = 0) => {
    if (!ensure()) return;
    const t = ctx.currentTime + delay, n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(master); src.start(t);
  };
  return {
    unlock() { const c = ensure(); if (c && c.state === 'suspended') c.resume(); },
    setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.6; },
    release() { noise(0.25, 1800, 500, 0.12); },
    land() { tone(190, 60, 0.16, 'sine', 0.5); noise(0.08, 900, 300, 0.12); },
    cut() { noise(0.18, 3200, 900, 0.2); tone(520, 260, 0.14, 'triangle', 0.12, 0.03); },
    perfect(n = 1) { const base = 523.25 * Math.pow(1.0595, Math.min(n, 8) - 1); [1, 1.25, 1.5, 2].forEach((m, i) => tone(base * m, base * m, 0.2, 'triangle', 0.22, i * 0.07)); },
    collapse() { noise(0.7, 500, 60, 0.4); tone(160, 40, 0.7, 'sawtooth', 0.2); tone(300, 90, 0.4, 'square', 0.08, 0.15); },
    end(good) { (good ? [523, 659, 784, 1046] : [392, 330, 262]).forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.22, i * 0.12)); },
    tick() { tone(900, 900, 0.05, 'square', 0.08); },
  };
}

// =============================================================== arte (canvas)
function croissantPath(ctx, w, h) {
  const a = w / 2;
  ctx.beginPath();
  ctx.moveTo(-a, h * 0.38);
  ctx.bezierCurveTo(-a * 0.95, -h * 0.05, -a * 0.55, -h * 0.55, 0, -h * 0.55);
  ctx.bezierCurveTo(a * 0.55, -h * 0.55, a * 0.95, -h * 0.05, a, h * 0.38);
  ctx.bezierCurveTo(a * 0.8, h * 0.5, a * 0.6, h * 0.42, a * 0.45, h * 0.3);
  ctx.bezierCurveTo(a * 0.2, h * 0.5, -a * 0.2, h * 0.5, -a * 0.45, h * 0.3);
  ctx.bezierCurveTo(-a * 0.6, h * 0.42, -a * 0.8, h * 0.5, -a, h * 0.38);
  ctx.closePath();
}
// Dibuja una medialuna centrada en (0,0); clip = [x0,x1] opcional (en coordenadas locales).
function drawCroissant(ctx, w, h, clip) {
  ctx.save();
  if (clip) { ctx.beginPath(); ctx.rect(clip[0], -h, clip[1] - clip[0], h * 2); ctx.clip(); }
  croissantPath(ctx, w, h);
  const g = ctx.createLinearGradient(0, -h * 0.55, 0, h * 0.5);
  g.addColorStop(0, '#ffd77a'); g.addColorStop(0.45, '#eba33a'); g.addColorStop(1, '#a95c17');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#7a3f0f'; ctx.stroke();
  ctx.save(); croissantPath(ctx, w, h); ctx.clip();
  // gajos
  const segs = Math.max(3, Math.round(w / 34));
  ctx.strokeStyle = 'rgba(122,63,15,.55)'; ctx.lineWidth = 2;
  for (let i = 1; i < segs; i++) {
    const x = -w / 2 + (w * i) / segs, bend = (i - segs / 2) * 0.12 * h;
    ctx.beginPath(); ctx.moveTo(x - bend * 0.3, -h * 0.58); ctx.quadraticCurveTo(x + bend * 0.5, 0, x + bend * 0.15, h * 0.5); ctx.stroke();
  }
  // brillo
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath(); ctx.ellipse(-w * 0.12, -h * 0.33, w * 0.26, h * 0.075, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  ctx.beginPath(); ctx.ellipse(w * 0.2, -h * 0.25, w * 0.1, h * 0.05, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}
function drawButter(ctx, s, rot) {
  ctx.save(); ctx.rotate(rot);
  ctx.fillStyle = '#ffe566'; ctx.strokeStyle = '#c99a12'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(-s, -s * 0.7, s * 2, s * 1.4, s * 0.3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(-s * 0.7, -s * 0.45, s * 0.9, s * 0.25);
  ctx.restore();
}

// =============================================================== interfaz
function install() {
  const $ = id => document.getElementById(id);
  const stage = $('stage');
  if (!stage) return;
  const params = new URLSearchParams(location.search);
  const interlude = params.get('interludio') === 'lale';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const langKey = 'margoush3d_lang', bestKey = 'margoush_torre_medialunas_v1';
  let lang = (params.get('lang') || read(langKey)) === 'fr' ? 'fr' : 'es';
  const audio = makeAudio();
  const canvas = $('cv'), ctx = canvas.getContext('2d');
  const lale = $('lale'), laleBubble = $('lale-bubble'), margotAv = $('margot-av');
  let game = createGame(), mode = interlude ? 'card' : 'cover'; // card | cover | play | result
  let W = 0, H = 0, dpr = 1, S = 1, cam = 0, camTarget = 0;
  let falling = null, ghost = null, pieces = [], parts = [], pops = [], shake = 0, flash = 0, wobble = 0;
  let last = 0, raf = 0, laleTimer = 0, margotTimer = 0, lastSec = -1, imgBg = null, seed = 1;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const T = () => TEXT[lang];
  imgBg = new Image(); imgBg.src = 'assets/arena_lale_fondo.webp';

  function setMode(m) { mode = m; stage.dataset.mode = m; }
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-es]').forEach(el => { el.textContent = el.dataset[lang] || el.dataset.es; });
    document.querySelectorAll('select.lang-sel').forEach(s => { s.value = lang; });
    $('best').textContent = $('best2').textContent = read(bestKey) || '0';
    $('lale-line').textContent = T().laleLine;
    const mb = document.querySelector('[data-mute]'); mb.setAttribute('aria-label', mb.getAttribute('aria-pressed') === 'true' ? T().unmute : T().mute);
    if (mode === 'result') fillResult();
  }
  function setLale(pose, ms) {
    lale.src = 'assets/arena_lale_' + pose + '.webp'; lale.dataset.pose = pose;
    clearTimeout(laleTimer);
    if (ms) laleTimer = setTimeout(() => { if (mode === 'play') setLale('idle'); }, ms);
  }
  function setMargot(pose, ms) {
    margotAv.src = 'assets/arena_margot_' + pose + '.webp';
    clearTimeout(margotTimer);
    if (ms) margotTimer = setTimeout(() => { margotAv.src = 'assets/arena_margot_cheer.webp'; }, ms);
  }
  function shout(list, ms = 1300) {
    laleBubble.textContent = list[Math.floor(rand() * list.length)]; laleBubble.classList.add('on');
    clearTimeout(shout.t); shout.t = setTimeout(() => laleBubble.classList.remove('on'), ms);
  }
  function pop(text, x, y, color, size = 30) { pops.push({ text, x, y, t: 0, color, size }); }

  // --------------------------------------------------------- tamaño y proyección
  function resize() {
    dpr = Math.min(3, window.devicePixelRatio || 1);
    W = stage.clientWidth; H = stage.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    S = Math.min(W / 460, H / 720);
  }
  const groundY = () => H * 0.9 + cam * S;
  const wy = h => groundY() - h * S;                 // altura de mundo -> pantalla
  const wx = x => W / 2 + x * S;
  const pivotY = () => H * 0.03 + (window.__safeTop || 0);
  function hangPos() {
    const x = swingX(game), th = Math.asin(Math.max(-1, Math.min(1, x / ROPE)));
    return { th, sx: W / 2 + Math.sin(th) * ROPE * S, sy: pivotY() + Math.cos(th) * ROPE * S };
  }
  function topHeightWorld() { return (game.floors.length) * BH; }

  // --------------------------------------------------------- partida
  function start() {
    audio.unlock();
    game = createGame(); falling = null; ghost = null; pieces = []; parts = []; pops = []; cam = camTarget = 0; lastSec = -1;
    seed = 12345 + Math.floor(Math.random() * 1000);
    setLale('idle'); setMargot('cheer'); laleBubble.classList.remove('on');
    setMode('play'); hud();
    last = performance.now();
  }
  function hud() {
    $('score').textContent = game.score;
    $('time').textContent = Math.max(0, Math.ceil(DURATION - game.elapsed)) + 's';
    $('floors').textContent = height(game);
    const c = $('collapses'); c.dataset.n = game.collapses;
    c.setAttribute('aria-label', T().collapses + ' ' + game.collapses + '/' + MAX_COLLAPSES);
  }
  function release() {
    if (mode !== 'play' || falling || ghost || game.over) return;
    const h = hangPos(), x = swingX(game);
    falling = { x, sx: h.sx, sy: h.sy, th: h.th, t: 0, w: hangingWidth(game) };
    game.busy = true; audio.unlock(); audio.release();
  }
  function land() {
    const f = falling; falling = null; game.busy = false;
    const topBefore = top(game), oldH = height(game);
    const ev = resolveDrop(game, f.x);
    finish(game);
    if (!ev) return;
    const ty = wy((oldH + 1) * BH) + BH / 2; // centro del piso destino (sobre pantalla)
    const hit = { x: wx(ev.type === 'collapse' ? f.x : ev.type === 'perfect' ? ev.x : ev.cx), y: ty };
    if (ev.type === 'perfect') {
      audio.land(); audio.perfect(ev.streak); flash = 0.25; if (!reduced) shake = 5;
      pop(T().perfect, W / 2, H * 0.42, '#fff35a', 44);
      pop('+' + ev.points, hit.x, hit.y - 30, '#ffffff', 22);
      for (let i = 0; i < 14; i++) parts.push({ kind: 'spark', x: hit.x, y: hit.y, vx: (rand() - .5) * 420, vy: -rand() * 320, t: 0, life: 0.7 });
      setMargot('cheer', 900);
      if (ev.streak >= 3 || game.perfects === 1) { setLale('hurt', 1500); shout(T().perfShouts); }
    } else if (ev.type === 'cut') {
      audio.land(); audio.cut(); if (!reduced) shake = 3;
      // pedazo cortado: medialuna entera recortada al sector que sobresale
      const pw = Math.abs(ev.piece.x1 - ev.piece.x0);
      pieces.push({ kind: 'piece', x: wx(f.x), y: ty, w: ev.w * S, h: BH * S, clip: [(ev.piece.x0 - f.x) * S, (ev.piece.x1 - f.x) * S],
        vx: ev.side * (80 + pw), vy: -80, rot: 0, vr: ev.side * (3 + rand() * 3) });
      for (let i = 0; i < 6; i++) parts.push({ kind: 'butter', x: wx(ev.side > 0 ? ev.piece.x0 : ev.piece.x1), y: ty, vx: ev.side * (60 + rand() * 260), vy: -(120 + rand() * 260), t: 0, life: 1.4, s: 4 + rand() * 4, r: rand() * 6 });
      pop(T().cut + ' ' + Math.round(ev.accuracy * 100) + '%', hit.x, hit.y - 34, '#ffd27a', 24);
      if (ev.accuracy < 0.7) { setLale('hurt', 900); shout(T().shouts); }
    } else {
      audio.collapse(); shake = 14; wobble = 0.001;
      ghost = { floors: ev.oldFloors, t: 0, fell: false, drop: { x: f.x, w: f.w, y: f.sy } };
      pop(T().collapse, W / 2, H * 0.4, '#ff6a4d', 50);
      setLale('hurt', 1800); shout(T().hurtShouts, 1700); setMargot('scared', 1500);
      game.busy = true; // input bloqueado mientras se tambalea
    }
    hud();
    if (game.over) endGame();
  }
  function endGame() {
    if (game.reason === 'collapses' && ghost) return; // esperar a que termine la animación del derrumbe
    finalize();
  }
  function finalize() {
    if (mode === 'result') return;
    const grade = finalGrade(game);
    const prev = Number(read(bestKey)) || 0;
    if (game.score > prev) store(bestKey, game.score);
    audio.end(grade === 'S' || grade === 'A' || grade === 'B');
    setLale(LALE_POSE(grade));
    setMargot(grade === 'D' || grade === 'C' ? 'scared' : 'cheer');
    setMode('result'); fillResult();
    stage.dataset.grade = grade;
  }
  function fillResult() {
    const grade = finalGrade(game);
    $('grade').textContent = grade; $('grade').dataset.g = grade;
    $('result-over').textContent = game.reason === 'collapses' ? T().overFall : T().overTime;
    $('grade-line').textContent = interlude ? BOSS_LINES.lale.results[interludeReward(grade, false).key][lang] : T().grades[grade];
    $('grade-sub').textContent = interlude ? T().grades[grade] : T().laleVerdict[grade];
    $('result-score').textContent = game.score;
    $('r-floors').textContent = game.bestHeight; $('r-perfect').textContent = game.perfects;
    $('r-acc').textContent = Math.round(meanAccuracy(game) * 100) + '%';
    $('best').textContent = $('best2').textContent = read(bestKey) || '0';
  }
  function sendResult(skipped) {
    const msg = skipped ? { type: 'om:result', grade: 'C', score: 0, skipped: true }
      : { type: 'om:result', grade: finalGrade(game), score: game.score, skipped: false };
    window.__torreLast = msg;
    try { window.parent.postMessage(msg, '*'); } catch { /* sin padre */ }
  }

  // --------------------------------------------------------- bucle
  function update(dt) {
    if (mode === 'play') {
      tick(game, dt);
      const sec = Math.ceil(DURATION - game.elapsed);
      if (sec !== lastSec) { lastSec = sec; if (sec <= 5 && sec > 0) audio.tick(); hud(); }
      if (falling) { falling.t += dt; if (falling.t >= FALL_T) land(); }
      if (!falling && !ghost && game.elapsed >= DURATION && !game.over) { game.busy = false; finish(game); }
      if (game.over && !falling && !ghost) finalize();
    }
    if (ghost) {
      ghost.t += dt;
      if (!ghost.fell && ghost.t > 0.75) {
        ghost.fell = true;
        ghost.floors.forEach((fl, i) => {
          if (i === 0) return;
          pieces.push({ kind: 'floor', x: wx(fl.x), y: groundY() - (i + 0.5) * BH * S, w: fl.w * S, h: BH * S, vx: (rand() - .5) * 360, vy: -rand() * 160, rot: 0, vr: (rand() - .5) * 6 });
        });
        for (let i = 0; i < 10; i++) parts.push({ kind: 'butter', x: W / 2, y: H * 0.7, vx: (rand() - .5) * 500, vy: -rand() * 400, t: 0, life: 1.6, s: 4 + rand() * 5, r: rand() * 6 });
      }
      if (ghost.t > 1.25) { ghost = null; game.busy = false; shake = 0; if (game.over) finalize(); }
    }
    for (const p of pieces) { p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
    pieces = pieces.filter(p => p.y < H + 200);
    for (const p of parts) { p.t += dt; p.vy += (p.kind === 'spark' ? 600 : 1100) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    parts = parts.filter(p => p.t < p.life);
    for (const p of pops) p.t += dt;
    pops = pops.filter(p => p.t < 1.1);
    shake = Math.max(0, shake - dt * 30); flash = Math.max(0, flash - dt);
    const th = game.floors.length * BH;
    camTarget = Math.max(0, th - (0.24 * H) / S);
    cam += (camTarget - cam) * Math.min(1, dt * 4);
  }

  function drawBg() {
    ctx.fillStyle = '#2a170a'; ctx.fillRect(0, 0, W, H);
    if (imgBg && imgBg.complete && imgBg.naturalWidth) {
      const r = Math.max(W / imgBg.naturalWidth, H / imgBg.naturalHeight), iw = imgBg.naturalWidth * r, ih = imgBg.naturalHeight * r;
      ctx.drawImage(imgBg, (W - iw) / 2 - Math.min(0, cam) , (H - ih) / 2, iw, ih);
    }
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(20,10,4,.72)'); g.addColorStop(0.5, 'rgba(20,10,4,.35)'); g.addColorStop(1, 'rgba(20,10,4,.62)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function drawTable() {
    const y = groundY();
    if (y > H + 20) return;
    ctx.fillStyle = '#6b3d1b'; ctx.fillRect(0, y, W, H - y + 4);
    ctx.fillStyle = '#8a5326'; ctx.fillRect(0, y, W, 6 * S);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, y + 6 * S, W, 4 * S);
  }
  function drawFloor(x, w, i, rot = 0) {
    ctx.save(); ctx.translate(wx(x), groundY() - (i + 0.5) * BH * S + (rot ? 0 : 0)); ctx.scale(S, S);
    drawCroissant(ctx, w, BH * 1.18, null); ctx.restore();
  }
  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sh = shake && !reduced ? (Math.random() - .5) * shake : 0, sv = shake && !reduced ? (Math.random() - .5) * shake : 0;
    ctx.save(); ctx.translate(sh, sv);
    drawBg(); drawTable();
    // torre (el piso 0 es la base, sobre la mesa)
    const wob = ghost && !ghost.fell ? Math.sin(ghost.t * 26) * Math.min(1, ghost.t * 2.2) * 0.12 : 0;
    if (ghost && !ghost.fell) {
      ctx.save(); ctx.translate(W / 2, groundY()); ctx.rotate(wob);
      ctx.translate(-W / 2, -groundY());
      ghost.floors.forEach((f, i) => drawFloor(f.x, f.w, i)); ctx.restore();
    } else if (!ghost) game.floors.forEach((f, i) => drawFloor(f.x, f.w, i));
    else drawFloor(0, W0, 0);
    // pendulo / medialuna colgante
    if (mode === 'play' && !falling && !ghost && !game.over) {
      const h = hangPos(), w = hangingWidth(game);
      ctx.strokeStyle = '#f4e3b8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(W / 2, pivotY()); ctx.lineTo(h.sx, h.sy); ctx.stroke();
      ctx.fillStyle = '#f4e3b8'; ctx.beginPath(); ctx.arc(W / 2, pivotY(), 5, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(h.sx, h.sy + BH * S * 0.5); ctx.rotate(-h.th * 0.35); ctx.scale(S, S); drawCroissant(ctx, w, BH * 1.18); ctx.restore();
      // guía sutil de la torre
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(wx(top(game).x), h.sy + BH * S); ctx.lineTo(wx(top(game).x), wy(game.floors.length * BH)); ctx.stroke(); ctx.setLineDash([]);
    }
    if (falling) {
      const k = Math.min(1, falling.t / FALL_T), e = k * k;
      const ty = wy((height(game) + 1) * BH) + BH * S / 2, y = falling.sy + BH * S * 0.5 + (ty - falling.sy - BH * S * 0.5) * e;
      ctx.save(); ctx.translate(wx(falling.x), y); ctx.rotate(-falling.th * 0.35 * (1 - e)); ctx.scale(S, S); drawCroissant(ctx, falling.w, BH * 1.18); ctx.restore();
    }
    for (const p of pieces) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      if (p.kind === 'piece') { ctx.scale(1, 1); drawCroissant(ctx, p.w, p.h * 1.18, p.clip); } else drawCroissant(ctx, p.w, p.h * 1.18);
      ctx.restore();
    }
    for (const p of parts) {
      const a = 1 - p.t / p.life;
      ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.translate(p.x, p.y);
      if (p.kind === 'butter') { drawButter(ctx, p.s * Math.max(1, S), p.r + p.t * 6); }
      else { ctx.fillStyle = '#fff6a8'; ctx.beginPath(); ctx.arc(0, 0, 3 * Math.max(1, S), 0, 7); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
    // textos flotantes
    for (const p of pops) {
      const a = p.t < 0.15 ? p.t / 0.15 : Math.max(0, 1 - (p.t - 0.7) / 0.4), sc = 1 + Math.max(0, 0.3 - p.t) * 1.5;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y - p.t * 40); ctx.scale(sc, sc);
      ctx.font = '900 ' + Math.round(p.size * Math.max(0.8, Math.min(1.1, S))) + 'px "Arial Black", Impact, system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = '#3b1d06'; ctx.lineJoin = 'round';
      ctx.strokeText(p.text, 0, 0); ctx.fillStyle = p.color; ctx.fillText(p.text, 0, 0); ctx.restore();
    }
    if (flash > 0) { ctx.fillStyle = 'rgba(255,245,170,' + (flash * 1.4) + ')'; ctx.fillRect(0, 0, W, H); }
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    update(dt); render();
  }

  // --------------------------------------------------------- entrada
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('button,select,a,label,.sheet')) return;
    e.preventDefault(); release();
  });
  addEventListener('keydown', e => {
    if (e.code === 'Space' && mode === 'play') { e.preventDefault(); if (!e.repeat) { audio.unlock(); release(); } }
  });
  for (const ev of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(ev, e => e.preventDefault());
  addEventListener('resize', resize);
  document.querySelectorAll('select.lang-sel').forEach(s => s.addEventListener('change', () => { lang = s.value === 'fr' ? 'fr' : 'es'; store(langKey, lang); applyLang(); }));
  document.querySelectorAll('[data-mute]').forEach(b => b.addEventListener('click', () => {
    const m = b.getAttribute('aria-pressed') !== 'true'; document.querySelectorAll('[data-mute]').forEach(x => x.setAttribute('aria-pressed', String(m)));
    audio.setMuted(m); audio.unlock(); applyLang();
  }));
  document.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', start));
  const skip = document.querySelector('[data-skip]');
  if (skip) skip.addEventListener('click', () => { sendResult(true); setMode('sent'); });
  const rescue = document.querySelector('[data-rescue]');
  if (rescue) rescue.addEventListener('click', () => { sendResult(false); });
  document.addEventListener('visibilitychange', () => { last = performance.now(); });

  // gancho de pruebas (solo lectura/bot)
  window.__torre = {
    get mode() { return mode; }, get game() { return game; }, get busy() { return !!falling || !!ghost; },
    swingX: () => swingX(game), top: () => top(game), release,
  };

  resize(); applyLang();
  stage.dataset.interlude = interlude ? '1' : '0';
  setMode(mode); setLale('idle'); setMargot('cheer');
  requestAnimationFrame(t => { last = t; frame(t); });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install); else install();
}
