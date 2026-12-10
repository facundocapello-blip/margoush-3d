import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { sprite as entry } from './manifest';

type Recorrido = number | [number, number];

type Props = {
  sprite?: string; // tira de cuadros de manifest.json
  frames?: string[]; // o cuadros sueltos
  fps?: number;
  x: Recorrido; // centro
  y: Recorrido; // pies
  height: Recorrido;
  flip?: boolean;
};

export const Actor = ({ sprite, frames, fps = 12, x, y, height, flip }: Props) => {
  const frame = useCurrentFrame();
  const { fps: videoFps, durationInFrames } = useVideoConfig();
  const en = (v: Recorrido) => (Array.isArray(v) ? interpolate(frame, [0, durationInFrames - 1], v) : v);
  const paso = Math.floor((frame * fps) / videoFps);
  const s = entry(frames ? frames[paso % frames.length] : sprite!);
  const i = frames ? 0 : paso % s.frames;
  const alto = en(height);
  const k = alto / s.cellH;
  const w = s.cellW * k;
  return (
    <div style={{ position: 'absolute', left: en(x) - w / 2, top: en(y) - alto, width: w, height: alto, overflow: 'hidden', transform: flip ? 'scaleX(-1)' : undefined }}>
      <Img src={staticFile(s.file)} style={{ position: 'absolute', maxWidth: 'none', width: s.w * k, height: s.h * k, left: -(i % s.cols) * w, top: -Math.floor(i / s.cols) * alto }} />
    </div>
  );
};
