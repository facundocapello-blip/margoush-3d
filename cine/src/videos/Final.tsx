import { Actor } from '../molde/Actor';
import { Escena, tira } from '../molde/Escena';

// Provisorio: se reemplaza por las tomas del guion.
export const Final = ({ heroId }: { heroId: 'douge' | 'marine' }) => (
  <Escena fondo="street_bg" lugar="Paris">
    <Actor sprite={`arena_${heroId}_victory_sheet`} fps={8} x={470} y={610} height={430} />
    <Actor frames={tira('arena_margot_cheer_a', 12)} x={800} y={610} height={300} />
  </Escena>
);
