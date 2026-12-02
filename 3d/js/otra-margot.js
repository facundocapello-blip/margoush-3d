// ¡Otra, Margot! · «Pump de vajilla»
// Las notas bajan por dos carriles (taza y plato) y se tocan cuando llegan al receptor.
// Lectura pura al estilo del duelo de Big Chaky: combo, fiebre (x2), juicio por golpe y nota final.
// La lógica (createRound) es pura y se prueba en tests/otra-margot.test.mjs; la interfaz vive en install().

export const BPM = 120;
export const BEAT = 60 / BPM;
export const STEP = BEAT / 2; // corchea
export const BAR = BEAT * 4;
export const LEAD_BARS = 2; // compases de cuenta regresiva antes de la primera nota
export const PERFECT = 0.07;
export const GOOD = 0.14;
export const FEVER_AT = 12;
export const TRAVEL = 1.45; // segundos que tarda una nota en bajar hasta el receptor
const EPS = 1e-9;

// C = taza, P = plato, B = las dos juntas, . = silencio. Cada compás tiene 8 corcheas.
export const CHART = [
  'C...P...', 'C...P...', 'C.C.P...', 'P...C...', // A: negras para entrar
  'C.P.C.P.', 'C.C.P.P.', 'P.C.P.C.', 'C.P.B...', // B: corcheas
  'C.PC..P.', 'P.CP..C.', 'CCP.PPC.', 'B...B...', // C: síncopas
  'CPCP..B.', 'PCPC..B.', 'CCPPCCP.', 'PPCCPPC.', // D: a toda papilla
  'B.B.CPCP', 'B.......',                         // final
];
export const SECTIONS = [0, 4, 8, 12, 16];

export const NOTES = CHART.flatMap((row, bar) => Array.from(row).flatMap((ch, k) => {
  const t = (LEAD_BARS + bar) * BAR + k * STEP;
  if (ch === 'C') return [{ t, pad: 'cup' }];
  if (ch === 'P') return [{ t, pad: 'plate' }];
  if (ch === 'B') return [{ t, pad: 'cup' }, { t, pad: 'plate' }];
  return [];
})).map((n, i) => ({ ...n, i }));
export const DURATION = (LEAD_BARS + CHART.length + 1) * BAR;

export function gradeOf(accuracy) {
  return accuracy >= 0.95 ? 'S' : accuracy >= 0.85 ? 'A' : accuracy >= 0.7 ? 'B' : accuracy >= 0.5 ? 'C' : 'D';
}

// Ronda pura: el resultado depende solo de los tiempos de los toques, no de los frames.
export function createRound(notes = NOTES) {
  const judged = new Array(notes.length).fill(null);
  let first = 0;
  return {
    score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0, judged,
    get fever() { return this.combo >= FEVER_AT; },
    advance(time) {
      const missed = [];
      for (let i = first; i < notes.length && notes[i].t + GOOD < time - EPS; i++) {
        if (judged[i]) continue;
        judged[i] = 'miss';
        this.miss++;
        this.combo = 0;
        missed.push(notes[i]);
      }
      while (first < notes.length && judged[first]) first++;
      return missed;
    },
    tap(pad, time) {
      this.advance(time);
      let best = -1, distance = Infinity;
      for (let i = first; i < notes.length && notes[i].t <= time + GOOD + EPS; i++) {
        if (judged[i] || notes[i].pad !== pad) continue;
        const d = Math.abs(notes[i].t - time);
        if (d <= GOOD + EPS && d < distance) { best = i; distance = d; }
      }
      if (best < 0) return { judge: null, points: 0, pad };
      const judge = distance <= PERFECT + EPS ? 'perfect' : 'good';
      judged[best] = judge;
      this[judge]++;
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      const points = (judge === 'perfect' ? 100 : 60) * (this.fever ? 2 : 1);
      this.score += points;
      while (first < notes.length && judged[first]) first++;
      return { judge, points, pad, note: notes[best], combo: this.combo };
    },
    accuracy() { return notes.length ? (this.perfect + 0.6 * this.good) / notes.length : 0; },
    grade() { return gradeOf(this.accuracy()); },
  };
}

