import data from '../../../3d/assets/manifest.json';

type Entry = { file: string; w: number; h: number; frames?: number; cols?: number; rows?: number };

export function sprite(name: string) {
  const e = (data as unknown as Record<string, Entry>)[name];
  if (!e) throw new Error('No está en manifest.json: ' + name);
  const cols = e.cols ?? 1, rows = e.rows ?? 1;
  return { file: e.file, w: e.w, h: e.h, cols, rows, frames: e.frames ?? 1, cellW: e.w / cols, cellH: e.h / rows };
}
