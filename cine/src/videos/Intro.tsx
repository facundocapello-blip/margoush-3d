import { Actor } from '../molde/Actor';
import { Escena, tira } from '../molde/Escena';

// Provisorio: se reemplaza por las tomas del guion.
export const Intro = () => (
  <Escena fondo="calle_buenos_aires" lugar="Caminito">
    <Actor frames={tira('chase_chaky_run', 12)} x={640} y={[600, 500]} height={[440, 220]} />
  </Escena>
);
