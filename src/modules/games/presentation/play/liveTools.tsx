import { Eye, EyeOff, Megaphone, Music, Play, Square } from 'lucide-react';
import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { type Note, melodySeconds, playMelody } from '@/shared/lib/melody';
import { playSound } from '@/shared/lib/sound';
import { speak, stopSpeaking } from '@/shared/lib/speak';
import { Button } from '@/shared/ui/Button';
import { Card, Notice } from '@/shared/ui/Card';
import { useSoundEnabled } from '@/shared/ui/SoundToggle';
import { CAROLS, HUM_TITLES } from '../../domain/carols';
import { shuffle } from '../../domain/Game';
import { DRAWINGS, makeOrders } from '../../domain/liveGames';
import type { Player } from '../../domain/Party';
import { NOSE, Reindeer } from '../demo/Reindeer';
import { secureRandom } from '../random';
import type { Side } from './LiveGameScreen';
import { BigText, Choices } from './parts';

/** Temporizadores que se cancelan solos al salir de la pantalla. */
function useTimers() {
  const ids = useRef<number[]>([]);
  const clear = () => {
    ids.current.forEach((id) => clearTimeout(id));
    ids.current = [];
  };
  useEffect(() => clear, []);
  return { after: (ms: number, run: () => void) => ids.current.push(window.setTimeout(run, ms)), clear };
}

/** Una sola melodía a la vez; se calla al salir. */
function useMelody() {
  const stop = useRef<() => void>(() => undefined);
  useEffect(() => () => stop.current(), []);
  return {
    play: (notes: Note[], bpm: number, limit?: number) => {
      stop.current();
      stop.current = playMelody(notes, bpm, limit);
    },
    stop: () => stop.current(),
  };
}

function SoundOffNotice() {
  const [enabled, set] = useSoundEnabled();
  if (enabled) return null;
  return (
    <Notice tone="warning">
      Este juego necesita sonido.{' '}
      <button type="button" onClick={() => set(true)} className="min-h-10 font-extrabold underline underline-offset-4">
        Prender el sonido
      </button>
    </Notice>
  );
}

// ---------------------------------------------------------------- Adivina el villancico

