// Escena viva de ¡Otra, Margot!: anima personajes por capas con el motor de 3d/js/escena/.
// La lógica del juego (otra-margot.js) no se toca: emite om:cue, om:tap y om:mode sobre #stage.
import { strike, rebound, toCss } from './escena/moves.js';
import { cameraTransform, clampDt } from './escena/camera.js';
import { createRig } from './escena/rig.js';
import { ARTE, ARTE_V } from './escena/otra-margot-arte.js';

const BEAT = 60 / 96;
const GOLD = '#ffd27a';
const now = () => performance.now() / 1000;

function install() {
  const stage = document.getElementById('stage');
  const frame = stage?.querySelector('.frame');
  if (!frame) return;
  document.body.classList.add('escena-viva');
  // composición según la orientación: vertical (celular) u horizontal; si cambia, se rearma la escena en el menú
  const portrait = matchMedia('(max-aspect-ratio: 1/1)');
  const arte = portrait.matches ? ARTE_V : ARTE;
  portrait.addEventListener('change', () => {
    const rearm = () => { if (portrait.matches !== (arte === ARTE_V)) location.reload(); };
    if (stage.dataset.mode !== 'play') rearm(); else stage.addEventListener('om:mode', rearm, { once: true });
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => motion.matches;
  const { rig, cam, actors, fx, setFace } = createRig(frame, arte, { reduced });
  let shake = 0, punch = 0, attract = 0;

  const dishAt = pad => arte.dishes[pad] || arte.dishes.cup;
  const move = (name, dur, fn) => actors[name]?.add(dur, fn);
  const face = (name, f, ms) => { setFace(name, f); setTimeout(() => setFace(name, null), ms); };

  // Golpe de un personaje sobre una pieza.
  function hit(actor, pad, { player = false } = {}) {
    const dir = pad === 'cup' ? -1 : 1;
    if (actor === 'margot') {
      const shape = player ? rebound : u => strike(u, 0.22);
      move('margot', player ? 0.42 : 0.5, u => {
        const k = shape(u);
        return { rot: 5 * dir * k, y: 10 * k, sx: 1 + 0.05 * k, sy: 1 - 0.07 * k };
      });
      // el brazo con cuchara baja de verdad sobre la pieza (hombro como pivote)
      move(pad === 'cup' ? 'margotBrazoTaza' : 'margotBrazoPlato', player ? 0.42 : 0.5, u => ({ rot: dir * 22 * shape(u) }));
    }
    if (actor === 'marine') {
      move('marine', 0.55, u => { const k = rebound(u); return { rot: 4 * k, x: 10 * k, y: 4 * k }; });
      move('marineBrazo', 0.55, u => ({ rot: (pad === 'cup' ? -1 : 1) * 12 * rebound(u) }));
      move('margot', 0.6, u => ({ rot: 2 * dir * rebound(u) * 0.5 })); // Margot mira
    }
    const amp = actor === 'margot' ? 1 : 0.6;
    move(pad, 0.5, u => {
      const k = rebound(u) * amp;
      return pad === 'cup'
        ? { y: -18 * k * (u < 0.15 ? u / 0.15 : 1), sx: 1 + 0.12 * k, sy: 1 - 0.14 * k, rot: 3 * Math.sin(u * 40) * (1 - u) * amp }
        : { y: -8 * k, rot: 6 * Math.sin(u * 34) * (1 - u) * amp, sx: 1 + 0.06 * k, sy: 1 - 0.08 * k };
    });
    const [x, y] = dishAt(pad);
    fx.ring(x, y, actor === 'marine' ? '#ffcfb8' : '#fff2cf', actor === 'margot' ? 1 : 0.7);
    fx.sparks(x, y - 30, actor === 'margot' ? 10 : 5, pad === 'cup' ? ['#ffae8f', '#fff2cf'] : ['#8de4d8', '#fff2cf'], actor === 'margot' ? 1 : 0.6);
    if (actor === 'margot') shake = Math.max(shake, 0.6);
  }
  function celebrate(level = 1) {
    move('margot', 0.9, u => { const b = Math.abs(Math.sin(u * Math.PI * 3)) * (1 - u); return { y: -26 * b * level, sx: 1 - 0.03 * b, sy: 1 + 0.05 * b }; });
    move('marine', 0.9, u => { const b = Math.abs(Math.sin(u * Math.PI * 4)) * (1 - u); return { y: -8 * b * level, rot: -2 * b }; });
  }
  function duqueRemate() {
    move('duque', 0.9, u => {
      const k = strike(u, 0.25);
      return { y: -22 * k, rot: -4 * k, sx: 1 + 0.03 * k, sy: 1 + 0.03 * k };
    });
    move('duqueBrazos', 0.9, u => ({ y: -14 * strike(u, 0.25), rot: 2 * strike(u, 0.25) }));
    const [tx, ty] = arte.tray;
    fx.ring(tx, ty, '#ffe9a8', 2, 0.12);
    setTimeout(() => { fx.sparks(tx, ty - 10, 22, [GOLD, '#fff5df', '#8de4d8'], 1.3); shake = 1; punch = 1; }, 120);
    celebrate(0.9);
    face('margotCara', 'feliz', 1000);
  }
  function oops() {
    move('margot', 0.5, u => ({ rot: 3 * Math.sin(u * 28) * (1 - u), y: 3 * (1 - u) }));
    face('margotCara', 'uy', 500);
  }

  // ---------- escucha al juego ----------
  stage.addEventListener('om:cue', e => {
    const { actor, pad } = e.detail;
    if (actor === 'duque') duqueRemate();
    else if (actor === 'marine') hit('marine', pad);
    else if (actor === 'margot') hit('margot', pad, { player: true });
  });
  stage.addEventListener('om:tap', e => {
    const { pad, points } = e.detail;
    if (points == null) return; // práctica: sin puntaje
    const [x, y] = dishAt(pad);
    if (points === 100) { fx.pop('+100', x, y - 70); fx.sparks(x, y, 14, [GOLD, '#fff5df'], 1.2); }
    else if (points) fx.pop('+60', x, y - 70, '#fff5df');
    else { fx.pop('×', x, y - 70, '#ffb3a7'); oops(); }
  });
  stage.addEventListener('om:mode', e => {
    const { mode } = e.detail;
    if (mode === 'result') { fx.confetti(90); celebrate(1.2); setTimeout(() => celebrate(1), 900); }
    if (mode === 'play') punch = 1;
  });

  // ---------- botones sobre la taza y el plato (pantalla vertical) ----------
  // El CSS vertical lee --cup-*/--plate-* y --pill-bottom; en horizontal no se usan.
  function layoutPads() {
    if (rig.hidden) return;
    const f = frame.getBoundingClientRect(), r = rig.getBoundingClientRect();
    if (!r.width || !f.width) return;
    const [W, H] = arte.base;
    const k = r.width / W;
    let top = Infinity;
    for (const pad of ['cup', 'plate']) {
      const [cx, cy] = arte.dishes[pad];
      const [x0, y0, x1, y1] = arte.layers[pad].box;
      const w = Math.max(88, (x1 - x0) * k * 0.85), h = Math.max(88, (y1 - y0) * k * 0.85);
      const px = r.left - f.left + cx * k, py = r.top - f.top + cy * k;
      const left = Math.min(Math.max(px - w / 2, 6), f.width - 6 - w);
      const t = py - h / 2;
      top = Math.min(top, t);
      const st = stage.style;
      st.setProperty(`--${pad}-left`, left.toFixed(1) + 'px');
      st.setProperty(`--${pad}-top`, t.toFixed(1) + 'px');
      st.setProperty(`--${pad}-w`, w.toFixed(1) + 'px');
      st.setProperty(`--${pad}-h`, h.toFixed(1) + 'px');
    }
    stage.style.setProperty('--pill-bottom', (f.height - top + 10).toFixed(1) + 'px');
  }
  const observer = new ResizeObserver(layoutPads);
  observer.observe(frame);
  observer.observe(rig);
  layoutPads();

  // ---------- bucle único ----------
  function beatPhase(t) {
    if (stage.dataset.mode === 'play') {
      const p = parseFloat(stage.style.getPropertyValue('--beat-progress'));
      if (!Number.isNaN(p)) return p;
    }
    return (t / BEAT) % 1;
  }
  let last = now();
  function frameLoop() {
    const t = now();
    const dt = clampDt(t - last);
    last = t;
    const mode = stage.dataset.mode;
    const playing = mode === 'play';
    const still = reduced();
    const pulse = Math.pow(1 - beatPhase(t), 4); // 1 justo en el pulso, cae rápido
    const turn = stage.dataset.turn;
    const next = stage.dataset.next;
    const np = parseFloat(stage.style.getPropertyValue('--note-progress')) || 0;

    // vidriera en el menú: Margot practica sola de vez en cuando
    if (mode === 'menu' && !still && t > attract) {
      attract = t + 2.4 + Math.random();
      const pad = Math.random() < 0.5 ? 'cup' : 'plate';
      hit('margot', pad);
      if (Math.random() < 0.35) setTimeout(() => hit('marine', pad === 'cup' ? 'plate' : 'cup'), 420);
    }

    for (const [name, a] of Object.entries(actors)) {
      const base = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };
      const character = name === 'marine' || name === 'margot' || name === 'duque';
      if (!still && character) {
        const br = Math.sin(t * 2.1 + a.phase); // respiración + cabeceo al pulso
        base.sy += 0.008 * br; base.sx -= 0.004 * br;
        base.y += (name === 'margot' ? 5 : 3) * (playing ? 1 : 0.5) * pulse;
        base.rot += Math.sin(t * 0.7 + a.phase) * 0.6;
      }
      if (name === 'margot' && !still) {
        // mira la próxima pieza durante su turno; en la llamada sigue a Marine
        const target = next === 'cup' ? -1 : next === 'plate' ? 1 : 0;
        const lean = playing ? (turn === 'reply' ? 2.2 + 1.5 * np : 1.2) : 0;
        a.lean = (a.lean || 0) + (target * lean - (a.lean || 0)) * (1 - Math.exp(-7.7 * dt));
        base.rot += a.lean;
      }
      if (name === 'marine' && playing && turn === 'call' && !still) {
        const w = Math.pow(np, 3); // anticipación antes de cada golpe de su frase
        base.rot -= 2.5 * w; base.y -= 4 * w;
      }
      if (name === 'duque' && playing && !still) base.y -= 2 * pulse;
      if (a.def.rest) base.rot += a.def.rest;
      a.el.style.transform = toCss(a.sample(t, base), a.def.box);
    }

    shake *= Math.exp(-9 * dt); punch *= Math.exp(-6.3 * dt);
    cam.style.transform = cameraTransform({ t, pulse, punch, shake, playing, reduced: still });
    fx.lamps(pulse * (playing ? 1 : 0.4));
    fx.draw(t);
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);
}

install();
