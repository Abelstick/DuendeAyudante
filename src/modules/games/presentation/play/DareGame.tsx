import { Check, RefreshCw, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { playSound } from '@/shared/lib/sound';
import { useSessionState } from '@/shared/lib/useSessionState';
import { Button } from '@/shared/ui/Button';
import { Card, Notice } from '@/shared/ui/Card';
import { shuffle } from '../../domain/Game';
import { freshDeck, rememberUsed } from '../../domain/Party';
import { DARES, QUESTIONS } from '../../domain/partyContent';
import { secureRandom } from '../random';
import { Scoreboard } from '../Scoreboard';
import { BigText, WhoPlays } from './parts';
import type { PlayProps } from './PlayGamePage';

type Kind = 'dare' | 'question';

export function DareGame({ eventId, party }: PlayProps) {
  const [used, setUsed] = useSessionState<string[]>(`${eventId}:retos-usados`, []);
  /** Quiénes ya pasaron en esta vuelta. */
  const [passed, setPassed] = useSessionState<string[]>(`${eventId}:retos-pasaron`, []);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [card, setCard] = useState<{ kind: Kind; text: string } | null>(null);

  const player = party.players.find((p) => p.id === playerId);
  const team = player && party.teams.find((t) => t.memberIds.includes(player.id));

  const choosePerson = () => {
    let waiting = party.players.filter((p) => !passed.includes(p.id));
    const newLap = waiting.length === 0;
    // Vuelta nueva: que no le toque dos veces seguidas a la misma persona
    if (newLap) waiting = party.players.filter((p) => p.id !== playerId);
    const chosen = shuffle(waiting, secureRandom)[0];
    if (!chosen) return;
    setPassed((prev) => (newLap ? [chosen.id] : [...prev, chosen.id]));
    setPlayerId(chosen.id);
    setCard(null);
    playSound('reveal');
  };

  const draw = (kind: Kind) => {
    const text = freshDeck(kind === 'dare' ? DARES : QUESTIONS, (t) => t, used, secureRandom)[0]!;
    setUsed((u) => rememberUsed(u, [text]));
    setCard({ kind, text });
    playSound('success');
  };

  const done = () => {
    if (team) party.addPoints(team.id, 1);
    choosePerson();
  };

  return (
    <>
      {party.teams.length > 0 && <Scoreboard teams={party.teams} turnId={team?.id} />}

      {!player ? (
        <Card className="space-y-5">
          {party.players.length < 2 && <Notice>Hacen falta al menos 2 personas.</Notice>}
          <p className="text-center text-lg text-ink-700">Siéntense en círculo. ¿Quién será el primero?</p>
          <Button variant="gold" size="lg" disabled={party.players.length < 2} onClick={choosePerson} icon={<Shuffle className="size-6" aria-hidden />}>
            Elegir a alguien
          </Button>
        </Card>
      ) : !card ? (
        <Card key={player.id} className="space-y-6">
          <BigText eyebrow="Le toca a">{player.name}</BigText>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-3">
            <Button variant="danger" size="lg" className="min-h-28! flex-col px-2!" onClick={() => draw('dare')} icon={<span className="text-4xl" aria-hidden>🔥</span>}>
              Reto
            </Button>
            <Button size="lg" className="min-h-28! flex-col px-2!" onClick={() => draw('question')} icon={<span className="text-4xl" aria-hidden>💬</span>}>
              Pregunta
            </Button>
          </div>
          <Button variant="ghost" className="w-full" onClick={choosePerson}>
            No está, elegir a otra persona
          </Button>
        </Card>
      ) : (
        <Card key={card.text} className="space-y-6">
          <p className="eyebrow text-center text-base text-ink-500">
            {card.kind === 'dare' ? '🔥 Reto' : '💬 Pregunta'} para {player.name}
          </p>
          <p className="font-display text-center text-3xl font-extrabold leading-snug text-heading">{card.text}</p>
          <Button variant="gold" size="lg" onClick={done} icon={<Check className="size-6" aria-hidden />}>
            {team ? `¡Cumplió! +1 para ${team.name}` : '¡Cumplió! Siguiente'}
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => draw(card.kind)} icon={<RefreshCw className="size-5" aria-hidden />}>
              Pedir otro
            </Button>
            <Button variant="secondary" onClick={choosePerson}>
              No quiso
            </Button>
          </div>
        </Card>
      )}

      <WhoPlays party={party} min={2} />
    </>
  );
}
