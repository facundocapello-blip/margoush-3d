import { AbsoluteFill } from 'remotion';
import type { ReactNode } from 'react';
import { Fondo } from './Fondo';
import { Franjas } from './Franjas';
import { Rotulo } from './Rotulo';

export const Escena = ({ fondo, lugar, children }: { fondo: string; lugar: string; children: ReactNode }) => (
  <AbsoluteFill>
    <Fondo src={fondo} paneo={[30, -30]} zoom={[1.08, 1.16]} />
    {children}
    <Franjas />
    <Rotulo texto={lugar} />
  </AbsoluteFill>
);

export const tira = (prefijo: string, n: number) => Array.from({ length: n }, (_, i) => prefijo + i);