const TEXT = {
  es: {
    perfect: '¡PERFECTO!', good: 'BIEN', miss: '¡UPS!', combo: 'combo', fever: '¡FIEBRE DE PAPILLA! ×2',
    ready: '¿Lista, Margot?', go: '¡YA!', mute: 'Silenciar', unmute: 'Activar sonido',
    grades: { S: '¡Margot es una estrella!', A: '¡Qué ritmo tiene esta nena!', B: 'Bien ahí, cucharita.', C: 'Le falta práctica…', D: '¡BUAAA! ¡Otra, otra!' },
  },
  fr: {
    perfect: 'PARFAIT !', good: 'BIEN', miss: 'OUPS !', combo: 'combo', fever: 'FIÈVRE DE PURÉE ! ×2',
    ready: 'Prête, Margot ?', go: 'GO !', mute: 'Couper le son', unmute: 'Activer le son',
    grades: { S: 'Margot est une star !', A: 'Quel rythme, cette petite !', B: 'Pas mal, petite cuillère.', C: 'Il faut s’entraîner…', D: 'OUINNN ! Encore, encore !' },
  },
};

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function store(key, value) {
  try { localStorage.setItem(key, String(value)); } catch { /* almacenamiento privado */ }
}

// Banda sintetizada: batería, bajo y arpegio a 120 BPM, más el sonido de la vajilla en cada toque.
function makeBand() {
  let ctx, master, noise;
  let muted = false;
  const voices = {
    cup: [[960, 0.23, 0.2], [2330, 0.11, 0.06], [3180, 0.045, 0.025]],
    plate: [[510, 0.12, 0.26], [1320, 0.08, 0.07], [2670, 0.045, 0.03]],
  };
  const ROOTS = [65.41, 55, 43.65, 49]; // Do, La, Fa, Sol
  const CHORDS = [[0, 4, 7, 12], [0, 3, 7, 12], [0, 4, 7, 12], [0, 4, 7, 10]];
  function tone(freq, dur, gain, when, type = 'sine', dest = master) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(gain, when + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g).connect(dest);
    o.start(when); o.stop(when + dur + 0.02);
    o.onended = () => { o.disconnect(); g.disconnect(); };
    return o;
  }
  function hiss(dur, gain, when, freq, q = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    s.connect(f).connect(g).connect(master);
    s.start(when); s.stop(when + dur + 0.02);
    s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
  }
  function kick(when) {
    const o = tone(150, 0.32, 0.9, when, 'sine');
    o.frequency.setValueAtTime(150, when);
    o.frequency.exponentialRampToValueAtTime(42, when + 0.16);
  }
  return {
    async unlock() {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!ctx && A) {
        try {
          ctx = new A({ latencyHint: 'interactive' });
          const comp = ctx.createDynamicsCompressor();
          master = ctx.createGain();
          master.gain.value = muted ? 0 : 0.6;
          master.connect(comp).connect(ctx.destination);
          noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
          const d = noise.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        } catch { ctx = null; }
      }
      if (ctx?.state === 'suspended') {
        try { await ctx.resume(); } catch { /* sigue sin sonido */ }
      }
    },
    get running() { return ctx?.state === 'running'; },
    now() { return ctx?.state === 'running' ? ctx.currentTime : performance.now() / 1000; },
    latency() { return ctx ? (ctx.outputLatency || ctx.baseLatency || 0) : 0; },
    mute(value) {
      muted = value;
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.6, ctx.currentTime, 0.015);
    },
    // step = corchea absoluta de la canción (incluida la cuenta)
    step(step, when, fever) {
      if (!this.running || muted) return;
      const bar = Math.floor(step / 8), k = step % 8, beat = k % 2 === 0;
      if (bar < LEAD_BARS) {
        if (beat) tone(bar === LEAD_BARS - 1 && k === 6 ? 1568 : 1046, 0.09, 0.22, when, 'square');
        if (beat) hiss(0.03, 0.12, when, 8000, 2);
        return;
      }
      const song = bar - LEAD_BARS;
      if (song >= CHART.length) { if (k === 0) { kick(when); hiss(1.2, 0.35, when, 6000, 0.6); } return; }
      const sec = SECTIONS.filter(s => s <= song).length - 1;
      const root = ROOTS[song % 4], chord = CHORDS[song % 4];
      if (beat && (sec > 0 || k % 4 === 0)) kick(when);
      if (k === 2 || k === 6) hiss(0.16, 0.42, when, 1800, 0.8);
      hiss(0.035, beat ? 0.08 : 0.13, when, 9000, 2);
      tone(root * (k % 4 === 3 ? 2 : 1), 0.2, 0.32, when, 'square');
      if (sec >= 1 || fever) {
        const note = root * 4 * Math.pow(2, chord[(k + song) % 4] / 12);
        tone(note, 0.16, fever ? 0.1 : 0.06, when, 'triangle');
      }
      if (k === 0 && SECTIONS.includes(song)) hiss(0.9, 0.22, when, 7000, 0.5);
    },
    hit(name) {
      if (!this.running || muted) return;
      const when = ctx.currentTime;
      for (const [f, d, g] of voices[name]) tone(f, d, g, when);
    },
    miss() {
      if (!this.running || muted) return;
      const o = tone(220, 0.22, 0.3, ctx.currentTime, 'sawtooth');
      o.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.2);
    },
    fever() {
      if (!this.running || muted) return;
      const o = tone(400, 0.6, 0.18, ctx.currentTime, 'sawtooth');
      o.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + 0.5);
      hiss(0.8, 0.25, ctx.currentTime, 6000, 0.5);
    },
  };
}

