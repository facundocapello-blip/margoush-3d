import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

// Solo nombres de lugar (iguales en ES y FR); los diálogos van en los subtítulos.
export const Rotulo = ({ texto, desde = 6 }: { texto: string; desde?: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - desde, fps, config: { damping: 11 } });
  return (
    <div style={{ position: 'absolute', top: 118, left: 48, transform: `scale(${s})`, transformOrigin: 'left top', font: '700 54px Fredoka, "Segoe UI", sans-serif', color: '#ffd36e', textShadow: '0 4px 0 #3a1d4f, 0 8px 18px #000a' }}>
      {texto}
    </div>
  );
};
