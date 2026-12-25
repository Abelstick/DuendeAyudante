import { Play } from 'lucide-react';
import { useState } from 'react';
import { playSound } from '@/shared/lib/sound';
import { useSessionState } from '@/shared/lib/useSessionState';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ConfettiBurst } from '@/shared/ui/Confetti';
import { shuffle } from '../../domain/Game';
import { freshDeck, rememberUsed } from '../../domain/Party';
import { TRIVIA, type TriviaLevel, type TriviaQuestion } from '../../domain/partyContent';
import { secureRandom } from '../random';
import { Scoreboard } from '../Scoreboard';
import { BigText, Choices } from './parts';
import type { PlayProps } from './PlayGamePage';

type Level = TriviaLevel | 'mixed';
interface Round {
  question: TriviaQuestion;
  options: string[];
}

const SOLO_QUESTIONS = 10;
const TEAM_ROUNDS = 4;

export function TriviaGame({ eventId, party }: PlayProps) {
  const [level, setLevel] = useSessionState<Level>(`${eventId}:trivia-nivel`, 'mixed');
  const [used, setUsed] = useSessionState<string[]>(`${eventId}:trivia-usadas`, []);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  /** Aciertos de esta partida: por equipo, o en total si no hay equipos. */
  const [hits, setHits] = useState<Record<string, number>>({});

  const { teams } = party;
  const round = rounds[index];
  const team = teams.length > 0 ? teams[index % teams.length] : undefined;

  const start = () => {
    const pool = TRIVIA.filter((q) => level === 'mixed' || q.level === level);
    // Con equipos, todos responden la misma cantidad de preguntas
    const total = teams.length > 0 ? teams.length * Math.min(TEAM_ROUNDS, Math.floor(pool.length / teams.length)) : SOLO_QUESTIONS;
    const questions = freshDeck(pool, (q) => q.question, used, secureRandom).slice(0, total);
    setRounds(questions.map((question) => ({ question, options: shuffle([question.answer, ...question.wrong], secureRandom) })));
    setIndex(0);
    setPicked(null);
    setHits({});
    playSound('success');
  };

  const pick = (option: string) => {
    if (picked !== null || !round) return;
    const ok = option === round.question.answer;
    setPicked(option);
    setUsed((u) => rememberUsed(u, [round.question.question]));
    playSound(ok ? 'reveal' : 'error');
    if (ok) {
      const key = team?.id ?? 'all';
      setHits((h) => ({ ...h, [key]: (h[key] ?? 0) + 1 }));
      if (team) party.addPoints(team.id, 1);
    }
  };

  const next = () => {
    setPicked(null);
    setIndex(index + 1);
    if (index + 1 >= rounds.length) playSound('celebrate');
  };

  if (rounds.length === 0) {
    return (
      <>
        {teams.length > 0 && <Scoreboard teams={teams} />}
        <Card className="space-y-5">
          <Choices<Level>
            label="Dificultad"
            options={[
              { value: 'easy', label: '🧒 Fácil' },
              { value: 'mixed', label: '👨‍👩‍👧 Para todos' },
              { value: 'hard', label: '🎓 Difícil' },
            ]}
            isOn={(l) => l === level}
            onPick={setLevel}
          />
          <p className="text-base text-ink-700">
            {teams.length > 0 ? 'Los equipos responden por turnos y cada acierto suma un punto al marcador.' : `Serán ${SOLO_QUESTIONS} preguntas para responder entre todos. Para competir, armen equipos en Juegos → Equipos.`}
          </p>
          <Button variant="gold" size="lg" onClick={start} icon={<Play className="size-6 fill-current" aria-hidden />}>
            Empezar
          </Button>
        </Card>
      </>
    );
  }

  if (!round) {
    const best = Math.max(0, ...teams.map((t) => hits[t.id] ?? 0));
    const winners = teams.filter((t) => best > 0 && hits[t.id] === best);
    return (
      <Card className="space-y-5">
        <ConfettiBurst />
        {teams.length > 0 ? (
          <>
            <BigText eyebrow={winners.length > 1 ? '¡Empate!' : 'Ganan esta trivia'}>{winners.length > 0 ? winners.map((t) => `${t.emoji} ${t.name}`).join(' y ') : 'Nadie acertó 😅'}</BigText>
            <ul className="space-y-2">
              {teams.map((t) => (
                <li key={t.id} className="flex justify-between gap-3 rounded-xl bg-mist-100 px-4 py-3 text-lg font-bold">
                  <span>
                    <span aria-hidden>{t.emoji} </span>
                    {t.name}
                  </span>
                  <span>
                    {hits[t.id] ?? 0} de {rounds.length / teams.length}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <BigText eyebrow="Acertaron">
            {hits.all ?? 0} de {rounds.length}
          </BigText>
        )}
        <Button variant="gold" size="lg" onClick={() => setRounds([])}>
          Jugar otra vez
        </Button>
      </Card>
    );
  }

  const { question, options } = round;
  return (
    <>
      {team && <Scoreboard teams={teams} turnId={team.id} />}
      <Card key={index} className="space-y-4">
        <p className="eyebrow text-ink-500">
          Pregunta {index + 1} de {rounds.length}
        </p>
        <h2 className="text-2xl font-extrabold leading-tight text-heading sm:text-3xl">{question.question}</h2>
        <ul className="space-y-3">
          {options.map((o, i) => {
            const right = picked !== null && o === question.answer;
            const wrong = picked === o && !right;
            return (
              <li key={o}>
                <button
                  type="button"
                  disabled={picked !== null}
                  onClick={() => pick(o)}
                  className={`btn-3d flex min-h-14 w-full items-center gap-3 rounded-xl border-2 border-line px-4 py-2 text-left text-xl font-bold ${
                    right ? 'bg-pine-600 text-white' : wrong ? 'bg-berry-600 text-white' : 'bg-surface text-heading'
                  } ${picked !== null && !right && !wrong ? 'opacity-50' : ''}`}
                >
                  <span className="font-display shrink-0" aria-hidden>
                    {right ? '✓' : wrong ? '✗' : 'ABCD'[i]}
                  </span>
                  {o}
                </button>
              </li>
            );
          })}
        </ul>
        {picked !== null && (
          <div className="space-y-3" role="status">
            <p className="text-xl font-extrabold text-heading">{picked === question.answer ? '¡Correcto! 🎉' : `Era: ${question.answer}`}</p>
            {question.fact && <p className="text-base text-ink-700">💡 {question.fact}</p>}
            <Button size="lg" onClick={next}>
              {index + 1 < rounds.length ? 'Siguiente pregunta' : 'Ver resultado'}
            </Button>
          </div>
        )}
      </Card>
    </>
  );
}