function install() {
  const $ = id => document.getElementById(id);
  const stage = $('stage');
  if (!stage) return;
  const band = makeBand();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bestKey = 'margoush_otra_margot_v2_best';
  const langKey = 'margoush3d_lang';
  const q = new URLSearchParams(location.search).get('lang');
  let lang = (q || read(langKey)) === 'fr' ? 'fr' : 'es';
  let best = Number(read(bestKey)) || 0;
  let muted = false, mode = 'menu', round = createRound();
  let origin = 0, frame = 0, nextStep = 0, intent = 0, wasFever = false, missRun = 0;
  let poseTimer = 0, judgeTimer = 0, lastCount = '';
  const lanes = { cup: $('lane-cup'), plate: $('lane-plate') };
  const margot = $('margot');
  const noteEls = new Map();
  const lines = [];
  let laneH = 0, recY = 0;

  const BOTH = new Set(NOTES.filter(n => NOTES.some(o => o !== n && o.t === n.t)).map(n => n.i));
  const totalSteps = (LEAD_BARS + CHART.length + 1) * 8;

  function measure() {
    laneH = lanes.cup.clientHeight;
    const rec = lanes.cup.querySelector('.receptor');
    recY = rec.offsetTop + rec.offsetHeight / 2;
  }
  new ResizeObserver(measure).observe(lanes.cup);

  function output(id, value) {
    const el = $(id);
    if (el && el.textContent !== String(value)) el.textContent = value;
  }
  function language(value) {
    lang = value === 'fr' ? 'fr' : 'es';
    document.documentElement.lang = lang;
    if ($('lang')) $('lang').value = lang;
    document.querySelectorAll('[data-es][data-fr]').forEach(el => { el.textContent = el.dataset[lang]; });
    document.querySelectorAll('[data-mute]').forEach(el => {
      const label = TEXT[lang][muted ? 'unmute' : 'mute'];
      el.title = label;
      el.setAttribute('aria-label', label);
      el.setAttribute('aria-pressed', String(muted));
    });
  }
  function setMode(value) {
    mode = value;
    stage.dataset.mode = value;
    if (value !== 'play') {
      cancelAnimationFrame(frame);
      delete stage.dataset.fever;
      setPose('idle');
      requestAnimationFrame(() => {
        const sheet = stage.querySelector('[data-screen="' + value + '"]');
        if (sheet) stage.style.setProperty('--sheet-h', sheet.offsetHeight + 'px');
      });
    }
  }
  function setPose(pose, ms = 0) {
    clearTimeout(poseTimer);
    margot.dataset.pose = pose;
    if (ms) poseTimer = setTimeout(() => { margot.dataset.pose = round.fever && mode === 'play' ? 'cheer' : 'idle'; }, ms);
  }
  function restart(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function judgeShow(kind, combo) {
    const j = $('judge');
    j.dataset.kind = kind;
    output('judge-text', TEXT[lang][kind]);
    output('judge-combo', combo >= 3 ? combo + ' ' + TEXT[lang].combo : '');
    restart(j, 'pop');
    clearTimeout(judgeTimer);
    judgeTimer = setTimeout(() => j.classList.remove('pop'), 600);
  }
  function burst(pad, kind) {
    if (reduced) return;
    const rec = lanes[pad].querySelector('.receptor').getBoundingClientRect();
    const layer = $('fx');
    const n = kind === 'perfect' ? 12 : 7;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      const star = kind === 'perfect' && i % 3 === 0;
      s.className = star ? 'spark star' : 'spark';
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const v = 70 + Math.random() * 110;
      s.style.left = rec.left + rec.width / 2 + 'px';
      s.style.top = rec.top + rec.height / 2 + 'px';
      s.style.setProperty('--dx', Math.cos(a) * v + 'px');
      s.style.setProperty('--dy', Math.sin(a) * v + 'px');
      s.style.setProperty('--s', (0.6 + Math.random() * 0.8).toFixed(2));
      s.addEventListener('animationend', () => s.remove(), { once: true });
      layer.append(s);
    }
  }
  function shake() { if (!reduced) restart(stage, 'shake'); }

  function songTime() { return band.now() - band.latency() - origin; }

  function noteEl(n) {
    let el = noteEls.get(n.i);
    if (!el) {
      el = document.createElement('i');
      el.className = 'note ' + n.pad;
      el.innerHTML = '<img src="' + lanes[n.pad].querySelector('.receptor img').getAttribute('src') + '" alt="" draggable="false">';
      lanes[n.pad].append(el);
      noteEls.set(n.i, el);
    }
    return el;
  }
  function render(t) {
    for (const n of NOTES) {
      const dt = n.t - t;
      const state = round.judged[n.i];
      const visible = dt <= TRAVEL && (state === null ? dt > -0.4 : state === 'miss' && dt > -0.4);
      const el = noteEls.get(n.i);
      if (!visible) { if (el) { el.remove(); noteEls.delete(n.i); } continue; }
      const e = noteEl(n);
      const y = recY * (1 - dt / TRAVEL);
      e.style.transform = 'translate3d(-50%,' + y.toFixed(1) + 'px,0)';
      e.classList.toggle('missed', state === 'miss');
      e.classList.toggle('both', BOTH.has(n.i));
    }
    // líneas de compás y de pulso que bajan con las notas
    const first = Math.ceil(t / BEAT);
    let used = 0;
    for (let b = first; b * BEAT - t <= TRAVEL; b++) {
      if (b < LEAD_BARS * 4 || b * BEAT >= DURATION - BAR) continue;
      let line = lines[used];
      if (!line) { line = document.createElement('b'); line.className = 'beatline'; $('highway').append(line); lines.push(line); }
      const y = recY * (1 - (b * BEAT - t) / TRAVEL);
      line.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
      line.classList.toggle('bar', b % 4 === 0);
      line.hidden = false;
      used++;
    }
    for (let i = used; i < lines.length; i++) lines[i].hidden = true;
  }

  function finish() {
    const grade = round.grade();
    best = Math.max(best, round.score);
    store(bestKey, best);
    output('result-score', round.score);
    output('r-perfect', round.perfect);
    output('r-good', round.good);
    output('r-miss', round.miss);
    output('r-combo', round.maxCombo);
    output('best', best);
    output('grade', grade);
    $('grade').dataset.grade = grade;
    output('grade-line', TEXT[lang].grades[grade]);
    for (const el of noteEls.values()) el.remove();
    noteEls.clear();
    lines.forEach(l => { l.hidden = true; });
    setMode('result');
    setPose({ S: 'cheer', A: 'cheer', B: 'idle', C: 'scared', D: 'cry' }[grade]);
  }

  function tick() {
    if (mode !== 'play') return;
    const t = songTime();
    // música: programa las corcheas que entran en los próximos 150 ms
    const ahead = band.now() + 0.15 - origin;
    while (nextStep < totalSteps && nextStep * STEP <= ahead) {
      band.step(nextStep, origin + nextStep * STEP, round.fever);
      nextStep++;
    }
    const missed = round.advance(t);
    if (missed.length) onMiss();
    if (t >= DURATION) { finish(); return; }

    // cuenta regresiva
    const beatIdx = Math.floor(t / BEAT);
    let count = '';
    if (t >= 0 && beatIdx < LEAD_BARS * 4) count = beatIdx < 4 ? TEXT[lang].ready : ['3', '2', '1', TEXT[lang].go][beatIdx - 4];
    if (count !== lastCount) {
      lastCount = count;
      output('count', count);
      if (count) restart($('count'), 'pop'); else $('count').classList.remove('pop');
    }

    const pulse = Math.max(0, 1 - ((t / BEAT) % 1) * 2.2);
    stage.style.setProperty('--pulse', t > 0 ? pulse.toFixed(3) : '0');
    stage.style.setProperty('--progress', Math.max(0, Math.min(1, t / DURATION)).toFixed(4));
    output('score', round.score);
    output('time', Math.max(0, Math.ceil(DURATION - t)) + 's');
    if (round.fever !== wasFever) {
      wasFever = round.fever;
      if (wasFever) { stage.dataset.fever = '1'; band.fever(); setPose('cheer'); restart($('fever'), 'pop'); }
      else delete stage.dataset.fever;
    }
    render(t);
    frame = requestAnimationFrame(tick);
  }

  function onMiss() {
    missRun++;
    band.miss();
    judgeShow('miss', 0);
    if (missRun >= 3) { setPose('cry', 900); shake(); } else setPose('scared', 450);
  }

  async function start() {
    const ticket = ++intent;
    await band.unlock();
    if (ticket !== intent || document.hidden) return;
    cancelAnimationFrame(frame);
    round = createRound();
    nextStep = 0; wasFever = false; missRun = 0; lastCount = '';
    for (const el of noteEls.values()) el.remove();
    noteEls.clear();
    origin = band.now() + 0.15;
    measure();
    setMode('play');
    tick();
  }

  function tap(pad) {
    if (mode !== 'play') return;
    band.hit(pad);
    restart(lanes[pad], 'press');
    margot.dataset.lean = pad;
    restart(margot, 'bonk');
    const r = round.tap(pad, songTime());
    if (!r.judge) return;
    missRun = 0;
    judgeShow(r.judge, r.combo);
    burst(pad, r.judge);
    restart(lanes[pad], r.judge === 'perfect' ? 'flash-perfect' : 'flash-good');
    if (!round.fever) setPose('cheer', 260);
  }

  for (const [pad, el] of Object.entries(lanes)) {
    el.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      e.preventDefault();
      tap(pad);
    });
  }
  document.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target?.matches('input, select, textarea')) return;
    const key = e.key.toLowerCase();
    const pad = ['a', 'f', 'arrowleft'].includes(key) ? 'cup' : ['l', 'j', 'arrowright'].includes(key) ? 'plate' : null;
    if (pad && mode === 'play') { e.preventDefault(); tap(pad); }
    else if ((key === 'enter' || key === ' ') && mode !== 'play' && !e.target?.matches('button, a')) { e.preventDefault(); start(); }
  });
  document.querySelectorAll('[data-start]').forEach(el => el.addEventListener('click', start));
  $('lang')?.addEventListener('change', e => { store(langKey, e.target.value); language(e.target.value); });
  document.querySelectorAll('[data-mute]').forEach(el => el.addEventListener('click', () => {
    muted = !muted;
    band.mute(muted);
    language(lang);
  }));
  const interrupt = () => { intent++; if (mode === 'play') setMode('interrupted'); };
  window.addEventListener('blur', interrupt);
  document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); });
  window.addEventListener('pagehide', interrupt);

  output('best-menu', best);
  output('menu-time', Math.round(DURATION));
  setMode('menu');
  language(lang);
  window.__otraMargot = { get round() { return round; }, get mode() { return mode; }, songTime, NOTES };
}
if (typeof document !== 'undefined') install();
