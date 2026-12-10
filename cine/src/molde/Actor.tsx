import { Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { sprite as entry } from './manifest';
import { Recorrido, Ventana, useRecorrido } from './tiempo';

type Props = {
  sprite?: string; // tira de cuadros de manifest.json
  cuadros?: number[]; // qué celdas de la tira usar (por defecto, todas)
  frames?: string[]; // o cuadros sueltos
  fps?: number;
  x: Recorrido; // centro
  y: Recorrido; // pies
  height: Recorrido;
  ventana?: Ventana; // cuándo ocurre el recorrido
  flip?: boolean;
  rebote?: number; // px de saltito al ritmo de los cuadros
};

export const Actor = ({ sprite, cuadros, frames, fps = 12, x, y, height, ventana, flip, rebote = 0 }: Props) => {
  const frame = useCurrentFrame();
  const { fps: videoFps } = useVideoConfig();
  const en = useRecorrido(ventana);
  const paso = Math.floor((frame * fps) / videoFps);
  const s = entry(frames ? frames[paso % frames.length] : sprite!);
  const lista = cuadros ?? Array.from({ length: s.frames }, (_, i) => i);
  const i = frames ? 0 : lista[paso % lista.length];
  const alto = en(height);
  const k = alto / s.cellH;
  const w = s.cellW * k;
  const salto = rebote * Math.abs(Math.sin((frame * fps * Math.PI) / videoFps / 2));
  return (
    <div style={{ position: 'absolute', left: en(x) - w / 2, top: en(y) - alto - salto, width: w, height: alto, overflow: 'hidden', transform: flip ? 'scaleX(-1)' : undefined }}>
      <Img src={staticFile(s.file)} style={{ position: 'absolute', maxWidth: 'none', width: s.w * k, height: s.h * k, left: -(i % s.cols) * w, top: -Math.floor(i / s.cols) * alto }} />
    </div>
  );
};

// Sombra en el piso: que los personajes no floten sobre las fachadas.
export const Sombra = ({ x, y, ancho, ventana }: { x: Recorrido; y: Recorrido; ancho: Recorrido; ventana?: Ventana }) => {
  const en = useRecorrido(ventana);
  const w = en(ancho);
  return <div style={{ position: 'absolute', left: en(x) - w / 2, top: en(y) - w * 0.08, width: w, height: w * 0.16, borderRadius: '50%', background: 'radial-gradient(closest-side, #0009, #0000)' }} />;
};
