// «Margot con crayones»: minijuego de dibujar con el dedo. Margot pide un dibujo simple, vos lo trazás sobre la
// línea punteada. Módulo puro (sin DOM): formas, muestreo y puntaje. La interfaz vive en 3d/crayones.html.
// Coordenadas normalizadas: el dibujo cabe en [-1, 1] × [-1, 1].

const circle = (cx, cy, r, n = 28) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2 - Math.PI / 2) * r, cy + Math.sin((i / n) * Math.PI * 2 - Math.PI / 2) * r]);
const line = (...pts) => pts;

export const SHAPES = {
  pelota: {
    name: { es: 'una pelota', fr: 'un ballon' },
    strokes: [circle(0, 0, 0.75, 36)]
  },
  sol: {
    name: { es: 'un sol', fr: 'un soleil' },
    strokes: [circle(0, 0, 0.5), ...Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return line([Math.cos(a) * 0.68, Math.sin(a) * 0.68], [Math.cos(a) * 0.98, Math.sin(a) * 0.98]); })]
  },
  casa: {
    name: { es: 'una casa', fr: 'une maison' },
    strokes: [line([-0.6, 0.9], [-0.6, -0.1], [0.6, -0.1], [0.6, 0.9], [-0.6, 0.9]), line([-0.78, -0.1], [0, -0.85], [0.78, -0.1]), line([-0.17, 0.9], [-0.17, 0.4], [0.17, 0.4], [0.17, 0.9]), line([0.3, 0.1], [0.5, 0.1], [0.5, 0.3], [0.3, 0.3], [0.3, 0.1])]
  },
  flor: {
    name: { es: 'una flor', fr: 'une fleur' },
    strokes: [circle(0, -0.4, 0.22, 20), circle(0, -0.4, 0.62, 28), line([0, 0.22], [0, 0.95]), line([0, 0.65], [0.4, 0.45]), line([0, 0.75], [-0.4, 0.55])]
  }
};
// De fácil a difícil: pelota (un círculo), sol, casa. La flor quedó afuera: era demasiado difícil para el dedo.
export const ORDER = ['pelota', 'sol', 'casa'];
export const TOLERANCE = 0.13;   // qué tan cerca de la línea cuenta como «sobre la línea»
export const ROUND_SECONDS = 20; // antes 26: tres dibujos en 1 min en vez de 1 min 18 s

// Parte un recorrido en puntos separados por `step` (para comparar sin importar la velocidad del dedo).
export function sample(strokes, step = 0.05) {
  const out = [];
  for (const s of strokes) {
    for (let i = 0; i < s.length - 1; i++) {
      const [x0, y0] = s[i], [x1, y1] = s[i + 1], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / step));
      for (let k = 0; k < n; k++) out.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
    }
    if (s.length) out.push(s[s.length - 1]);
  }
  return out;
}

const near = (p, pts, tol) => { const t2 = tol * tol; for (const q of pts) { const dx = p[0] - q[0], dy = p[1] - q[1]; if (dx * dx + dy * dy <= t2) return true; } return false; };

// cobertura: cuánto de la línea pintaste · precisión: cuánto de lo que pintaste está sobre la línea · parecido: ambos juntos (0 a 1)
export function scoreDrawing(shapeKey, strokes, tol = TOLERANCE) {
  const T = sample(SHAPES[shapeKey].strokes, 0.05), D = sample(strokes, 0.04);
  if (!D.length) return { coverage: 0, precision: 0, similarity: 0, stars: 0 };
  const coverage = T.filter(t => near(t, D, tol)).length / T.length;
  const precision = D.filter(d => near(d, T, tol * 1.35)).length / D.length;
  const similarity = Math.max(0, Math.min(1, coverage * Math.pow(precision, 1.6)));
  return { coverage, precision, similarity, stars: starsFor(similarity) };
}
export const starsFor = s => (s >= 0.8 ? 3 : s >= 0.55 ? 2 : s >= 0.3 ? 1 : 0);

// Nota final de la partida (promedio de las rondas) → S, A, B, C o D (el mismo formato que los otros interludios)
export function gradeFor(avg) { return avg >= 0.8 ? 'S' : avg >= 0.65 ? 'A' : avg >= 0.5 ? 'B' : avg >= 0.3 ? 'C' : 'D'; }
export const average = list => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
