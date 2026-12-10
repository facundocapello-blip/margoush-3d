import { AbsoluteFill, Sequence } from 'remotion';
import { Actor, Sombra } from '../molde/Actor';
import { Fondo } from '../molde/Fondo';
import { Franjas } from '../molde/Franjas';
import { Billetes, Fogonazo, Temblor } from '../molde/Golpes';
import { Rotulo } from '../molde/Rotulo';
import { tira } from '../molde/Escena';

// Guion: cine/guiones/intro.md (25 s). s() pasa segundos a cuadros.
const s = (seg: number) => Math.round(seg * 30);
export const INTRO_DURA = s(25);
const PISO = 610;
const MARGOT = [1]; // celda del cochecito con Margot despierta (la 0 duerme y la 2 llora: nunca)

const Familia = ({ frena }: { frena: boolean }) => (
  <>
    <Sombra x={[250, frena ? 470 : 520]} y={PISO} ancho={170} ventana={[0, s(3)]} />
    <Actor sprite="marine_walk_sheet" x={[250, frena ? 470 : 520]} y={PISO} height={400} ventana={[0, s(3)]} fps={frena ? 0 : 12} />
    <Sombra x={[400, frena ? 640 : 670]} y={PISO} ancho={150} ventana={[0, s(3)]} />
    <Actor sprite="margot_sheet" cuadros={MARGOT} fps={4} rebote={10} x={[400, frena ? 640 : 670]} y={PISO} height={240} ventana={[0, s(3)]} />
    <Sombra x={[90, frena ? 330 : 370]} y={PISO} ancho={170} ventana={[0, s(3)]} />
    <Actor sprite="douge_walk_sheet" x={[90, frena ? 330 : 370]} y={PISO} height={410} ventana={[0, s(3)]} fps={frena ? 0 : 12} />
  </>
);

export const Intro = () => (
  <AbsoluteFill style={{ backgroundColor: '#0b0712' }}>
    {/* 1 · Domingo en Le Concept */}
    <Sequence durationInFrames={s(3)}>
      <Fondo src="calle_buenos_aires" paneo={[40, -20]} zoom={[1.1, 1.14]} />
      <Familia frena={false} />
      <Rotulo texto="Le Concept" />
    </Sequence>
    {/* 2 · Margot se ríe (acercamiento) */}
    <Sequence from={s(3)} durationInFrames={s(1.5)}>
      <Fondo src="calle_buenos_aires" paneo={[-80, -120]} zoom={[1.6, 1.8]} origen="55% 70%" />
      <Actor frames={tira('arena_margot_cheer_a', 12)} fps={12} x={640} y={[650, 660]} height={[430, 480]} />
    </Sequence>
    {/* 3 · Entra BIG CHAKY: temblor y fogonazo; la familia da un paso para cuidar a Margot */}
    <Sequence from={s(4.5)} durationInFrames={s(3.5)}>
      <Temblor desde={s(1.5)} dura={14} fuerza={22}>
        <Fondo src="calle_buenos_aires" paneo={[40, -60]} zoom={[1.1, 1.18]} />
        <Actor sprite="margot_sheet" cuadros={MARGOT} fps={4} rebote={6} x={150} y={PISO} height={220} />
        <Actor sprite="marine_walk_sheet" fps={8} x={[150, 230]} y={PISO} height={390} />
        <Actor sprite="douge_walk_sheet" fps={8} x={[20, 110]} y={PISO} height={400} />
        <Sombra x={[1420, 880]} y={PISO + 20} ancho={260} ventana={[0, s(2.2)]} />
        <Actor sprite="chaky_walk_sheet" flip x={[1420, 880]} y={PISO + 20} height={[600, 620]} ventana={[0, s(2.2)]} fps={10} />
      </Temblor>
      <Fogonazo en={s(1.5)} />
    </Sequence>
    {/* 4 · La banda cobra */}
    <Sequence from={s(8)} durationInFrames={s(3)}>
      <Fondo src="calle_buenos_aires" paneo={[-60, -100]} zoom={1.18} />
      <Actor sprite="chaky_walk_sheet" fps={8} x={[330, 450]} y={PISO + 20} height={600} />
      {(['pinky', 'lale', 'cepi'] as const).map((id, n) => (
        <Actor key={id} sprite={`${id}_walk_sheet`} flip x={[1400 + n * 160, 760 + n * 170]} y={PISO} height={410} ventana={[n * 6, s(1.8) + n * 6]} />
      ))}
      <Sequence from={s(0.4)}><Billetes x={640} y={330} /></Sequence>
    </Sequence>
    {/* 5 · Se la lleva */}
    <Sequence from={s(11)} durationInFrames={s(2.5)}>
      <Fondo src="calle_buenos_aires" paneo={[-20, -80]} zoom={1.14} />
      <Actor sprite="marine_run" fps={14} x={[150, 420]} y={PISO} height={370} ventana={[s(0.8), s(2.5)]} />
      <Actor sprite="douge_run" fps={14} x={[20, 290]} y={PISO + 10} height={380} ventana={[s(1), s(2.5)]} />
      <Sombra x={[420, 1500]} y={PISO} ancho={280} />
      <Actor sprite="chaky_run" fps={14} x={[420, 1500]} y={PISO} height={430} />
    </Sequence>
    {/* 6 · Persecución por Caminito: el bombo los traba */}
    <Sequence from={s(13.5)} durationInFrames={s(7)}>
      <Fondo src="calle_buenos_aires" corre={18} zoom={1.15} />
      <Actor sprite="chaky_run" fps={14} x={[880, 1020]} y={PISO} height={400} rebote={6} />
      <Sequence from={s(2.3)} durationInFrames={s(2.5)}>
        <Actor sprite="bombo_sheet" fps={8} flip x={[1400, 380]} y={PISO + 10} height={360} />
      </Sequence>
      <Actor sprite="marine_run" fps={14} x={[330, 470]} y={PISO} height={370} />
      <Actor sprite="douge_run" fps={14} x={[150, 300]} y={PISO + 10} height={380} />
      <Rotulo texto="Caminito" />
    </Sequence>
    {/* 7 · Hangar VIP de Ezeiza y remate */}
    <Sequence from={s(20.5)} durationInFrames={s(2)}>
      <Fondo src="arena_aeropuerto_fondo" zoom={[1.05, 1.35]} origen="50% 60%" />
      <Actor frames={tira('chase_chaky_run', 12)} fps={16} x={640} y={[650, 520]} height={[420, 200]} />
      <Rotulo texto="Ezeiza · Hangar VIP" />
    </Sequence>
    <Sequence from={s(22.5)} durationInFrames={s(2.5)}>
      <Fondo src="arena_aeropuerto_fondo" zoom={[1.35, 1.45]} origen="50% 60%" />
      <Actor frames={['arena_chaky_dance_idle', 'arena_chaky_dance_laugh']} fps={4} x={640} y={[700, 690]} height={[560, 600]} rebote={8} />
      <Fogonazo en={0} color="#ffe6ff" />
    </Sequence>
    <Franjas />
  </AbsoluteFill>
);
