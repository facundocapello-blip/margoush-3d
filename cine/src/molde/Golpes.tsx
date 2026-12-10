import { AbsoluteFill, interpolate, random, useCurrentFrame } from 'remotion';
import type { ReactNode } from 'react';

// Temblor de cámara: fuerte al principio y se apaga (ruido pseudoaleatorio estable entre renders).
export const Temblor = ({ desde, dura = 12, fuerza = 18, children }: { desde: number; dura?: number; fuerza?: number; children: ReactNode }) => {
  const f = useCurrentFrame() - desde;
  const k = f >= 0 && f < dura ? fuerza * (1 - f / dura) : 0;
  const dx = k * (random('x' + f) * 2 - 1), dy = k * 0.6 * (random('y' + f) * 2 - 1);
  return <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${k ? 1.04 : 1})` }}>{children}</AbsoluteFill>;
};

// Fogonazo: blanco que se apaga rápido.
export const Fogonazo = ({ en, color = '#fff' }: { en: number; color?: string }) => {
  const o = interpolate(useCurrentFrame() - en, [0, 1, 7], [0, 0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: 'none' }} />;
};

// Billetes que vuelan (el pago de Chaky se entiende sin sonido).
export const Billetes = ({ x, y, cuantos = 14 }: { x: number; y: number; cuantos?: number }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: cuantos }, (_, i) => {
        const t = f - i * 3;
        if (t < 0) return null;
        const vx = (random('vx' + i) * 2 - 1) * 9, vy = -14 - random('vy' + i) * 8;
        return (
          <div key={i} style={{ position: 'absolute', left: x + vx * t, top: y + vy * t + 0.6 * t * t, fontSize: 54, transform: `rotate(${t * (random('r' + i) * 30 - 15)}deg)` }}>💵</div>
        );
      })}
    </>
  );
};
