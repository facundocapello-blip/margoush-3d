import { Actor } from '../molde/Actor';
import { Escena, tira } from '../molde/Escena';

// Provisorio: se reemplaza por las tomas del guion.
export const PostPinky = () => (
  <Escena fondo="henris" lugar="HENRIS">
    <Actor sprite="facu_walk_sheet" fps={9} x={[-150, 1430]} y={610} height={400} />
  </Escena>
);
