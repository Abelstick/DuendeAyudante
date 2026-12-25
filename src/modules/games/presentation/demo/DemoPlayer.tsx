import { Pause, Play, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { isSoundEnabled, setSoundEnabled } from '@/shared/lib/sound';
import { type DemoId, DEMOS, sceneMs } from './demos';
import { forgetNarration, narrate, type Narration, preloadNarration } from './narration';
import { Room } from './stage';

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
/** Momento representativo de una escena, para mostrarla quieta. */
const STILL = 0.6;
/** Lo máximo que una escena espera a que termine la voz (hay teléfonos que narran lento). */
const VOICE_WAIT_MS = 6000;

/**
 * «Videíto» que explica un juego: escenas animadas con su texto y, si se pide, narración.
 * `narrated` empieza con la voz prendida (salvo que la persona haya apagado los sonidos): usarlo solo
 * cuando se abrió con un toque para ver la explicación.
 * Con «reducir movimiento» activado empieza en pausa y se pasa escena por escena.
 */
export function DemoPlayer({ id, narrated = false }: { id: DemoId; narrated?: boolean }) {
  const scenes = DEMOS[id]!;
  const [still] = useState(reducedMotion);
  const [scene, setScene] = useState(0);
  const [t, setT] = useState(still ? STILL : 0);
  const [playing, setPlaying] = useState(!still);
  const [voice, setVoice] = useState(() => narrated && isSoundEnabled());
  const narration = useRef<Narration>(null);

  const current = scenes[scene]!;
  const ended = !playing && !still && scene === scenes.length - 1 && t >= 1;

  useEffect(() => {
    if (!playing) return;
    const duration = sceneMs(current);
    let frame = 0;
    let last = performance.now();
    let progress = t;
    let waited = 0;
    const tick = (now: number) => {
      // Si la pestaña estuvo dormida, no salta de golpe
      progress = Math.min(1, progress + Math.min(100, now - last) / duration);
      const step = now - last;
      last = now;
      setT(progress);
      const narrating = progress >= 1 && narration.current?.busy() && waited < VOICE_WAIT_MS;
      if (narrating) waited += step;
      if (progress < 1 || narrating) frame = requestAnimationFrame(tick);
      else if (scene < scenes.length - 1) {
        setScene(scene + 1);
        setT(0);
      } else setPlaying(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // `t` solo marca desde dónde retomar: no debe reiniciar el reloj en cada cuadro
  }, [playing, scene, scenes, current]);

  useEffect(() => {
    if (!voice || !playing) return;
    const now = narrate(id, scene, current.text, (t * sceneMs(current)) / 1000);
    narration.current = now;
    if (scene < scenes.length - 1) preloadNarration(id, scene + 1);
    return () => {
      now.stop();
      narration.current = null;
    };
    // Igual que arriba: `t` solo dice desde dónde retomar la voz
  }, [voice, playing, id, scene, scenes, current]);

  useEffect(() => forgetNarration, []);

  const goTo = (n: number) => {
    setScene(Math.max(0, Math.min(scenes.length - 1, n)));
    setT(still && !playing ? STILL : 0);
  };
  const toggle = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (ended) goTo(0);
    else if (still) setT(0);
    setPlaying(true);
  };
  const toggleVoice = () => {
    if (!voice) {
      if (!isSoundEnabled()) setSoundEnabled(true);
      // Para oírla completa, la escena empieza de nuevo
      setT(0);
      if (ended) setScene(0);
      setPlaying(true);
    }
    setVoice(!voice);
  };

  const control = 'flex size-12 items-center justify-center rounded-xl text-white hover:bg-white/15 disabled:opacity-40';
  return (
    <figure className="overflow-hidden rounded-2xl border-2 border-line bg-night-800 text-white">
      <Room>{current.draw(t)}</Room>
      <div className="flex gap-1 px-3 pt-2" aria-hidden>
        {scenes.map((_, i) => (
          <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25">
            <span className="block h-full bg-gold-400" style={{ width: `${i < scene ? 100 : i === scene ? t * 100 : 0}%` }} />
          </span>
        ))}
      </div>
      <figcaption className="flex min-h-20 items-center justify-center px-4 py-2 text-center text-lg font-bold leading-snug" aria-live={playing ? 'off' : 'polite'}>
        {current.text}
      </figcaption>
      <div className="flex flex-wrap items-center justify-center gap-x-2 px-2 pb-2">
        <button type="button" onClick={toggleVoice} aria-pressed={voice} className="mr-auto flex min-h-12 items-center gap-2 rounded-xl px-3 text-base font-bold text-white hover:bg-white/15">
          {voice ? <Volume2 className="size-6" aria-hidden /> : <VolumeX className="size-6" aria-hidden />} Narrar
        </button>
        <div className="flex">
          <button type="button" onClick={() => goTo(scene - 1)} disabled={scene === 0} aria-label="Escena anterior" className={control}>
            <SkipBack className="size-6" aria-hidden />
          </button>
          <button type="button" onClick={toggle} aria-label={playing ? 'Pausar' : ended ? 'Ver otra vez' : 'Reproducir'} className={`${control} bg-gold-400! text-night-900!`}>
            {playing ? <Pause className="size-6 fill-current" aria-hidden /> : ended ? <RotateCcw className="size-6" aria-hidden /> : <Play className="size-6 fill-current" aria-hidden />}
          </button>
          <button type="button" onClick={() => goTo(scene + 1)} disabled={scene === scenes.length - 1} aria-label="Escena siguiente" className={control}>
            <SkipForward className="size-6" aria-hidden />
          </button>
        </div>
      </div>
    </figure>
  );
}
