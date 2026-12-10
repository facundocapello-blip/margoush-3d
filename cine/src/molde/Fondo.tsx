import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { sprite } from './manifest';
import { Recorrido, Ventana, useRecorrido } from './tiempo';

// paneo: desplazamiento horizontal en px (no pasar de ±(zoom − 1) × 640 o se ve el borde); zoom: escala (1 = llena el cuadro);
// corre: px por cuadro de una calle que pasa sin fin (copias seguidas: la unión cae entre dos casas).
export const Fondo = ({ src, paneo = 0, zoom = 1.08, corre = 0, ventana, origen = '50% 50%' }:
  { src: string; paneo?: Recorrido; zoom?: Recorrido; corre?: number; ventana?: Ventana; origen?: string }) => {
  const frame = useCurrentFrame();
  const en = useRecorrido(ventana);
  const img = staticFile(sprite(src).file);
  if (corre) {
    const s = sprite(src), alto = 720 * en(zoom), ancho = (s.w / s.h) * alto;
    const off = (frame * corre) % ancho;
    return (
      <AbsoluteFill style={{ backgroundColor: '#0b0712', overflow: 'hidden' }}>
        {[0, 1, 2, 3].map(n => (
          <Img key={n} src={img} style={{ position: 'absolute', top: (720 - alto) / 2, height: alto, width: ancho, maxWidth: 'none', left: n * ancho - off}} />
        ))}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: '#0b0712', overflow: 'hidden' }}>
      <Img src={img} style={{ width: '100%', height: '100%', objectFit: 'cover', transformOrigin: origen, transform: `translateX(${en(paneo)}px) scale(${en(zoom)})` }} />
    </AbsoluteFill>
  );
};
