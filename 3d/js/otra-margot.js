// ¡Otra, Margot! · ritmo de lectura pura en 4 carriles (sonajero, chupete, mamadera y pato).
// Las notas bajan hasta los receptores; cada acierto toca una nota de la melodía (según el carril y el
// acorde del momento) más el sonido del objeto. Tres temas originales compuestos en código, cada uno con
// su partitura y su dificultad. La lógica (createRound, buildSong) es pura y se prueba en
// tests/otra-margot.test.mjs; la interfaz vive en install().

import { BOSS_LINES, interludeReward } from './interlude.js';

export const PERFECT = 0.085; // antes 0.07
export const GOOD = 0.19;     // antes 0.14: ±140 ms era muy exigente con el dedo en el celular
export const FEVER_AT = 12;
export const TRAVEL = 1.8; // segundos que tarda una nota en bajar hasta el receptor (antes 1.5)
const EPS = 1e-9;

// ---------------------------------------------------------------- objetos (arte provisorio en SVG)
const svg = s => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + s + '</svg>');
const ART = {
  rattle: svg('<defs><radialGradient id="g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe9e2"/><stop offset=".5" stop-color="#ff8f7c"/><stop offset="1" stop-color="#c9423a"/></radialGradient></defs>' +
    '<g transform="rotate(-30 58 74)"><rect x="51" y="56" width="15" height="38" rx="7.5" fill="#ffd9a8" stroke="#c98a45" stroke-width="2.5"/><circle cx="58.5" cy="96" r="7" fill="none" stroke="#ff8f7c" stroke-width="4"/></g>' +
    '<circle cx="44" cy="40" r="30" fill="url(#g)" stroke="#a8332c" stroke-width="2.5"/>' +
    '<circle cx="52" cy="47" r="6" fill="#39d3c3"/><circle cx="38" cy="53" r="5.5" fill="#ffd23f"/><circle cx="56" cy="32" r="5" fill="#b48cff"/><circle cx="33" cy="40" r="4.5" fill="#fff"/>' +
    '<ellipse cx="33" cy="24" rx="11" ry="6" fill="#fff" opacity=".75" transform="rotate(-25 33 24)"/>'),
  pacifier: svg('<defs><radialGradient id="g" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#d8fffa"/><stop offset=".5" stop-color="#4fdccd"/><stop offset="1" stop-color="#12867c"/></radialGradient></defs>' +
    '<circle cx="50" cy="73" r="17" fill="none" stroke="#1aa597" stroke-width="7.5"/><circle cx="50" cy="73" r="17" fill="none" stroke="#7af0e4" stroke-width="2.5" stroke-dasharray="10 60"/>' +
    '<path d="M50 44 C33 16 5 22 8 44 C11 64 34 64 50 57 C66 64 89 64 92 44 C95 22 67 16 50 44Z" fill="url(#g)" stroke="#0e6f66" stroke-width="2.5"/>' +
    '<circle cx="50" cy="49" r="12" fill="#fff" stroke="#0e6f66" stroke-width="2.5"/><circle cx="50" cy="49" r="5" fill="#ffd23f"/>' +
    '<ellipse cx="24" cy="32" rx="9" ry="5" fill="#fff" opacity=".7" transform="rotate(-30 24 32)"/>'),
  bottle: svg('<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#e6dcff"/><stop offset=".4" stop-color="#fff"/><stop offset="1" stop-color="#cdb8ff"/></linearGradient></defs>' +
    '<path d="M41 22 C41 6 59 6 59 22Z" fill="#f2d3a8" stroke="#c98a45" stroke-width="2.5"/>' +
    '<rect x="33" y="20" width="34" height="13" rx="4" fill="#9a6be0" stroke="#5e3aa8" stroke-width="2.5"/>' +
    '<rect x="29" y="31" width="42" height="63" rx="15" fill="url(#g)" stroke="#7b55c9" stroke-width="2.5"/>' +
    '<path d="M31 60 H69 V79 Q69 92 56 92 H44 Q31 92 31 79Z" fill="#fffdf6"/>' +
    '<path d="M60 42 H67 M60 52 H67 M60 62 H67" stroke="#9a6be0" stroke-width="2.5" stroke-linecap="round"/>' +
    '<rect x="35" y="38" width="6" height="40" rx="3" fill="#fff" opacity=".8"/>'),
  duck: svg('<defs><radialGradient id="g" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff6c2"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#d59a00"/></radialGradient></defs>' +
    '<path d="M18 62 C16 86 40 94 60 92 C84 90 96 74 92 54 C88 60 80 62 74 58 C70 48 58 46 46 52 C38 56 26 56 18 62Z" fill="url(#g)" stroke="#b07d00" stroke-width="2.5"/>' +
    '<circle cx="40" cy="36" r="21" fill="url(#g)" stroke="#b07d00" stroke-width="2.5"/>' +
    '<path d="M21 38 C9 38 6 45 12 48 C17 51 25 48 27 44Z" fill="#ff8a1f" stroke="#c65f00" stroke-width="2"/>' +
    '<circle cx="36" cy="31" r="4" fill="#2a1a0a"/><circle cx="37.4" cy="29.6" r="1.4" fill="#fff"/>' +
    '<path d="M56 66 C66 60 78 64 80 74 C70 78 60 76 56 66Z" fill="#f2b800" stroke="#b07d00" stroke-width="2"/>' +
    '<ellipse cx="44" cy="22" rx="8" ry="4.5" fill="#fff" opacity=".7" transform="rotate(-20 44 22)"/>'),
};