export function CarolTool({ sides, onPoint }: { sides: Side[]; onPoint: (id: string) => void }) {
  const [mode, setMode] = useState<'listen' | 'hum'>('listen');
  const [deck, setDeck] = useState(() => shuffle(CAROLS, secureRandom));
  const [titles, setTitles] = useState(() => shuffle(HUM_TITLES, secureRandom));
  const [index, setIndex] = useState(0);
  const [heard, setHeard] = useState(false);
  const [open, setOpen] = useState(false);
  const [enabled] = useSoundEnabled();
  const melody = useMelody();

  const carol = deck[index % deck.length]!;
  const title = mode === 'listen' ? carol.title : titles[index % titles.length]!;
  const listen = (limit?: number) => {
    melody.play(carol.notes, carol.bpm, limit);
    setHeard(true);
  };
  const next = () => {
    melody.stop();
    // Al terminar la vuelta se vuelve a barajar
    if ((index + 1) % deck.length === 0) setDeck(shuffle(CAROLS, secureRandom));
    if ((index + 1) % titles.length === 0) setTitles(shuffle(HUM_TITLES, secureRandom));
    setIndex(index + 1);
    setHeard(false);
    setOpen(false);
  };
  const point = (id: string) => {
    onPoint(id);
    next();
    playSound('success');
  };

  return (
    <Card className="space-y-4">
      <Choices
        label="¿Cómo juegan?"
        options={[
          { value: 'listen', label: '🔔 Suena en la app' },
          { value: 'hum', label: '🎤 Tararear' },
        ]}
        isOn={(m) => m === mode}
        onPick={(m) => {
          if (m === mode) return;
          next();
          setMode(m as 'listen' | 'hum');
        }}
      />
      <p className="eyebrow text-center text-ink-500">Villancico {index + 1}</p>
      {mode === 'listen' ? (
        <>
          <SoundOffNotice />
          <Button variant="gold" size="lg" className="min-h-20!" disabled={!enabled} onClick={() => listen(3)} icon={<Music className="size-7" aria-hidden />}>
            {heard ? 'Repetir 3 segundos' : 'Escuchar 3 segundos'}
          </Button>
          {heard && (
            <Button variant="secondary" size="lg" disabled={!enabled} onClick={() => listen(6)}>
              Un poco más (6 segundos)
            </Button>
          )}
        </>
      ) : (
        <p className="text-center text-lg text-ink-700">Una persona mira el título en secreto y lo tararea. ¡Sin letra!</p>
      )}
      {open ? (
        <BigText eyebrow="Es">{title}</BigText>
      ) : (
        (heard || mode === 'hum') && (
          <Button
            size="lg"
            onClick={() => {
              setOpen(true);
              setHeard(true);
              if (mode === 'listen' && enabled) listen();
            }}
            icon={<Eye className="size-6" aria-hidden />}
          >
            {mode === 'listen' ? 'Ver la respuesta' : 'Ver el título en secreto'}
          </Button>
        )
      )}
      {open && mode === 'hum' && (
        <Button variant="secondary" size="lg" onClick={() => setOpen(false)} icon={<EyeOff className="size-6" aria-hidden />}>
          Ocultar el título
        </Button>
      )}
      {(mode === 'hum' ? heard : open) && (
        <>
          <p className="text-center text-lg font-bold">¿Quién adivinó?</p>
          <div className="grid gap-3">
            {sides.map((s) => (
              <Button key={s.id} variant="gold" size="lg" onClick={() => point(s.id)}>
                {s.emoji} {s.name}
              </Button>
            ))}
            <Button variant="ghost" onClick={next}>
              Nadie, siguiente
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------- El duelo del vaso

const OBJECTS = ['Vaso', 'Gorro', 'Regalo'];

export function OrdersTool() {
  const [object, setObject] = useState('Vaso');
  const [pace, setPace] = useState(1600);
  const [current, setCurrent] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const timers = useTimers();
  useEffect(() => stopSpeaking, []);

  const start = () => {
    timers.clear();
    setRunning(true);
    setCurrent('¿Listos?');
    speak('¿Listos?');
    const orders = makeOrders(secureRandom);
    orders.forEach((order, i) =>
      timers.after(1800 + i * pace, () => {
        setCurrent(order);
        playSound('tick');
        speak(order, 1.2);
      }),
    );
    timers.after(1800 + orders.length * pace, () => {
      setCurrent(`¡${object.toUpperCase()}!`);
      setRunning(false);
      playSound('reveal');
      speak(`¡${object}!`, 1.3);
      navigator.vibrate?.(400);
    });
  };
  const stop = () => {
    timers.clear();
    stopSpeaking();
    setRunning(false);
    setCurrent(null);
  };
  const grabbed = current !== null && !running;

  return (
    <Card className={`space-y-4 ${grabbed ? 'bg-gold-300!' : ''}`}>
      {current ? (
        <div className={`flex min-h-52 items-center justify-center text-center ${grabbed ? 'text-night-900' : 'text-heading'}`} aria-live="assertive">
          <p key={current} className="font-display animate-pop-in text-6xl font-extrabold">
            {current}
          </p>
        </div>
      ) : (
        <>
          <Choices label="¿Qué hay en el centro?" options={OBJECTS.map((o) => ({ value: o, label: o }))} isOn={(o) => o === object} onPick={setObject} />
          <Choices
            label="Velocidad"
            options={[
              { value: 2200, label: 'Tranquila' },
              { value: 1600, label: 'Normal' },
              { value: 1000, label: 'Rápida' },
            ]}
            isOn={(p) => p === pace}
            onPick={setPace}
          />
          <p className="text-base text-ink-700">Si no se escucha la voz, alguien puede leer las órdenes de la pantalla.</p>
        </>
      )}
      {running ? (
        <Button variant="secondary" size="lg" onClick={stop} icon={<Square className="size-5 fill-current" aria-hidden />}>
          Parar
        </Button>
      ) : (
        <Button variant={grabbed ? 'primary' : 'gold'} size="lg" className="min-h-20!" onClick={start} icon={<Megaphone className="size-7" aria-hidden />}>
          {grabbed ? 'Siguiente duelo' : 'Empezar las órdenes'}
        </Button>
      )}
      {grabbed && (
        <Button variant="secondary" size="lg" onClick={stop}>
          Cambiar objeto o velocidad
        </Button>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------- Música que se corta sola

export function MusicTool() {
  const [state, setState] = useState<'idle' | 'playing' | 'stopped'>('idle');
  const [enabled] = useSoundEnabled();
  const timers = useTimers();
  const melody = useMelody();

  const start = () => {
    setState('playing');
    // Entre 8 y 25 segundos: nadie sabe cuándo se corta
    const total = 8 + secureRandom() * 17;
    let at = 0;
    for (const carol of [...shuffle(CAROLS, secureRandom), ...shuffle(CAROLS, secureRandom)]) {
      if (at >= total) break;
      timers.after(at * 1000, () => melody.play(carol.notes, carol.bpm));
      at += melodySeconds(carol.notes, carol.bpm) + 0.2;
    }
    timers.after(total * 1000, () => {
      timers.clear();
      melody.stop();
      setState('stopped');
      navigator.vibrate?.(400);
    });
  };

  return (
    <Card className="space-y-4">
      <SoundOffNotice />
      {state !== 'idle' && <BigText>{state === 'playing' ? '🎶 ¡Pásalo, pásalo!' : '✋ ¡ALTO!'}</BigText>}
      <Button variant="gold" size="lg" className="min-h-20!" disabled={!enabled || state === 'playing'} onClick={start} icon={<Play className="size-6 fill-current" aria-hidden />}>
        {state === 'playing' ? 'Sonando…' : state === 'stopped' ? 'Otra vez' : 'Empezar la música'}
      </Button>
      <p className="text-center text-base text-ink-700">La música se corta sola, en cualquier momento.</p>
    </Card>
  );
}

// ---------------------------------------------------------------- Teléfono malogrado dibujado

export function DrawingTool() {
  const [drawing] = useState(() => shuffle(DRAWINGS, secureRandom)[0]!);
  const [showing, setShowing] = useState(false);
  return (
    <Card className="space-y-4">
      <p className="text-center text-lg font-bold">Solo la última persona de cada fila mira la figura.</p>
      {showing && (
        <div className="text-center">
          <span className="text-[9rem] leading-none" aria-hidden>
            {drawing.emoji}
          </span>
          <p className="font-display text-3xl font-extrabold text-heading">{drawing.name}</p>
        </div>
      )}
      <Button variant={showing ? 'primary' : 'gold'} size="lg" onClick={() => setShowing(!showing)} icon={showing ? <EyeOff className="size-6" aria-hidden /> : <Eye className="size-6" aria-hidden />}>
        {showing ? 'Ocultar la figura' : 'Ver la figura secreta'}
      </Button>
    </Card>
  );
}

// ---------------------------------------------------------------- Ponle la nariz al reno

const LOOK_MS = 3000;
const SPIN_MS = 4000;

type NosePhase = 'ready' | 'look' | 'spin' | 'tap' | 'result';

export function NoseTool({ players }: { players: Player[] }) {
  const [order] = useState(() => shuffle(players, secureRandom));
  const [turn, setTurn] = useState(0);
  const [phase, setPhase] = useState<NosePhase>('ready');
  /** El reno cambia de lugar en cada turno, para que no sirva memorizar la pantalla. */
  const [place, setPlace] = useState({ x: 50, y: 40 });
  const [mark, setMark] = useState<{ x: number; y: number } | null>(null);
  const [scores, setScores] = useState<{ name: string; distance: number }[]>([]);
  const timers = useTimers();

  const name = order.length > 0 ? order[turn % order.length]!.name : `Jugador ${turn + 1}`;
  const start = () => {
    setPlace({ x: secureRandom() * 100, y: secureRandom() * 80 });
    setMark(null);
    setPhase('look');
    timers.after(LOOK_MS, () => setPhase('spin'));
    timers.after(LOOK_MS + SPIN_MS, () => {
      setPhase('tap');
      playSound('success');
    });
  };
  const tap = (e: MouseEvent<HTMLButtonElement>) => {
    if (phase !== 'tap') return;
    const box = e.currentTarget.getBoundingClientRect();
    const point = { x: ((e.clientX - box.left) / box.width) * 300, y: ((e.clientY - box.top) / box.height) * 270 };
    const distance = Math.round(Math.hypot(point.x - place.x - NOSE.x, point.y - place.y - NOSE.y));
    setMark(point);
    setScores((prev) => [...prev, { name, distance }].sort((a, b) => a.distance - b.distance));
    setPhase('result');
    playSound('reveal');
  };
  const next = () => {
    setTurn(turn + 1);
    setPhase('ready');
  };
  const dark = phase === 'spin' || phase === 'tap';

  return (
    <Card className="space-y-4">
      <BigText eyebrow="Le toca a">{name}</BigText>
      <button
        type="button"
        onClick={tap}
        aria-label={phase === 'tap' ? 'Toca donde va la nariz' : 'Dibujo del reno'}
        className={`relative block w-full touch-none overflow-hidden rounded-2xl border-2 border-line ${dark ? 'bg-night-900' : 'bg-sky-100'}`}
      >
        <svg viewBox="0 0 300 270" className="block w-full" aria-hidden>
          {!dark && (
            <g transform={`translate(${place.x} ${place.y})`}>
              <Reindeer nose={phase === 'look' || phase === 'ready'} />
              {phase === 'result' && <circle cx={NOSE.x} cy={NOSE.y} r="11" fill="none" stroke="#0f1e38" strokeWidth="2" strokeDasharray="4 3" />}
            </g>
          )}
          {mark && phase === 'result' && <circle cx={mark.x} cy={mark.y} r="10" fill="#de4343" stroke="#fff" strokeWidth="2" />}
        </svg>
        {dark && (
          <span className="font-display absolute inset-0 flex items-center justify-center px-4 text-center text-2xl font-extrabold text-white">
            {phase === 'spin' ? '🌀 Cierra los ojos y da una vuelta' : '👆 ¡Toca donde va la nariz!'}
          </span>
        )}
      </button>
      {phase === 'look' && <p className="text-center text-lg font-bold">👀 ¡Mira bien dónde está!</p>}
      {phase === 'ready' && (
        <div className="grid gap-3">
          <Button variant="gold" size="lg" onClick={start} icon={<Play className="size-6 fill-current" aria-hidden />}>
            Empezar
          </Button>
          {order.length > 1 && (
            <Button variant="ghost" onClick={next}>
              Saltar a otra persona
            </Button>
          )}
        </div>
      )}
      {phase === 'result' && (
        <Button size="lg" onClick={next}>
          Siguiente persona
        </Button>
      )}
      {scores.length > 0 && (
        <div>
          <h2 className="text-lg font-extrabold text-heading">Más cerca de la nariz</h2>
          <ol className="mt-2 space-y-1.5">
            {scores.slice(0, 8).map((s, i) => (
              <li key={`${s.name}-${s.distance}-${i}`} className="flex justify-between gap-3 rounded-lg bg-mist-100 px-3 py-2 text-base font-bold">
                <span>
                  {['🥇', '🥈', '🥉'][i] ?? `${i + 1}.`} {s.name}
                </span>
                <span>{s.distance <= 8 ? '¡Perfecto!' : `a ${s.distance} pasitos`}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Card>
  );
}
