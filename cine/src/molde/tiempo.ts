import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export type Recorrido = number | [number, number];
// Ventana en cuadros (dentro de la toma) en la que ocurre un recorrido; por defecto, toda la toma.
export type Ventana = [number, number];

export function useRecorrido(ventana?: Ventana) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const [a, b] = ventana ?? [0, durationInFrames - 1];
  return (v: Recorrido) => (Array.isArray(v)
    ? interpolate(frame, [a, b], v, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) })
    : v);
}
