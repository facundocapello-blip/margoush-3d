import { Actor } from '../molde/Actor';
import { Escena, tira } from '../molde/Escena';

// Provisorio: se reemplaza por las tomas del guion.
export const PostChaky = () => (
  <Escena fondo="chase_ba_fondo" lugar="Buenos Aires">
    <Actor frames={tira('chase_cepi_drive', 6)} x={640} y={[600, 500]} height={[363, 182]} />
  </Escena>
);
