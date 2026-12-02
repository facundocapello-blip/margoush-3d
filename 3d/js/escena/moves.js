// Movimientos reutilizables de la escena viva: funciones puras + Actor.
const ease = u => 1 - Math.pow(1 - u, 3);
export const MAX_MOVES = 6;

// Golpe con anticipación -> contacto -> rebote amortiguado. u en [0,1].
export function strike(u, windup = 0.3) {
  if (u < windup) return -0.3 * ease(u / windup);
  if (u < windup + 0.1) return -0.3 + 1.3 * ((u - windup) / 0.1) ** 2;
  const v = (u - windup - 0.1) / (0.9 - windup);
  return Math.exp(-4.5 * v) * Math.cos(9 * v) * (1 - v);
}

// Rebote desde el contacto (cuando el golpe ya ocurrió: toque del jugador).
export function rebound(u) { return Math.exp(-5 * u) * Math.cos(11 * u) * (1 - u); }

const nowSec = () => performance.now() / 1000;

export class Actor {
  constructor(name, phase = 0) {
    this.name = name;
    this.phase = phase;
    this.moves = [];
  }
  get active() { return this.moves.length; }
  // fn(u) devuelve {x,y,rot,sx,sy} parciales; t0 permite agendar a futuro o testear.
  add(dur, fn, t0 = nowSec()) {
    this.moves.push({ t0, dur, fn });
    while (this.moves.length > MAX_MOVES) this.moves.shift();
  }
  sample(t, base = {}) {
    let x = base.x || 0, y = base.y || 0, rot = base.rot || 0;
    let sx = base.sx ?? 1, sy = base.sy ?? 1;
    this.moves = this.moves.filter(m => {
      const u = (t - m.t0) / m.dur;
      if (u >= 1) return false;
      if (u < 0) return true;
      const d = m.fn(u);
      x += d.x || 0; y += d.y || 0; rot += d.rot || 0;
      sx *= d.sx ?? 1; sy *= d.sy ?? 1;
      return true;
    });
    return { x, y, rot, sx, sy };
  }
}

// x/y en px de arte; box = [x0,y0,x1,y1] de la capa -> porcentajes de su propia caja.
export function toCss(T, box) {
  const w = box[2] - box[0], h = box[3] - box[1];
  return `translate(${(T.x / w * 100).toFixed(3)}%, ${(T.y / h * 100).toFixed(3)}%) rotate(${T.rot.toFixed(2)}deg) scale(${T.sx.toFixed(4)}, ${T.sy.toFixed(4)})`;
}
