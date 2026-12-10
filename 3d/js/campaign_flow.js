// Orden de la campaña con videos. Tabla pura: sin DOM ni dependencias.
const step = (kind, name) => ({ id: kind + ':' + name, kind, [kind]: name });

export const STEPS = [
  step('video', 'intro'), step('boss', 'chaky'),
  step('video', 'post_chaky'), step('interlude', 'cepi'), step('boss', 'cepi'),
  step('video', 'post_cepi'), step('interlude', 'lale'), step('boss', 'lale'),
  step('video', 'post_lale'), step('interlude', 'pinky'), step('boss', 'pinky'),
  step('video', 'post_pinky'), step('interlude', 'facu'), step('boss', 'facu'),
  step('video', 'final')
];

// Incluye los checkpoints viejos ya guardados en el teléfono.
const CHECKPOINTS = {
  chaky: 'chaky', boss: 'chaky', calle: 'chaky',
  cepi: 'cepi', acto2: 'cepi', byd: 'cepi',
  lale: 'lale', acto3: 'lale', francia: 'lale',
  pinky: 'pinky', acto4: 'pinky',
  facu: 'facu'
};

export function nextStep(id) {
  const i = STEPS.findIndex(s => s.id === id);
  return i < 0 || !STEPS[i + 1] ? null : STEPS[i + 1].id;
}

export function checkpointStep(cpId) {
  return CHECKPOINTS[cpId] ? 'boss:' + CHECKPOINTS[cpId] : 'video:intro';
}

export function videoFile(video, heroId) {
  return video === 'final' ? 'cine/final_' + heroId + '.mp4' : 'cine/' + video + '.mp4';
}
