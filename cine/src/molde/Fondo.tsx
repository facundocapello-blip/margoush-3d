import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { sprite } from './manifest';

type Par = [number, number];

// paneo: desplazamiento horizontal en px; zoom: escala (1 = llena el cuadro).
export const Fondo = ({ src, paneo = [0, 0], zoom = [1.08, 1.08] }: { src: string; paneo?: Par; zoom?: Par }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = (v: Par) => interpolate(frame, [0, durationInFrames - 1], v);
  return (
    <AbsoluteFill style={{ backgroundColor: '#0b0712' }}>
      <Img src={staticFile(sprite(src).file)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `translateX(${t(paneo)}px) scale(${t(zoom)})` }} />
    </AbsoluteFill>
  );
};
