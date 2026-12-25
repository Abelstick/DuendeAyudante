import { Check, Play, SkipForward } from 'lucide-react';
import { useState } from 'react';
import { playSound } from '@/shared/lib/sound';
import { useSessionState } from '@/shared/lib/useSessionState';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { freshDeck, rememberUsed } from '../../domain/Party';
import { MIME_PACKS } from '../../domain/partyContent';
import { secureRandom } from '../random';
import { Scoreboard } from '../Scoreboard';
import { BigText, Choices } from './parts';
import type { PlayProps } from './PlayGamePage';
import { useCountdown } from './useCountdown';

type Phase = 'ready' | 'playing' | 'summary';

export function MimeGame({ eventId, party }: PlayProps) {
  const [phase, setPhase] = useState<Phase>('ready');
  const [packs, setPacks] = useSessionState<string[]>(`${eventId}:mimica-temas`, MIME_PACKS.map((p) => p.id));
  const [seconds, setSeconds] = useSessionState(`${eventId}:mimica-tiempo`, 60);
  const [used, setUsed] = useSessionState<string[]>(`${eventId}:mimica-usadas`, []);
  const [turn, setTurn] = useSessionState(`${eventId}:mimica-turno`, 0);
  const [deck, setDeck] = useState<string[]>([]);
  const [results, setResults] = useState<{ word: string; ok: boolean }[]>([]);

  const team = party.teams.length > 0 ? party.teams[turn % party.teams.length] : undefined;
  const word = deck[results.length];
  const hits = results.filter((r) => r.ok).length;

  const finish = (seen: string[]) => {
    timer.stop();
    setUsed((u) => rememberUsed(u, seen));
    setPhase('summary');
    playSound('error'); // bocina de fin de tiempo
  };
  const timer = useCountdown(() => finish(deck.slice(0, results.length + 1)));

  const start = () => {
    const words = MIME_PACKS.filter((p) => packs.includes(p.id)).flatMap((p) => p.words);
    setDeck(freshDeck(words, (w) => w, used, secureRandom));
    setResults([]);
    setPhase('playing');
    timer.start(seconds);
    playSound('success');
  };

  const answer = (ok: boolean) => {
    if (!word) return;
    playSound(ok ? 'success' : 'tap');
    setResults([...results, { word, ok }]);
    if (results.length + 1 >= deck.length) finish(deck);
  };

  const next = () => {
    if (team && hits > 0) party.addPoints(team.id, hits);
    setTurn((t) => t + 1);
    setPhase('ready');
  };

  if (phase === 'playing') {
    return (
      <>
        <p className={`font-display text-center text-7xl font-extrabold tabular-nums ${timer.left <= 10 ? 'text-gold-400' : 'text-white'}`} role="timer" aria-label={`Quedan ${timer.left} segundos`}>
          {timer.left}
        </p>
        <Card key={results.length} className="flex min-h-56 flex-1 items-center justify-center">
          <BigText eyebrow="Actúa sin hablar">{word}</BigText>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" size="lg" className="min-h-20!" onClick={() => answer(false)} icon={<SkipForward className="size-6" aria-hidden />}>
            Pasar
          </Button>
          <Button variant="gold" size="lg" className="min-h-20!" onClick={() => answer(true)} icon={<Check className="size-7" aria-hidden />}>
            ¡Adivinaron!
          </Button>
        </div>
        <p className="text-center text-lg font-bold">Aciertos: {hits}</p>
      </>
    );
  }

  if (phase === 'summary') {
    return (
      <Card className="space-y-4">
        <BigText eyebrow="¡Se acabó el tiempo!">
          {hits} {hits === 1 ? 'acierto' : 'aciertos'}
        </BigText>
        {results.length > 0 && (
          <>
            <p className="text-center text-base text-ink-700">¿Hubo un error? Toca una palabra para corregirla.</p>
            <ul className="space-y-2">
              {results.map((r, i) => (
                <li key={r.word}>
                  <button
                    type="button"
                    aria-pressed={r.ok}
                    onClick={() => setResults(results.map((x, k) => (k === i ? { ...x, ok: !x.ok } : x)))}
                    className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border-2 border-line px-4 py-2 text-left text-lg font-bold ${r.ok ? 'bg-pine-100 text-pine-800' : 'bg-mist-100 text-ink-700'}`}
                  >
                    {r.word}
                    <span className="shrink-0 text-base">{r.ok ? '✅ Adivinada' : 'Pasó'}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <Button size="lg" onClick={next}>
          {team ? `Sumar ${hits} a ${team.name} y seguir` : 'Siguiente turno'}
        </Button>
      </Card>
    );
  }

  return (
    <>
      {team && <Scoreboard teams={party.teams} turnId={team.id} />}
      <Card className="space-y-5">
        <BigText eyebrow={team ? 'Le toca a' : 'Nuevo turno'}>{team ? `${team.emoji} ${team.name}` : '¿Quién actúa?'}</BigText>
        <p className="text-center text-lg text-ink-700">Elijan a quien va a actuar y pásenle el teléfono. ¡Que nadie más vea la pantalla!</p>
        <Button variant="gold" size="lg" onClick={start} icon={<Play className="size-6 fill-current" aria-hidden />}>
          Empezar
        </Button>
      </Card>
      <Card className="space-y-5">
        <Choices
          label="Temas"
          options={MIME_PACKS.map((p) => ({ value: p.id, label: `${p.emoji} ${p.label}` }))}
          isOn={(id) => packs.includes(id)}
          // Siempre queda al menos un tema
          onPick={(id) => setPacks((prev) => (prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]))}
        />
        <Choices label="Tiempo por turno" options={[30, 60, 90].map((n) => ({ value: n, label: `${n} segundos` }))} isOn={(n) => n === seconds} onPick={setSeconds} />
      </Card>
    </>
  );
}