export const LANES = [
  { key: 'rattle', es: 'Sonajero', fr: 'Hochet', color: '#ff7d6b', deep: '#b8392f', keys: ['d', 'arrowleft'] },
  { key: 'pacifier', es: 'Chupete', fr: 'Tétine', color: '#39d3c3', deep: '#0f7c72', keys: ['f', 'arrowdown'] },
  { key: 'bottle', es: 'Mamadera', fr: 'Biberon', color: '#b48cff', deep: '#6a45bd', keys: ['j', 'arrowup'] },
  { key: 'duck', es: 'Pato', fr: 'Canard', color: '#ffd23f', deep: '#b98700', keys: ['k', 'arrowright'] },
].map(l => ({ ...l, art: ART[l.key] }));

// ---------------------------------------------------------------- temas (originales)
// Cada sección: compases, batería en 16 pasos (k bombo, s redoblante, c aplauso, n chasquido, h hihat,
// o hihat abierto, x shaker), bajo/sub/arpegio/stab en 16 pasos (0-3 = nota del acorde, '-' sostiene),
// pad, campanas, subida (riser) y partitura (8 corcheas o 16 semicorcheas por compás; 0-3 carril,
// a=0+3 b=1+2 c=0+2 d=1+3 e=0+1 f=2+3). La partitura se repite si tiene menos filas que compases.
const QUAL = { m9: [0, 3, 7, 14], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 7: [0, 4, 7, 10], 6: [0, 4, 7, 9] };
export const DOUBLE = { a: [0, 3], b: [1, 2], c: [0, 2], d: [1, 3], e: [0, 1], f: [2, 3] };
const R16 = 'x.x.x.x.x.x.x.x.';

