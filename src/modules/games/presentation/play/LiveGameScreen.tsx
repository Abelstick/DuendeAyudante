import { useEffect, useState } from 'react';
import { Flag, Minus, Play, Plus } from 'lucide-react';
import { playSound } from '@/shared/lib/sound';
import { Button } from '@/shared/ui/Button';
import { Card, Notice } from '@/shared/ui/Card';
import { ConfettiBurst } from '@/shared/ui/Confetti';
import { bestOf, LIVE_WIN_POINTS, type LiveGame, MATERIALS } from '../../domain/liveGames';
import { DemoPlayer } from '../demo/DemoPlayer';
import { Scoreboard } from '../Scoreboard';
import type { Party } from '../useParty';
import { CarolTool, DrawingTool, MusicTool, NoseTool, OrdersTool } from './liveTools';
import { BigText, Choices } from './parts';
import { useCountdown } from './useCountdown';

export interface Side {
  id: string;
  name: string;
  emoji: string;
}

/** Sin equipos armados igual se puede jugar: dos lados, sin guardar puntos. */
const LOOSE_SIDES: Side[] = [
  { id: 'rojo', name: 'Lado rojo', emoji: '🔴' },
  { id: 'verde', name: 'Lado verde', emoji: '🟢' },
];

const seconds = (n: number) => `${n.toFixed(1)} s`;

/** Árbitro de un juego en vivo: reglas y materiales, la herramienta del juego y el ganador. */
export function LiveGameScreen({ game, party }: { game: LiveGame; party: Party }) {
  const hasTeams = party.teams.length > 0;
  const sides: Side[] = hasTeams ? party.teams : LOOSE_SIDES;
  /** Cada ronda empieza limpia: reloj, resultados y herramienta. */
  const [round, setRound] = useState(0);
  const award = (id: string, points: number) => hasTeams && party.addPoints(id, points);
  const next = () => setRound((r) => r + 1);

  return (
    <>
      {hasTeams && <Scoreboard teams={party.teams} />}
      <Rules game={game} open={round === 0} />
      {!hasTeams && <p className="text-center text-base text-white/90">Para guardar puntos, armen equipos en Juegos → Equipos.</p>}
      <div key={round} className="space-y-4">
        {game.tool === 'orders' && <OrdersTool />}
        {game.tool === 'music' && <MusicTool />}
        {game.tool === 'nose' && <NoseTool players={party.players} />}
        {game.tool === 'drawing' && <DrawingTool />}
        {game.tool === 'carols' ? (
          <CarolTool sides={sides} onPoint={(id) => award(id, 1)} />
        ) : game.scoring.mode === 'race' ? (
          <Race sides={sides} hasTeams={hasTeams} onAward={award} onNext={next} />
        ) : game.scoring.mode === 'count' ? (
          <Count seconds={game.scoring.seconds} unit={game.scoring.unit} sides={sides} hasTeams={hasTeams} onAward={award} onNext={next} />
        ) : (
          hasTeams && <Winner sides={sides} suggested={[]} hasTeams onAward={award} onNext={next} />
        )}
      </div>
    </>
  );
}

