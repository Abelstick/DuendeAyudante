import { audio, isSoundEnabled } from '@/shared/lib/sound';
import { speak, stopSpeaking } from '@/shared/lib/speak';

/**
 * Narración grabada de las animaciones: `voice/<juego>-<escena>.mp3`, con la escena desde 1.
 * Si un audio no carga (sin internet la primera vez), lee el texto la voz del teléfono.
 * `voice/lines.json` guarda qué dice cada audio: al cambiar un texto hay que volver a grabarlo.
 */
const CLIPS = import.meta.glob<string>('./voice/*.mp3', { eager: true, query: '?url', import: 'default' });

const loaded = new Map<string, Promise<AudioBuffer>>();

function load(ac: AudioContext, key: string): Promise<AudioBuffer> {
  let clip = loaded.get(key);
  if (!clip) {
    const url = CLIPS[`./voice/${key}.mp3`];
    clip = url
      ? fetch(url).then(async (res) => {
          if (!res.ok) throw new Error(`Audio ${key}: ${res.status}`);
          return ac.decodeAudioData(await res.arrayBuffer());
        })
      : Promise.reject(new Error(`Sin audio: ${key}`));
    loaded.set(key, clip);
    clip.catch(() => loaded.delete(key));
  }
  return clip;
}

const keyOf = (id: string, scene: number) => `${id}-${scene + 1}`;

/** Deja listo un audio para que la escena siguiente no espere. */
export function preloadNarration(id: string, scene: number) {
  const ac = audio();
  if (ac) load(ac, keyOf(id, scene)).catch(() => undefined);
}

export interface Narration {
  /** Todavía está cargando o hablando. */
  busy: () => boolean;
  stop: () => void;
}

/** Narra una escena desde el segundo `from` (para retomar después de una pausa). */
export function narrate(id: string, scene: number, text: string, from = 0): Narration {
  if (!isSoundEnabled()) return { busy: () => false, stop: () => undefined };
  let state: 'recorded' | 'device' | 'done' = 'recorded';
  let source: AudioBufferSourceNode | undefined;

  const useDevice = () => {
    if (state === 'done') return;
    state = 'device';
    speak(text);
  };
  const ac = audio();
  if (!ac) useDevice();
  else {
    load(ac, keyOf(id, scene)).then((buffer) => {
      if (state === 'done') return;
      source = ac.createBufferSource();
      source.buffer = buffer;
      source.connect(ac.destination);
      source.onended = () => {
        state = 'done';
      };
      source.start(0, Math.min(from, buffer.duration));
    }, useDevice);
  }

  return {
    busy: () => state === 'recorded' || (state === 'device' && Boolean(window.speechSynthesis?.speaking)),
    stop: () => {
      if (state === 'device') stopSpeaking();
      state = 'done';
      source?.stop();
    },
  };
}

/** Suelta los audios en memoria al cerrar (quedan en la caché del navegador). */
export const forgetNarration = () => loaded.clear();
