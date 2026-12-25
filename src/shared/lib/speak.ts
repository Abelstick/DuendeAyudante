import { isSoundEnabled } from './sound';

/** Lee un texto en voz alta si el teléfono puede y los sonidos están prendidos. Siempre debe verse también escrito. */
export function speak(text: string, rate = 1) {
  if (!isSoundEnabled() || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'es-PE';
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