export const SONGS = [
  {
    id: 'suenos', bpm: 120, swing: 0, level: 1, lead: 'bell',
    title: { es: 'Sueños de papilla', fr: 'Rêves de purée' },
    vibe: { es: 'Soñador · groove seco', fr: 'Rêveur · groove sec' },
    chords: [[50, 'm9'], [52, 'm7']],
    sections: [
      { bars: 2, drums: { k: 'x.......x.......', h: '..x...x...x...x.' }, pad: 1 },
      { bars: 6, drums: { k: 'x.....x...x.....', s: '....x.......x...', h: R16 }, bass: '0-----..0-..2...', pad: 1,
        chart: ['0...2...', '1...3...', '0...1...', '2...3...', '0...2...', '3...1...'] },
      { bars: 6, drums: { k: 'x.....x...x.....', s: '....x.......x...', h: R16 }, bass: '0-----..0-..2-1-', pad: 1, arp: '....2...3...2...',
        chart: ['0.1.2...', '3.2.1...', '0...2.3.', '1...0...', '0.2.1.3.', '2...1...'] },
      { bars: 8, drums: { k: 'x.....x...x.....', s: '....x.......x.x.', h: R16, o: '..............x.' }, bass: '0-..0-2-0-..3-2-', pad: 1, arp: '0.1.2.3.2.1.2.3.', bells: 'x.......x.......',
        chart: ['0.2.1.3.', 'a...b...', '0.1.2.3.', '3.2.1.0.', 'c.1.d.2.', '0.1.3.2.', 'e...f...', 'a.......'] },
      { bars: 1, drums: { k: 'x...............' }, pad: 1, end: 1 },
    ],
  },
  {
    id: 'presion', bpm: 118, swing: 0, level: 2, lead: 'pluck',
    title: { es: 'Bajo presión', fr: 'Sous pression' },
    vibe: { es: 'Funk eléctrico · drop', fr: 'Électro-funk · drop' },
    chords: [[55, 'm7'], [55, 'm7'], [51, 'maj7'], [53, '7']],
    sections: [
      { bars: 2, drums: { n: '....x.......x...' }, bass: '0..0..3.0.2..1..' },
      { bars: 4, drums: { n: '....x.......x...', h: R16 }, bass: '0..0..3.0.2..1..',
        chart: ['0..1..2.........', '3..2..1.........', '0..1..2.3.......', '2..1..0.........'] },
      { bars: 6, drums: { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.', n: '.......x........' }, bass: '0..0..3.0.2..1..', stab: 'x..x..x...x.....',
        chart: ['0..1..2.3.2.....', '0..1..2.....3...', '3..2..1.0.1.....', 'a.......b.......', '0..1..2.3.2..1..', '3..2..1.0.......'] },
      { bars: 2, drums: { k: 'x.x.x.x.x.x.x.x.', c: 'x...x...x.x.xxxx' }, bass: '0.0.0.0.0.0.0.0.', riser: 1,
        chart: ['0.1.2.3.0.1.2.3.', '0.1.2.3.a.b.a.b.'] },
      { bars: 8, drums: { k: 'x...x...x...x...', c: '....x.......x...', o: '..x...x...x...x.', h: R16 }, bass: '0.00..3.0.2.01..', stab: 'x..x..x...x.....', arp: '0.2.3.2.0.2.3.2.', pad: 1,
        chart: ['a..1..2.3.2..1..', '0..2..1.3.......', 'c..d..c.d.1.2...', '3..2..1.0.e.f...', 'a..1..2.3.2..1..', '0.1.2.3.2.1.0...', 'b..a..b.a.0.3...', 'a.......f.......'] },
      { bars: 1, drums: { k: 'x...............', c: 'x...............' }, end: 1 },
    ],
  },
  {
    id: 'rastro', bpm: 130, swing: 0.16, level: 3, lead: 'bell',
    title: { es: 'Rastro', fr: 'Trace' },
    vibe: { es: 'Garage cálido · campanitas', fr: 'Garage chaleureux · clochettes' },
    chords: [[48, 'm9'], [44, 'maj7'], [51, 'maj7'], [46, '6']],
    sections: [
      { bars: 2, drums: { x: R16 }, pad: 1, arp: '0.1.2.3.2.1.0.1.' },
      { bars: 4, drums: { k: 'x......x..x.....', c: '....x.......x...', x: 'xxxxxxxxxxxxxxxx' }, sub: '0-......0-..2-..', arp: '0.1.2.3.2.1.0.1.', pad: 1,
        chart: ['0.2.1.3.', '2.1.0...', '3.1.2.0.', '1...2...'] },
      { bars: 8, drums: { k: 'x......x..x.....', c: '....x.......x...', x: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' }, sub: '0-......0-..2-..', arp: '0.1.2.3.2.1.0.1.', pad: 1, bells: 'x.....x.....x...',
        chart: ['0.2.1.3.2...1...', '3.1.2.0.....b...', '0.1.2.3.2.1.0...', 'a.......d.c.....', '0.2.1.3.2...1...', '3.1.2.0.....b...', '0.1.0.1.2.3.2.3.', 'f.......e.......'] },
      { bars: 2, drums: { x: R16 }, pad: 1, arp: '3.2.1.0.3.2.1.0.', riser: 1,
        chart: ['a...b...', 'c...d...'] },
      { bars: 8, drums: { k: 'x......x..x.....', c: '....x.......x...', x: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' }, sub: '0-..0-..0-..2-..', arp: '0.1.2.3.2.1.2.3.', pad: 1, bells: 'x.....x.....x...',
        chart: ['0.1.2.3.a...b...', '3.2.1.0.c...d...', '0.2.1.3.0.2.1.3.', 'a.b.a.b.3.2.1.0.', '0.1.2.3.a...b...', '3.2.1.0.c...d...', '0.3.1.2.0.3.1.2.', 'a.......a.......'] },
      { bars: 1, drums: { k: 'x...............' }, pad: 1, end: 1 },
    ],
  },
];

// Convierte la canción en compases con tiempo y en notas jugables.
export function buildSong(song) {
  const step = 60 / song.bpm / 4;
  const at = j => j * step + (j % 2 ? song.swing * step : 0);
  const bars = [];
  for (const sec of song.sections) {
    for (let b = 0; b < sec.bars; b++) {
      bars.push({ sec, first: b === 0, row: sec.chart ? sec.chart[b % sec.chart.length] : null, chord: song.chords[bars.length % song.chords.length] });
    }
  }
  const notes = [];
  bars.forEach((bar, bi) => {
    if (!bar.row) return;
    const per = 16 / bar.row.length;
    Array.from(bar.row).forEach((ch, k) => {
      if (ch === '.') return;
      const t = at(bi * 16 + k * per);
      for (const lane of DOUBLE[ch] || [Number(ch)]) notes.push({ t, lane });
    });
  });
  notes.sort((a, b) => a.t - b.t || a.lane - b.lane);
  notes.forEach((n, i) => { n.i = i; });
  const chordAt = t => bars[Math.max(0, Math.min(bars.length - 1, Math.floor(t / (step * 16))))].chord;
  return { ...song, step, at, bars, notes, chordAt, duration: bars.length * 16 * step, firstNote: notes[0]?.t ?? 0 };
}
export const BUILT = SONGS.map(buildSong);

export function gradeOf(accuracy) {
  return accuracy >= 0.95 ? 'S' : accuracy >= 0.85 ? 'A' : accuracy >= 0.7 ? 'B' : accuracy >= 0.5 ? 'C' : 'D';
}

// Ronda pura: el resultado depende solo de los tiempos de los toques, no de los frames.
export function createRound(notes) {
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
    tap(lane, time) {
      this.advance(time);
      let best = -1, distance = Infinity;
      for (let i = first; i < notes.length && notes[i].t <= time + GOOD + EPS; i++) {
        if (judged[i] || notes[i].lane !== lane) continue;
        const d = Math.abs(notes[i].t - time);
        if (d <= GOOD + EPS && d < distance) { best = i; distance = d; }
      }
      if (best < 0) return { judge: null, points: 0, lane };
      const judge = distance <= PERFECT + EPS ? 'perfect' : 'good';
      judged[best] = judge;
      this[judge]++;
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      const points = (judge === 'perfect' ? 100 : 60) * (this.fever ? 2 : 1);
      this.score += points;
      while (first < notes.length && judged[first]) first++;
      return { judge, points, lane, note: notes[best], combo: this.combo };
    },
    accuracy() { return notes.length ? (this.perfect + 0.6 * this.good) / notes.length : 0; },
    grade() { return gradeOf(this.accuracy()); },
  };
}

const TEXT = {
  es: {
    perfect: '¡PERFECTO!', good: 'BIEN', miss: '¡UPS!', combo: 'combo', ready: '¿Lista, Margot?', go: '¡YA!',
    mute: 'Silenciar', unmute: 'Activar sonido', level: ['', 'Fácil', 'Media', 'Difícil'], best: 'Récord',
    grades: { S: '¡Margot es una estrella!', A: '¡Qué ritmo tiene esta nena!', B: 'Bien ahí, cucharita.', C: 'Le falta práctica…', D: '¡BUAAA! ¡Otra, otra!' },
  },
  fr: {
    perfect: 'PARFAIT !', good: 'BIEN', miss: 'OUPS !', combo: 'combo', ready: 'Prête, Margot ?', go: 'GO !',
    mute: 'Couper le son', unmute: 'Activer le son', level: ['', 'Facile', 'Moyen', 'Difficile'], best: 'Record',
    grades: { S: 'Margot est une star !', A: 'Quel rythme, cette petite !', B: 'Pas mal, petite cuillère.', C: 'Il faut s’entraîner…', D: 'OUINNN ! Encore, encore !' },
  },
};

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function store(key, value) {
  try { localStorage.setItem(key, String(value)); } catch { /* almacenamiento privado */ }
}

const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

// ---------------------------------------------------------------- banda: sintetizador y secuenciador
function makeBand() {
  let ctx, out, music, padBus, revIn, dlyIn, noise;
  let muted = false;

  function env(g, when, peak, attack, decay, hold = 0) {
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(peak, when + attack);
    if (hold) g.gain.setValueAtTime(peak, when + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, when + attack + hold + decay);
  }
  function osc(type, freq, when, stop, dest) {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, when);
    o.connect(dest); o.start(when); o.stop(stop + 0.05);
    o.onended = () => o.disconnect();
    return o;
  }
  function gain(dest, sends = {}) {
    const g = ctx.createGain(); g.connect(dest);
    if (sends.rev) { const s = ctx.createGain(); s.gain.value = sends.rev; g.connect(s).connect(revIn); }
    if (sends.dly) { const s = ctx.createGain(); s.gain.value = sends.dly; g.connect(s).connect(dlyIn); }
    return g;
  }
  function filt(type, freq, q, dest) {
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; f.connect(dest); return f;
  }
  function burst(when, dur, peak, type, freq, q = 1, dest = music) {
    const g = gain(dest); env(g, when, peak, 0.002, dur);
    const f = filt(type, freq, q, g);
    const s = ctx.createBufferSource(); s.buffer = noise; s.connect(f);
    s.start(when, Math.random() * 0.5); s.stop(when + dur + 0.05);
    s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
  }
  const V = {
    kick(w) {
      const g = gain(music); env(g, w, 1, 0.003, 0.38);
      const o = osc('sine', 155, w, w + 0.4, g); o.frequency.exponentialRampToValueAtTime(44, w + 0.14);
      burst(w, 0.02, 0.25, 'highpass', 3000);
      // el pad se agacha con cada bombo (sidechain)
      padBus.gain.cancelScheduledValues(w); padBus.gain.setValueAtTime(0.3, w); padBus.gain.linearRampToValueAtTime(1, w + 0.28);
    },
    snare(w) { burst(w, 0.17, 0.5, 'bandpass', 1900, 0.7); const g = gain(music, { rev: 0.2 }); env(g, w, 0.3, 0.002, 0.08); osc('triangle', 190, w, w + 0.1, g); },
    clap(w) { for (const d of [0, 0.011, 0.023]) burst(w + d, d === 0.023 ? 0.16 : 0.02, 0.55, 'bandpass', 1300, 1.2); },
    snap(w) { burst(w, 0.05, 0.6, 'highpass', 2600, 1); const g = gain(music, { rev: 0.35 }); env(g, w, 0.25, 0.001, 0.03); osc('sine', 1900, w, w + 0.05, g); },
    hat(w, open) { burst(w, open ? 0.24 : 0.035, open ? 0.16 : 0.12, 'highpass', 8200, 0.8); },
    shaker(w, accent) { burst(w, 0.05, accent ? 0.09 : 0.05, 'bandpass', 6500, 1.5); },
    bass(m, w, dur) {
      const g = gain(music); env(g, w, 0.42, 0.005, 0.08, Math.max(0, dur - 0.08));
      const f = filt('lowpass', 900, 6, g);
      f.frequency.setValueAtTime(1600, w); f.frequency.exponentialRampToValueAtTime(320, w + 0.18);
      osc('sawtooth', mtof(m), w, w + dur + 0.1, f); osc('square', mtof(m - 12), w, w + dur + 0.1, f);
    },
    sub(m, w, dur) { const g = gain(music); env(g, w, 0.55, 0.008, 0.12, Math.max(0, dur - 0.12)); osc('sine', mtof(m - 12), w, w + dur + 0.15, g); },
    pad(chord, w, dur) {
      const g = gain(padBus, { rev: 0.5 }); env(g, w, 0.07, 0.35, 0.5, Math.max(0, dur - 0.6));
      const f = filt('lowpass', 1300, 0.5, g);
      for (const n of chord) for (const det of [-7, 6]) { const o = osc('sawtooth', mtof(n + 12), w, w + dur + 0.6, f); o.detune.value = det; }
    },
    pluck(m, w, bright = 1) {
      const g = gain(music, { dly: 0.28, rev: 0.2 }); env(g, w, 0.12 * bright, 0.003, 0.22);
      const f = filt('lowpass', 1800, 4, g); f.frequency.setValueAtTime(3200 * bright, w); f.frequency.exponentialRampToValueAtTime(500, w + 0.2);
      osc('square', mtof(m), w, w + 0.3, f); osc('triangle', mtof(m + 12), w, w + 0.3, f);
    },
    stab(chord, w) {
      const g = gain(music, { rev: 0.25 }); env(g, w, 0.09, 0.003, 0.26);
      const f = filt('lowpass', 2400, 1, g);
      for (const n of chord) { osc('triangle', mtof(n + 12), w, w + 0.3, f); osc('sine', mtof(n + 24), w, w + 0.3, f); }
    },
    bell(m, w, peak = 0.18) {
      const g = gain(music, { rev: 0.45, dly: 0.2 }); env(g, w, peak, 0.002, 0.9);
      osc('sine', mtof(m), w, w + 1, g);
      const g2 = gain(g); env(g2, w, 0.5, 0.002, 0.25); osc('sine', mtof(m) * 2.76, w, w + 0.3, g2);
    },
    riser(w, dur) {
      const g = gain(music, { rev: 0.4 }); g.gain.setValueAtTime(0.0001, w); g.gain.exponentialRampToValueAtTime(0.25, w + dur); g.gain.exponentialRampToValueAtTime(0.0001, w + dur + 0.05);
      const f = filt('bandpass', 400, 2, g); f.frequency.setValueAtTime(400, w); f.frequency.exponentialRampToValueAtTime(7000, w + dur);
      const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(f); s.start(w); s.stop(w + dur + 0.1);
    },
    crash(w) { burst(w, 1.4, 0.3, 'highpass', 5000, 0.4); },
  };
  // sonido gracioso de cada objeto, encima de la nota de la melodía
  const OBJ = [
    w => { for (const d of [0, 0.03, 0.06]) burst(w + d, 0.03, 0.25, 'bandpass', 5200, 3, out); },
    w => { const g = gain(out); env(g, w, 0.35, 0.002, 0.07); const o = osc('sine', 700, w, w + 0.1, g); o.frequency.exponentialRampToValueAtTime(180, w + 0.07); },
    w => { for (const [d, f0] of [[0, 260], [0.07, 330]]) { const g = gain(out); env(g, w + d, 0.28, 0.004, 0.07); const o = osc('sine', f0, w + d, w + d + 0.1, g); o.frequency.exponentialRampToValueAtTime(f0 * 1.9, w + d + 0.06); } },
    w => { const g = gain(out); env(g, w, 0.12, 0.004, 0.13); const f = filt('bandpass', 1500, 3, g); const o = osc('square', 980, w, w + 0.16, f); o.frequency.linearRampToValueAtTime(1350, w + 0.05); o.frequency.linearRampToValueAtTime(1050, w + 0.14); },
  ];

  return {
    async unlock() {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!ctx && A) {
        try {
          ctx = new A({ latencyHint: 'interactive' });
          const comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -14; comp.ratio.value = 4;
          out = ctx.createGain(); out.gain.value = muted ? 0 : 0.7;
          out.connect(comp).connect(ctx.destination);
          music = ctx.createGain(); music.gain.value = 0.85; music.connect(out);
          padBus = ctx.createGain(); padBus.connect(music);
          noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
          const d = noise.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          // reverberación (impulso sintético) y eco a corchea con puntillo
          const ir = ctx.createBuffer(2, ctx.sampleRate * 2.2, ctx.sampleRate);
          for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 3); }
          const rev = ctx.createConvolver(); rev.buffer = ir;
          revIn = ctx.createGain(); revIn.gain.value = 0.5; revIn.connect(rev).connect(out);
          const dly = ctx.createDelay(1); dly.delayTime.value = 0.375;
          const fb = ctx.createGain(); fb.gain.value = 0.32;
          const dlyF = filt('lowpass', 2500, 0.5, fb);
          dlyIn = ctx.createGain(); dlyIn.connect(dly); dly.connect(dlyF); fb.connect(dly); dly.connect(out);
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
      if (out) out.gain.setTargetAtTime(muted ? 0 : 0.7, ctx.currentTime, 0.015);
    },
    // j = semicorchea absoluta del tema; when = hora de audio en que suena
    step(song, j, when, fever) {
      if (!this.running || muted) return;
      const bi = Math.floor(j / 16), bar = song.bars[bi];
      if (!bar) return;
      const k = j % 16, sec = bar.sec, [root, q] = bar.chord;
      const tones = QUAL[q].map(x => root + x);
      const d = sec.drums || {};
      const on = pat => Boolean(pat && pat[k] && pat[k] !== '.' && pat[k] !== '-');
      if (on(d.k)) V.kick(when);
      if (on(d.s)) V.snare(when);
      if (on(d.c)) V.clap(when);
      if (on(d.n)) V.snap(when);
      if (on(d.h)) V.hat(when, false);
      if (on(d.o)) V.hat(when, true);
      if (on(d.x)) V.shaker(when, k % 4 === 2);
      const len = pat => { let n = 1; while (pat[k + n] === '-') n++; return n * song.step; };
      if (on(sec.bass)) V.bass(tones[+sec.bass[k]] - 12, when, len(sec.bass));
      if (on(sec.sub)) V.sub(tones[+sec.sub[k]], when, len(sec.sub));
      if (on(sec.arp)) V.pluck(tones[+sec.arp[k]] + 24, when, fever ? 1.4 : 1);
      if (on(sec.stab)) V.stab(tones, when);
      if (on(sec.bells)) V.bell(tones[(k / 4) | 0] + 24, when, 0.08);
      if (k === 0 && sec.pad) V.pad(tones, when, song.step * 16);
      if (k === 0 && bar.first && sec.riser) V.riser(when, song.step * 16 * sec.bars);
      if (k === 0 && bar.first && bi > 0 && (sec.chart || sec.end)) V.crash(when);
    },
    key(song, lane, t, fever) {
      if (!this.running || muted) return;
      const w = ctx.currentTime;
      const [root, q] = song.chordAt(t);
      const m = root + 12 + QUAL[q][lane];
      if (song.lead === 'pluck') V.pluck(m + 12, w, 1.3); else V.bell(m + 12, w, 0.2);
      if (fever) V.bell(m + 24, w, 0.07);
      OBJ[lane](w);
    },
    miss() {
      if (!this.running || muted) return;
      const w = ctx.currentTime, g = gain(out); env(g, w, 0.22, 0.004, 0.2);
      const o = osc('sawtooth', 220, w, w + 0.25, g); o.frequency.exponentialRampToValueAtTime(80, w + 0.2);
    },
    fever() {
      if (!this.running || muted) return;
      const w = ctx.currentTime;
      V.crash(w);
      const g = gain(out, { rev: 0.4 }); env(g, w, 0.12, 0.01, 0.5);
      const o = osc('sawtooth', 400, w, w + 0.6, g); o.frequency.exponentialRampToValueAtTime(1600, w + 0.45);
    },
  };
}