/** Abiertas al llegar; desde la segunda ronda se pliegan para dejar el juego a la vista. */
function Rules({ game, open }: { game: LiveGame; open: boolean }) {
  return (
    <Card>
      <details open={open}>
        <summary className="min-h-12 content-center text-xl font-extrabold text-heading">Cómo se juega</summary>
        <div className="space-y-4 pt-2 text-lg">
          <DemoPlayer id={game.id} />
          {game.materials.length > 0 && (
            <div className="rounded-xl bg-mist-100 p-3">
              <h2 className="text-base font-extrabold text-heading">🧺 Para dos equipos</h2>
              <ul className="list-disc pl-6 text-base">
                {game.materials.map(([id, quantity]) => (
                  <li key={id}>
                    {quantity} {MATERIALS[id].label}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ol className="list-decimal space-y-2 pl-6">
            {game.how.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="font-bold text-heading">🏆 {game.win}</p>
          {game.care && <Notice tone="warning">⚠️ {game.care}</Notice>}
        </div>
      </details>
    </Card>
  );
}

interface RefereeProps {
  sides: Side[];
  hasTeams: boolean;
  onAward: (id: string, points: number) => void;
  onNext: () => void;
}

/** Propone al ganador, pero la última palabra la tiene la familia. */
function Winner({ sides, suggested, hasTeams, onAward, onNext }: RefereeProps & { suggested: string[] }) {
  const [given, setGiven] = useState<Side | null>(null);
  const names = sides.filter((s) => suggested.includes(s.id));

  if (given) {
    return (
      <Card className="space-y-4">
        <ConfettiBurst />
        <BigText eyebrow={`+${LIVE_WIN_POINTS} puntos para`}>
          {given.emoji} {given.name}
        </BigText>
        <Button variant="gold" size="lg" onClick={onNext}>
          Jugar otra ronda
        </Button>
      </Card>
    );
  }
  return (
    <Card className="space-y-4">
      {names.length > 0 && <BigText eyebrow={names.length > 1 ? '¡Empate!' : '¡Ganó!'}>{names.map((s) => `${s.emoji} ${s.name}`).join(' y ')}</BigText>}
      {hasTeams && (
        <>
          <p className="text-center text-lg font-bold">¿Quién se lleva los {LIVE_WIN_POINTS} puntos?</p>
          <div className="grid gap-3">
            {sides.map((s) => (
              <Button
                key={s.id}
                size="lg"
                variant={suggested.includes(s.id) ? 'gold' : 'secondary'}
                onClick={() => {
                  onAward(s.id, LIVE_WIN_POINTS);
                  setGiven(s);
                  playSound('celebrate');
                }}
              >
                {s.emoji} {s.name}
              </Button>
            ))}
          </div>
        </>
      )}
      <Button variant={hasTeams ? 'ghost' : 'gold'} className="w-full" onClick={onNext}>
        {hasTeams ? 'Repetir sin dar puntos' : 'Jugar otra ronda'}
      </Button>
    </Card>
  );
}

/** Cronómetro: todos a la vez (se marca quién llega) o un equipo por turno. */
function Race({ sides, hasTeams, onAward, onNext }: RefereeProps) {
  const [together, setTogether] = useState(true);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [times, setTimes] = useState<Record<string, number>>({});
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (startedAt === null) return;
    const id = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(id);
  }, [startedAt]);

  const pending = sides.filter((s) => times[s.id] === undefined);
  const running = startedAt !== null;
  const done = !running && (closed || pending.length === 0);

  const start = () => {
    setStartedAt(performance.now());
    setNow(performance.now());
    playSound('success');
  };
  const arrive = (id: string) => {
    if (startedAt === null) return;
    setTimes({ ...times, [id]: Math.round((performance.now() - startedAt) / 100) / 10 });
    playSound('reveal');
    if (!together || pending.length === 1) setStartedAt(null);
  };

  return (
    <>
      <Card className="space-y-4">
        {!running && Object.keys(times).length === 0 && !closed && (
          <Choices
            label="¿Cómo juegan?"
            options={[
              { value: 'together', label: 'Todos a la vez' },
              { value: 'turns', label: 'Por turnos' },
            ]}
            isOn={(v) => (v === 'together') === together}
            onPick={(v) => setTogether(v === 'together')}
          />
        )}
        {running && (
          <p role="timer" className="font-display text-center text-7xl font-extrabold tabular-nums text-heading">
            {seconds(Math.max(0, now - startedAt) / 1000)}
          </p>
        )}
        {running &&
          (together ? pending : pending.slice(0, 1)).map((s) => (
            <Button key={s.id} variant="gold" size="lg" className="min-h-20!" onClick={() => arrive(s.id)} icon={<Flag className="size-6" aria-hidden />}>
              ¡Terminó {s.emoji} {s.name}!
            </Button>
          ))}
        {!running && !done && (
          <Button variant="gold" size="lg" className="min-h-20!" onClick={start} icon={<Play className="size-6 fill-current" aria-hidden />}>
            {together ? '¡Empezar!' : `Empieza ${pending[0]?.emoji} ${pending[0]?.name}`}
          </Button>
        )}
        {Object.keys(times).length > 0 && (
          <ol className="space-y-2">
            {sides
              .filter((s) => times[s.id] !== undefined)
              .sort((a, b) => times[a.id]! - times[b.id]!)
              .map((s) => (
                <li key={s.id} className="flex justify-between gap-3 rounded-xl bg-mist-100 px-4 py-3 text-lg font-bold">
                  <span>
                    {s.emoji} {s.name}
                  </span>
                  <span className="tabular-nums">{seconds(times[s.id]!)}</span>
                </li>
              ))}
          </ol>
        )}
        {(running || (Object.keys(times).length > 0 && !done)) && (
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => {
              setStartedAt(null);
              setClosed(true);
            }}
          >
            Terminar aquí
          </Button>
        )}
      </Card>
      {done && <Winner sides={sides} suggested={bestOf(times, 'lowest')} hasTeams={hasTeams} onAward={onAward} onNext={onNext} />}
    </>
  );
}

/** Cuenta regresiva y, al final, cuánto logró cada equipo. */
function Count({ seconds: total, unit, sides, hasTeams, onAward, onNext }: RefereeProps & { seconds: number; unit: string }) {
  const [phase, setPhase] = useState<'ready' | 'running' | 'counting' | 'done'>('ready');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const bump = (id: string, delta: number) => setCounts({ ...counts, [id]: Math.max(0, (counts[id] ?? 0) + delta) });
  const timer = useCountdown(() => {
    setPhase('counting');
    playSound('error');
  });
  const start = () => {
    setPhase('running');
    timer.start(total);
    playSound('success');
  };

  if (phase === 'done') return <Winner sides={sides} suggested={bestOf(counts, 'highest')} hasTeams={hasTeams} onAward={onAward} onNext={onNext} />;
  if (phase === 'ready') {
    return (
      <Button variant="gold" size="lg" className="min-h-20!" onClick={start} icon={<Play className="size-6 fill-current" aria-hidden />}>
        ¡Empezar! ({total} segundos)
      </Button>
    );
  }
  return (
    <Card className="space-y-4">
      {phase === 'running' ? (
        <p role="timer" aria-label={`Quedan ${timer.left} segundos`} className="font-display text-center text-8xl font-extrabold tabular-nums text-heading">
          {timer.left}
        </p>
      ) : (
        <BigText eyebrow="¡Tiempo!">Cuenten sus {unit}</BigText>
      )}
      <ul className="space-y-3">
        {sides.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-mist-100 p-3">
            <span className="min-w-0 flex-1 text-lg font-bold">
              {s.emoji} {s.name}
            </span>
            <span className="flex items-center gap-2">
              <button type="button" aria-label={`Uno menos para ${s.name}`} disabled={!counts[s.id]} onClick={() => bump(s.id, -1)} className="btn-3d flex size-12 items-center justify-center rounded-xl border-2 border-line bg-surface disabled:opacity-40">
                <Minus className="size-6" aria-hidden />
              </button>
              <span className="font-display min-w-10 text-center text-3xl font-extrabold tabular-nums" aria-live="polite">
                {counts[s.id] ?? 0}
              </span>
              <button type="button" aria-label={`Uno más para ${s.name}`} onClick={() => bump(s.id, 1)} className="btn-3d flex size-12 items-center justify-center rounded-xl border-2 border-line bg-surface">
                <Plus className="size-6" aria-hidden />
              </button>
            </span>
          </li>
        ))}
      </ul>
      {phase === 'running' ? (
        <Button
          variant="ghost"
          className="w-full"
          onClick={() => {
            timer.stop();
            setPhase('counting');
          }}
        >
          Terminar antes
        </Button>
      ) : (
        <Button size="lg" onClick={() => setPhase('done')}>
          Ver ganador
        </Button>
      )}
    </Card>
  );
}
