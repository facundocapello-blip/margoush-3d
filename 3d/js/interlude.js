// Interludios «Mientras tanto…»: el secuestrador hace de niñero de Margot y la pone a jugar.
// Módulo puro (sin DOM): premio según la nota, textos ES/FR y poses por jefe.
// Lo usan ¡Otra, Margot! (3d/js/otra-margot.js), la torre de medialunas y la campaña.

// Vida con la que arranca el jefe (tiene 30; pasa de fase a 20 y a 10).
export const INTERLUDE_HP = { S: 24, A: 26, B: 28, C: 30, D: 30 };
export const FULL_HP = 30;

const KEY_OF = { S: 'ko', A: 'mareado', B: 'aturdido', C: 'intento', D: 'intento' };

// grade: 'S'..'D'; skipped: true si el jugador salteó el interludio (cuenta como intento, sin premio).
export function interludeReward(grade, skipped = false) {
  if (skipped || !(grade in INTERLUDE_HP)) return { hp: FULL_HP, key: 'intento' };
  return { hp: INTERLUDE_HP[grade], key: KEY_OF[grade] };
}

// Porcentaje de vida que se le saca al jefe (para el cartel).
export const lifeCut = hp => Math.round((1 - hp / FULL_HP) * 100);

export function bossLifeAdvantage(hp) {
  return hp < FULL_HP && Object.values(INTERLUDE_HP).includes(hp) ? lifeCut(hp) : 0;
}

// Poses del jefe (assets/arena_<jefe>_<pose>.webp): reposo, golpeado (fiebre) y la del final según el premio.
export const BOSS_LINES = {
  cepi: {
    name: 'Cepi',
    poses: { idle: 'idle', hurt: 'hurt', ko: 'ko', mareado: 'stun', aturdido: 'idle', intento: 'idle' },
    card: {
      kicker: { es: 'Mientras tanto…', fr: 'Pendant ce temps…' },
      line: { es: '¿Esta nena no se cansa nunca?', fr: 'Cette petite ne se fatigue jamais ?' },
      go: { es: '¡A molestar!', fr: 'Au charbon !' },
      skip: { es: 'Saltar', fr: 'Passer' },
    },
    results: {
      ko: { es: '¡Cepi quedó KO de los nervios! −20 % de vida', fr: 'Cepi est K.O. à force de nerfs ! −20 % de vie' },
      mareado: { es: '¡Lo dejó mareado! −13 % de vida', fr: 'Il en a la tête qui tourne ! −13 % de vie' },
      aturdido: { es: 'Cepi quedó medio aturdido. −7 % de vida', fr: 'Cepi est un peu sonné. −7 % de vie' },
      intento: { es: 'Margot lo intentó… Cepi sigue fresco como una lechuga', fr: 'Margot a essayé… Cepi est frais comme un gardon' },
    },
    back: { es: 'Volver al rescate', fr: 'Retour au sauvetage' },
  },
  lale: {
    name: 'Lale',
    poses: { idle: 'idle', hurt: 'hurt', ko: 'ko', mareado: 'floured', aturdido: 'idle', intento: 'idle' },
    card: {
      kicker: { es: 'Mientras tanto…', fr: 'Pendant ce temps…' },
      line: { es: '¡Mis medialunas, Margot! ¡Me dejás sin manteca!', fr: 'Mes croissants, Margot ! Tu me laisses sans beurre !' },
      go: { es: '¡A amasar!', fr: 'À la pâte !' },
      skip: { es: 'Saltar', fr: 'Passer' },
    },
    results: {
      ko: { es: '¡Lale quedó KO, tirado sobre la manteca! −20 % de vida', fr: 'Lale est K.O., écroulé sur le beurre ! −20 % de vie' },
      mareado: { es: '¡Lo dejó mareado y enharinado! −13 % de vida', fr: 'Il est étourdi et tout enfariné ! −13 % de vie' },
      aturdido: { es: 'Lale quedó medio aturdido. −7 % de vida', fr: 'Lale est un peu sonné. −7 % de vie' },
      intento: { es: 'Margot lo intentó… Lale sigue entero, con manteca y todo', fr: 'Margot a essayé… Lale est intact, beurre compris' },
    },
    back: { es: 'Volver al rescate', fr: 'Retour au sauvetage' },
  },
  pinky: {
    name: 'Pinky',
    poses: { idle: 'idle', hurt: 'hurt', ko: 'ko', mareado: 'stun', aturdido: 'idle', intento: 'idle' },
    card: {
      kicker: { es: 'Mientras tanto…', fr: 'Pendant ce temps…' },
      line: { es: '¡Margot, el cartel de tarifas no se dibuja!', fr: 'Margot, on ne dessine pas sur le panneau des tarifs !' },
      go: { es: '¡A dibujar!', fr: 'On dessine !' },
      skip: { es: 'Saltar', fr: 'Passer' },
    },
    results: {
      ko: { es: '¡Pinky quedó KO de la ternura! La primera meta baja a $32.', fr: 'Pinky est K.O. de tendresse ! Le premier objectif passe à $32.' },
      mareado: { es: '¡Lo dejó mareado de tanto crayón! La primera meta baja a $32.', fr: 'Il a la tête qui tourne à force de crayons ! Le premier objectif passe à $32.' },
      aturdido: { es: '¡Pinky quedó medio aturdido! Tenés 8 segundos extra en la primera ronda.', fr: 'Pinky est un peu sonné ! Tu as 8 secondes de plus dans la première manche.' },
      intento: { es: 'Margot lo intentó… Pinky sigue cobrando como si nada', fr: 'Margot a essayé… Pinky continue à encaisser comme si de rien n’était' },
    },
    back: { es: 'Volver al rescate', fr: 'Retour au sauvetage' },
  },
  facu: {
    name: 'Facu',
    poses: { idle: 'idle', hurt: 'hurt', ko: 'ko', mareado: 'love', aturdido: 'idle', intento: 'idle' },
    card: {
      kicker: { es: 'Mientras tanto…', fr: 'Pendant ce temps…' },
      line: { es: '¡Shhh, Margot! Si te dormís un rato termino de colgar los cuadros en HENRIS.', fr: 'Chut, Margot ! Si tu dors un peu, je finis d’accrocher mes tableaux chez HENRIS.' },
      go: { es: '¡A dormirla!', fr: 'Chut !' },
      skip: { es: 'Saltar', fr: 'Passer' },
    },
    results: {
      ko: { es: '¡Facu quedó KO susurrando de puntitas! −20 % de vida', fr: 'Facu est K.O. à force de chuchoter sur la pointe des pieds ! −20 % de vie' },
      mareado: { es: '¡Lo dejó mareado haciendo shhh! −13 % de vida', fr: 'Il en a la tête qui tourne à force de faire chut ! −13 % de vie' },
      aturdido: { es: 'Facu quedó medio aturdido. −7 % de vida', fr: 'Facu est un peu sonné. −7 % de vie' },
      intento: { es: 'Margot lo intentó… Facu sigue despierto como un búho', fr: 'Margot a essayé… Facu est toujours réveillé comme un hibou' },
    },
    back: { es: 'Volver al rescate', fr: 'Retour au sauvetage' },
  },
};