// ---------------------------------------------------------------- interfaz
function install() {
  const $ = id => document.getElementById(id);
  const stage = $('stage');
  if (!stage) return;
  const band = makeBand();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const langKey = 'margoush3d_lang';
  const bestKey = id => 'margoush_otra_margot_v3_' + id;
  const q = new URLSearchParams(location.search).get('lang');
  let lang = (q || read(langKey)) === 'fr' ? 'fr' : 'es';
  // Modo interludio (?interludio=cepi): tema fijo, tarjeta «Mientras tanto…», resultado al juego padre.
  const bossId = new URLSearchParams(location.search).get('interludio');
  const boss = BOSS_LINES[bossId] || null;
  const bossArt = pose => 'assets/arena_' + bossId + '_' + pose + '.webp';
  let rewardKey = '';
  let muted = false, mode = 'menu', song = BUILT[0], round = createRound(song.notes);
  let origin = 0, frame = 0, nextStep = 0, totalSteps = 0, intent = 0, wasFever = false, missRun = 0;
  let poseTimer = 0, judgeTimer = 0, lastCount = '', both = new Set(), recY = 0;
  const margot = $('margot');
  const highway = $('highway');
  const noteEls = new Map();
  const lines = [];

  const lanes = LANES.map((l, i) => {
    const el = document.createElement('div');
    el.className = 'lane';
    el.style.setProperty('--lane', l.color);
    el.style.setProperty('--deep', l.deep);
    el.setAttribute('role', 'button');
    el.dataset.lane = i;
    el.innerHTML = '<div class="receptor"><img src="' + l.art + '" alt="" draggable="false"><kbd>' + l.keys[0].toUpperCase() + '</kbd></div>';
    highway.append(el);
    return el;
  });
  $('how-icons').innerHTML = LANES.map(l => '<img src="' + l.art + '" alt="">').join('');

  function measure() {
    const rec = lanes[0].querySelector('.receptor');
    recY = rec.offsetTop + rec.offsetHeight / 2;
  }
  new ResizeObserver(measure).observe(lanes[0]);

  function output(id, value) {
    const el = $(id);
    if (el && el.textContent !== String(value)) el.textContent = value;
  }
  function bossPose(pose) {
    const img = $('boss').querySelector('img');
    const next = bossArt(boss.poses[pose] || pose);
    if (!img.src.endsWith(next)) img.src = next;
  }
  function bossTexts() {
    $('intro-kicker').dataset.es = boss.card.kicker.es; $('intro-kicker').dataset.fr = boss.card.kicker.fr;
    $('intro-line').dataset.es = '«' + boss.card.line.es + '»'; $('intro-line').dataset.fr = '«' + boss.card.line.fr + '»';
    $('intro-go').dataset.es = boss.card.go.es; $('intro-go').dataset.fr = boss.card.go.fr;
    $('intro-skip').dataset.es = boss.card.skip.es; $('intro-skip').dataset.fr = boss.card.skip.fr;
    $('back').dataset.es = boss.back.es; $('back').dataset.fr = boss.back.fr;
    $('intro-boss').src = bossArt('idle');
    $('intro-boss').alt = boss.name;
    $('intro-boss').hidden = false;
    for (const p of new Set(Object.values(boss.poses))) new Image().src = bossArt(p);
  }
  function sendResult(grade, score, skipped) {
    const msg = { type: 'om:result', grade, score, skipped };
    window.__omResult = msg;
    if (window.parent && window.parent !== window) window.parent.postMessage(msg, '*');
  }
  function songList() {
    $('songs').replaceChildren(...BUILT.map(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'song';
      b.dataset.level = s.level;
      const best = Number(read(bestKey(s.id))) || 0;
      b.innerHTML = '<span class="song-main"><b></b><small></small></span><span class="song-side"><i class="lvl"></i><small class="rec"></small></span>';
      b.querySelector('b').textContent = s.title[lang];
      b.querySelector('.song-main small').textContent = s.vibe[lang] + ' · ' + s.bpm + ' BPM · ' + Math.round(s.duration) + ' s';
      b.querySelector('.lvl').textContent = TEXT[lang].level[s.level];
      b.querySelector('.rec').textContent = best ? TEXT[lang].best + ' ' + best : '';
      b.addEventListener('click', () => start(s));
      return b;
    }));
  }
  function language(value) {
    lang = value === 'fr' ? 'fr' : 'es';
    document.documentElement.lang = lang;
    if ($('lang')) $('lang').value = lang;
    document.querySelectorAll('[data-es][data-fr]').forEach(el => { el.textContent = el.dataset[lang]; });
    if (boss && rewardKey) { $('effect').dataset.es = boss.results[rewardKey].es; $('effect').dataset.fr = boss.results[rewardKey].fr; $('effect').textContent = $('effect').dataset[lang]; }
    document.querySelectorAll('[data-mute]').forEach(el => {
      const label = TEXT[lang][muted ? 'unmute' : 'mute'];
      el.title = label;
      el.setAttribute('aria-label', label);
      el.setAttribute('aria-pressed', String(muted));
    });
    lanes.forEach((el, i) => el.setAttribute('aria-label', LANES[i][lang]));
    songList();
  }
  function setMode(value) {
    mode = value;
    stage.dataset.mode = value;
    if (value !== 'play') {
      cancelAnimationFrame(frame);
      delete stage.dataset.fever;
      if (value !== 'result') setPose('idle');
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
  function burst(lane, kind) {
    if (reduced) return;
    const rec = lanes[lane].querySelector('.receptor').getBoundingClientRect();
    const layer = $('fx');
    const n = kind === 'perfect' ? 11 : 6;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = kind === 'perfect' && i % 3 === 0 ? 'spark star' : 'spark';
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const v = 60 + Math.random() * 100;
      s.style.left = rec.left + rec.width / 2 + 'px';
      s.style.top = rec.top + rec.height / 2 + 'px';
      s.style.setProperty('--dx', Math.cos(a) * v + 'px');
      s.style.setProperty('--dy', Math.sin(a) * v + 'px');
      s.style.setProperty('--s', (0.6 + Math.random() * 0.8).toFixed(2));
      s.style.setProperty('--c', LANES[lane].color);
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
      el.className = 'note' + (both.has(n.i) ? ' both' : '');
      el.innerHTML = '<img src="' + LANES[n.lane].art + '" alt="" draggable="false">';
      lanes[n.lane].append(el);
      noteEls.set(n.i, el);
    }
    return el;
  }
  function clearNotes() {
    for (const el of noteEls.values()) el.remove();
    noteEls.clear();
    lines.forEach(l => { l.hidden = true; });
  }
  function render(t) {
    for (const n of song.notes) {
      const dt = n.t - t;
      if (dt > TRAVEL) break;
      const state = round.judged[n.i];
      const visible = dt > -0.4 && (state === null || state === 'miss');
      const el = noteEls.get(n.i);
      if (!visible) { if (el) { el.remove(); noteEls.delete(n.i); } continue; }
      const e = noteEl(n);
      e.style.transform = 'translate3d(-50%,' + (recY * (1 - dt / TRAVEL)).toFixed(1) + 'px,0)';
      if (state === 'miss' && !e.classList.contains('missed')) e.classList.add('missed');
    }
    const beat = song.step * 4;
    let used = 0;
    for (let b = Math.ceil(t / beat); b * beat - t <= TRAVEL; b++) {
      const bar = song.bars[Math.floor(b / 4)];
      if (!bar || !bar.row) continue;
      let line = lines[used];
      if (!line) { line = document.createElement('b'); line.className = 'beatline'; highway.append(line); lines.push(line); }
      line.style.transform = 'translateY(' + (recY * (1 - (b * beat - t) / TRAVEL)).toFixed(1) + 'px)';
      line.classList.toggle('bar', b % 4 === 0);
      line.hidden = false;
      used++;
    }
    for (let i = used; i < lines.length; i++) lines[i].hidden = true;
  }

  function finish() {
    const grade = round.grade();
    const best = Math.max(round.score, Number(read(bestKey(song.id))) || 0);
    store(bestKey(song.id), best);
    output('result-song', song.title[lang]);
    output('result-score', round.score);
    output('r-perfect', round.perfect);
    output('r-good', round.good);
    output('r-miss', round.miss);
    output('r-combo', round.maxCombo);
    output('best', best);
    output('grade', grade);
    $('grade').dataset.grade = grade;
    output('grade-line', TEXT[lang].grades[grade]);
    clearNotes();
    songList();
    if (boss) {
      const r = interludeReward(grade, false);
      rewardKey = r.key;
      bossPose(r.key);
      $('effect').hidden = false;
      $('back').hidden = false;
      $('back').onclick = () => sendResult(grade, round.score, false);
      language(lang);
    }
    setMode('result');
    setPose({ S: 'cheer', A: 'cheer', B: 'idle', C: 'scared', D: 'cry' }[grade]);
  }

  function tick() {
    if (mode !== 'play') return;
    const t = songTime();
    const ahead = band.now() + 0.15 - origin;
    while (nextStep < totalSteps && song.at(nextStep) <= ahead) {
      band.step(song, nextStep, origin + song.at(nextStep), round.fever);
      nextStep++;
    }
    if (round.advance(t).length) onMiss();
    if (t >= song.duration) { finish(); return; }

    const beat = song.step * 4;
    const beatIdx = Math.floor((t - song.firstNote) / beat);
    let count = '';
    if (t >= 0 && beatIdx < 0) count = beatIdx < -4 ? TEXT[lang].ready : ['3', '2', '1', TEXT[lang].go][beatIdx + 4];
    if (count !== lastCount) {
      lastCount = count;
      output('count', count);
      if (count) restart($('count'), 'pop'); else $('count').classList.remove('pop');
    }
    const pulse = t > 0 ? Math.max(0, 1 - ((t / beat) % 1) * 2.2) : 0;
    stage.style.setProperty('--pulse', pulse.toFixed(3));
    stage.style.setProperty('--progress', Math.max(0, Math.min(1, t / song.duration)).toFixed(4));
    output('score', round.score);
    output('time', Math.max(0, Math.ceil(song.duration - t)) + 's');
    if (round.fever !== wasFever) {
      wasFever = round.fever;
      if (boss) bossPose(wasFever ? 'hurt' : 'idle');
      if (wasFever) { stage.dataset.fever = '1'; band.fever(); setPose('cheer'); restart($('fever'), 'pop'); }
      else delete stage.dataset.fever;
    }
    const cheerImg = margot.querySelector('.pose.cheer');
    if (cheerImg && margot.dataset.pose === 'cheer') {
      const cf = Math.floor(t * 12) % 12;
      const nextSrc = 'assets/arena_margot_cheer_a' + cf + '.webp';
      if (!cheerImg.src.endsWith(nextSrc)) cheerImg.src = nextSrc;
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

  async function start(chosen = song) {
    const ticket = ++intent;
    await band.unlock();
    if (ticket !== intent || document.hidden) return;
    cancelAnimationFrame(frame);
    song = chosen;
    stage.dataset.song = song.id;
    round = createRound(song.notes);
    both = new Set(song.notes.filter(n => song.notes.some(o => o !== n && o.t === n.t)).map(n => n.i));
    totalSteps = song.bars.length * 16;
    nextStep = 0; wasFever = false; missRun = 0; lastCount = '';
    if (boss) bossPose('idle');
    clearNotes();
    origin = band.now() + 0.15;
    measure();
    setMode('play');
    tick();
  }

  function tap(lane) {
    if (mode !== 'play') return;
    const t = songTime();
    restart(lanes[lane], 'press');
    margot.dataset.lean = lane < 2 ? 'left' : 'right';
    restart(margot, 'bonk');
    const r = round.tap(lane, t);
    band.key(song, lane, r.note ? r.note.t : t, round.fever);
    if (!r.judge) return;
    missRun = 0;
    judgeShow(r.judge, r.combo);
    burst(lane, r.judge);
    restart(lanes[lane], 'hit');
    if (!round.fever) setPose('cheer', 260);
  }

  lanes.forEach((el, i) => el.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    e.preventDefault();
    tap(i);
  }));
  document.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target?.matches('input, select, textarea')) return;
    if (e.code === 'Escape' && mode === 'play') { e.preventDefault(); interrupt(); return; }
    const lane = LANES.findIndex(l => l.keys.includes(e.key.toLowerCase()));
    if (lane >= 0 && mode === 'play') { e.preventDefault(); tap(lane); }
  });
  document.querySelectorAll('[data-again]').forEach(el => el.addEventListener('click', () => start(song)));
  document.querySelectorAll('[data-menu]').forEach(el => el.addEventListener('click', () => setMode('menu')));
  const pauseBtn = document.querySelector('[data-pause]');
  const origSetMode = setMode;
  const syncPauseUI = (m) => { if (pauseBtn) pauseBtn.hidden = m !== 'play'; };
  const interrupt = () => { intent++; if (mode === 'play') { cancelAnimationFrame(frame); clearNotes(); setMode('interrupted'); syncPauseUI('interrupted'); } };
  if (pauseBtn) pauseBtn.addEventListener('click', interrupt);
  document.querySelector('[data-inter-skip]')?.addEventListener('click', () => sendResult('C', 0, true));
  document.querySelector('[data-exit-campaign]')?.addEventListener('click', () => { try { window.parent.postMessage({ type: 'mg:exit' }, '*'); } catch (_) {} });
  const brandBack = $('brand-back');
  if (boss && brandBack) {
    brandBack.addEventListener('click', (e) => { e.preventDefault(); if (mode === 'play') interrupt(); else try { window.parent.postMessage({ type: 'mg:exit' }, '*'); } catch (_) {} });
  }
  $('lang')?.addEventListener('change', e => { store(langKey, e.target.value); language(e.target.value); });
  document.querySelectorAll('[data-mute]').forEach(el => el.addEventListener('click', () => {
    muted = !muted;
    band.mute(muted);
    language(lang);
  }));
  window.addEventListener('blur', interrupt);
  document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); });
  window.addEventListener('pagehide', interrupt);

  if (boss) {
    stage.dataset.interlude = bossId;
    $('boss').hidden = false;
    document.querySelectorAll('[data-standalone-exit]').forEach(el => { el.hidden = true; });
    document.querySelectorAll('[data-menu]').forEach(el => { el.hidden = true; });
    const sk = document.querySelector('[data-inter-skip]'); if (sk) sk.hidden = false;
    const ex = document.querySelector('[data-exit-campaign]'); if (ex) ex.hidden = false;
    $('intro-go').addEventListener('click', () => start(BUILT[0]));
    $('intro-skip').addEventListener('click', () => sendResult('C', 0, true));
    bossTexts();
    bossPose('idle');
    setMode('intro');
  } else setMode('menu');
  new MutationObserver(() => syncPauseUI(stage.dataset.mode)).observe(stage, { attributes: true, attributeFilter: ['data-mode'] });
  syncPauseUI(stage.dataset.mode);
  language(lang);
  window.__otraMargot = { get round() { return round; }, get mode() { return mode; }, get song() { return song; }, songTime, start: i => start(BUILT[i]) };
  if (boss && window.parent !== window) window.parent.postMessage({ type: 'mg:ready' }, location.origin);
}
if (typeof document !== 'undefined') install();
