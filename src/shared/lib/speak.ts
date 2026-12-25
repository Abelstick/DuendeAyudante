import { audio, isSoundEnabled } from './sound';

export type VoiceInfo = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>;

const code = (lang: string) => lang.toLowerCase().replace('_', '-');

/**
 * Qué tan natural suena una voz en español (0 = no es español).
 * Los nombres son la única pista que dan los navegadores: las «Natural/Online» de Edge,
 * las de Google y las mejoradas o Siri de Apple son neuronales; las demás suelen sonar a robot.
 */
export function voiceScore({ name, lang, localService }: VoiceInfo): number {
  const l = code(lang);
  if (l !== 'es' && !l.startsWith('es-')) return 0;
  let score = 10;
  if (/natural|neural|premium|siri/i.test(name)) score += 50;
  else if (/enhanced|mejorad|google|wavenet/i.test(name)) score += 40;
  else if (!localService) score += 30;
  // Voces de broma o muy antiguas de iPhone y Linux
  if (/espeak|eloquence|eddy|flo\b|grandma|grandpa|abuel|reed|rocko|sandy|shelley/i.test(name)) score -= 9;
  // A igual calidad, el acento más cercano
  if (l === 'es-pe') score += 5;
  else if (/^es-(mx|us|419|co|ec|bo|cl)$/.test(l)) score += 4;
  else if (l !== 'es-es') score += 2;
  return score;
}

/** La mejor voz en español disponible; `offline` deja fuera las que necesitan internet. */
export function pickVoice<V extends VoiceInfo>(voices: readonly V[], offline = false): V | undefined {
  return voices
    .filter((v) => voiceScore(v) > 0 && (!offline || v.localService))
    .reduce<V | undefined>((best, v) => (!best || voiceScore(v) > voiceScore(best) ? v : best), undefined);
}

// Pedir la lista desde el inicio: el navegador la carga por detrás y la primera vez llega vacía
if (typeof window !== 'undefined') window.speechSynthesis?.getVoices();

let turn = 0;

/** Lee un texto en voz alta si el teléfono puede y los sonidos están prendidos. Siempre debe verse también escrito. */
export function speak(text: string, rate = 1) {
  if (!isSoundEnabled() || !('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  const mine = ++turn;
  synth.cancel();
  const say = (offline: boolean) => {
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(synth.getVoices(), offline);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? 'es-PE';
    utterance.rate = rate;
    // Las voces más naturales suelen venir de internet: si falla, repite con una del teléfono
    utterance.onerror = (e) => {
      if (!offline && mine === turn && voice && !voice.localService && /network|synthesis|voice-unavailable/.test(e.error)) say(true);
    };
    synth.speak(utterance);
  };
  say(!navigator.onLine);
}

/**
 * Llamar dentro del toque que abre algo narrado: el iPhone solo deja sonar y hablar
 * si la primera vez fue respuesta directa a un toque.
 */
export function unlockSpeech() {
  if (!isSoundEnabled()) return;
  audio();
  if (!('speechSynthesis' in window)) return;
  const silent = new SpeechSynthesisUtterance(' ');
  silent.volume = 0;
  window.speechSynthesis.speak(silent);
}

export function stopSpeaking() {
  turn++;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
