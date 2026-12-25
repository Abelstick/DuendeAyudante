import { audio, bell } from './sound';

/** Nota MIDI (60 = do central) y cuántos tiempos dura. */
export type Note = [midi: number, beats: number];

const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export const melodySeconds = (notes: Note[], bpm: number) => (notes.reduce((sum, [, beats]) => sum + beats, 0) * 60) / bpm;

/**
 * Toca una melodía con campanitas, entera o solo los primeros `limit` segundos.
 * Devuelve cómo callarla al instante. Quien llama decide si los sonidos están prendidos.
 */
export function playMelody(notes: Note[], bpm: number, limit = Infinity): () => void {
  const ac = audio();
  if (!ac) return () => undefined;
  const out = ac.createGain();
  out.connect(ac.destination);
  const start = ac.currentTime + 0.05;
  let at = 0;
  for (const [midi, beats] of notes) {
    if (at >= limit) break;
    const length = (beats * 60) / bpm;
    bell(ac, frequency(midi), start + at, Math.max(0.5, length * 1.3), 0.22, out);
    at += length;
  }
  if (Number.isFinite(limit)) {
    out.gain.setValueAtTime(1, start + limit);
    out.gain.linearRampToValueAtTime(0, start + limit + 0.08);
  }
  return () => out.disconnect();
}
