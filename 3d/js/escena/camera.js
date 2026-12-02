// Cámara de la escena: deriva lenta, golpe en el compás y temblor.
export const MAX_DT = 0.05;
export function clampDt(dt) { return Math.max(0, Math.min(MAX_DT, dt)); }

export function cameraTransform({ t = 0, pulse = 0, punch = 0, shake = 0, playing = false, reduced = false, rand = Math.random } = {}) {
  if (reduced) return 'none';
  const drift = Math.sin(t * 0.18) * 0.6;
  const zoom = 1.03 + 0.006 * pulse * (playing ? 1 : 0) + 0.02 * punch;
  const sxk = (rand() - 0.5) * 6 * shake, syk = (rand() - 0.5) * 6 * shake;
  return `translate(${(drift + sxk / 12).toFixed(3)}%, ${(syk / 8).toFixed(3)}%) scale(${zoom.toFixed(4)})`;
}
