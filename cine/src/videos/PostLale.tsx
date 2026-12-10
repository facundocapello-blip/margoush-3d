import { Actor } from '../molde/Actor';
import { Escena, tira } from '../molde/Escena';

// Provisorio: se reemplaza por las tomas del guion.
export const PostLale = () => (
  <Escena fondo="granja_lapadite" lugar="Ferme Lapadite">
    <Actor frames={tira('chase_pinky_run', 12)} x={640} y={[600, 500]} height={[429, 215]} />
  </Escena>
);
