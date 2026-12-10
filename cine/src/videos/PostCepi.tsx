import { Actor } from '../molde/Actor';
import { Escena, tira } from '../molde/Escena';

// Provisorio: se reemplaza por las tomas del guion.
export const PostCepi = () => (
  <Escena fondo="le_ble" lugar="Paris">
    <Actor frames={tira('chase_lale_run', 12)} x={640} y={[500, 600]} height={[220, 440]} />
  </Escena>
);
