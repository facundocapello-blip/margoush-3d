// «Cuadrá la caja»: la pelea contra Pinky el contador. Lógica pura (sin DOM): tablero 4×4 estilo 2048 donde
// se juntan billetes iguales. Tres rondas con meta creciente; en la última hay un cheque rebotado que bloquea una casilla.
export const SIZE = 4;
export const ROUNDS = [
  { goal: 64, secs: 90, blocked: 0 },
  { goal: 128, secs: 110, blocked: 0, seal: { every: 11, count: 2, secs: 5 } },               // Pinky sella (tapa) billetes un rato
  { goal: 256, secs: 150, blocked: 1, seal: { every: 9, count: 3, secs: 5 }, inflate: 14 },  // + inflación: mete un billete de más
];
// El premio de Margot baja la primera meta o agrega tiempo a esa ronda.
export function roundsFor(hp = 30, campaign = false) {
  return ROUNDS.map((r, i) => {
    // En la campaña la dificultad sube con los sellos, el cheque y la inflación.
    if (i !== 0) return { ...r, goal: campaign ? 64 : r.goal };
    if (hp <= 26) return { ...r, goal: 32 };
    return { ...r, secs: r.secs + (hp === 28 ? 8 : 0) };
  });
}
export const BLOCK = -1;

export function makeRng(seed = Date.now() % 2147483647 || 1) {
  let s = seed % 2147483647; if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function newBoard(round, rng) {
  const b = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  for (let i = 0; i < round.blocked; i++) {
    for (let tries = 0; tries < 40; tries++) {
      const r = 1 + Math.floor(rng() * 2), c = 1 + Math.floor(rng() * 2); // el cheque va en el centro
      if (b[r][c] === 0) { b[r][c] = BLOCK; break; }
    }
  }
  spawn(b, rng); spawn(b, rng);
  return b;
}

export function spawn(b, rng) {
  const free = [];
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (b[r][c] === 0) free.push([r, c]);
  if (!free.length) return null;
  const [r, c] = free[Math.floor(rng() * free.length)];
  b[r][c] = rng() < 0.9 ? 2 : 4;
  return { r, c, v: b[r][c] };
}

// Desliza hacia dir ('left' | 'right' | 'up' | 'down'). Devuelve { board, moved, gained, merges:[valores] }.
export function slide(board, dir) {
  const b = board.map(row => row.slice());
  const horiz = dir === 'left' || dir === 'right', rev = dir === 'right' || dir === 'down';
  let gained = 0, moved = false; const merges = [];
  for (let k = 0; k < SIZE; k++) {
    const idx = Array.from({ length: SIZE }, (_, i) => i);
    const pos = (i) => (horiz ? [k, i] : [i, k]);
    // Los bloqueos cortan la línea en tramos que se mueven por separado
    let seg = [];
    const flush = () => {
      if (!seg.length) return;
      const cells = rev ? seg.slice().reverse() : seg.slice();
      const vals = cells.map(([r, c]) => b[r][c]).filter(v => v > 0);
      const out = [];
      for (let i = 0; i < vals.length; i++) {
        if (vals[i] === vals[i + 1]) { out.push(vals[i] * 2); gained += vals[i] * 2; merges.push(vals[i] * 2); i++; }
        else out.push(vals[i]);
      }
      cells.forEach(([r, c], i) => { const nv = out[i] || 0; if (b[r][c] !== nv) moved = true; b[r][c] = nv; });
      seg = [];
    };
    for (const i of idx) { const [r, c] = pos(i); if (b[r][c] === BLOCK) flush(); else seg.push([r, c]); }
    flush();
  }
  return { board: b, moved, gained, merges };
}

export const maxTile = (b) => Math.max(0, ...b.flat());
export const canMove = (b) => ['left', 'right', 'up', 'down'].some(d => slide(b, d).moved);
// 0..1: qué tan cerca está de la meta (por potencias de 2)
export const progress = (b, goal) => { const m = maxTile(b); return m < 2 ? 0 : Math.min(1, Math.log2(m) / Math.log2(goal)); };
// Cuánto de la «deuda» de Pinky queda (3 rondas)
export const debtLeft = (roundIdx, p, total = ROUNDS.length) => Math.max(0, 1 - (roundIdx + Math.min(1, p)) / total);

// Versión con identidad (para animar el deslizamiento): tiles = [{id,r,c,v}] (el cheque es v:-1 y no se mueve).
// Devuelve { moves:[{id,r,c}], merges:[{a,b,r,c,v}] } donde a y b son los ids que se juntan en (r,c).
export function slideTiles(tiles, dir) {
  const horiz = dir === 'left' || dir === 'right', rev = dir === 'right' || dir === 'down';
  const moves = [], merges = [];
  for (let k = 0; k < SIZE; k++) {
    const line = tiles.filter(t => (horiz ? t.r : t.c) === k).sort((p, q) => (horiz ? p.c - q.c : p.r - q.r));
    const at = (i) => (horiz ? { r: k, c: i } : { r: i, c: k });
    let seg = [], start = 0;
    const flush = (from, to) => { // casillas from..to (inclusive) con las fichas de seg
      const order = rev ? seg.slice().reverse() : seg.slice();
      const cells = []; for (let i = from; i <= to; i++) cells.push(i); if (rev) cells.reverse();
      let ci = 0;
      for (let i = 0; i < order.length; i++) {
        const t = order[i], n = order[i + 1], p = at(cells[ci]);
        if (n && n.v === t.v) { merges.push({ a: t.id, b: n.id, r: p.r, c: p.c, v: t.v * 2 }); moves.push({ id: t.id, ...p }, { id: n.id, ...p }); i++; }
        else moves.push({ id: t.id, ...p });
        ci++;
      }
      seg = [];
    };
    for (let i = 0; i < SIZE; i++) {
      const p = at(i), t = line.find(x => x.r === p.r && x.c === p.c);
      if (t && t.v === BLOCK) { flush(start, i - 1); start = i + 1; }
      else if (t) seg.push(t);
    }
    flush(start, SIZE - 1);
  }
  return { moves, merges };
}

// Escalera visual de billetes desde $2 hasta la meta (p. ej. [2, 4, 8, 16, 32, 64])
export function ladderFor(goal) {
  const out = [];
  for (let v = 2; v <= goal; v *= 2) out.push(v);
  return out;
}

// Encuentra la mejor dirección con fusión y devuelve un par combinable para guiar al jugador.
export function findBestMergeHint(board) {
  let best = null;
  for (const dir of ['right', 'down', 'left', 'up']) {
    const r = slide(board, dir);
    if (r.moved && r.gained > 0 && (!best || r.gained > best.gained)) {
      best = { dir, gained: r.gained };
    }
  }
  if (!best) return null;
  const horiz = best.dir === 'left' || best.dir === 'right';
  const rev = best.dir === 'right' || best.dir === 'down';
  const pairs = [];
  let bestVal = 0;
  for (let k = 0; k < SIZE; k++) {
    const order = Array.from({ length: SIZE }, (_, i) => (rev ? SIZE - 1 - i : i));
    let prev = null;
    for (const i of order) {
      const r = horiz ? k : i, c = horiz ? i : k, v = board[r][c];
      if (v === BLOCK) { prev = null; continue; }
      if (v === 0) continue;
      if (prev && prev.v === v) {
        pairs.push([[prev.r, prev.c], [r, c]]);
        if (v > bestVal) bestVal = v;
        prev = null;
      } else {
        prev = { r, c, v };
      }
    }
  }
  if (!pairs.length) return null;
  // Priorizar el par de mayor valor para que la guía muestre el movimiento más útil
  pairs.sort((p1, p2) => board[p2[0][0]][p2[0][1]] - board[p1[0][0]][p1[0][1]]);
  return { dir: best.dir, pairs, value: bestVal };
}
