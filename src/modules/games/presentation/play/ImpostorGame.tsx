import { Eye, EyeOff, Play } from 'lucide-react';
import { useState } from 'react';
import { playSound } from '@/shared/lib/sound';
import { useSessionState } from '@/shared/lib/useSessionState';
import { Button } from '@/shared/ui/Button';
import { Card, Notice } from '@/shared/ui/Card';
import { ConfettiBurst } from '@/shared/ui/Confetti';
import { dealImpostor, freshDeck, type ImpostorRound, maxImpostors, rememberUsed } from '../../domain/Party';
import { IMPOSTOR_PACKS } from '../../domain/partyContent';
import { secureRandom } from '../random';
import { BigText, Choices, WhoPlays } from './parts';
import type { PlayProps } from './PlayGamePage';

const MIN_PLAYERS = 3;
const SECRETS = IMPOSTOR_PACKS.flatMap((p) => p.words.map((word) => ({ word, category: `${p.emoji} ${p.label}` })));

type Phase = 'setup' | 'dealing' | 'talking' | 'reveal';

export function ImpostorGame({ eventId, party }: PlayProps) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [round, setRound] = useState<ImpostorRound | null>(null);
  const [seat, setSeat] = useState(0);
  const [showing, setShowing] = useState(false);
  const [impostors, setImpostors] = useState(1);
  const [used, setUsed] = useSessionState<string[]>(`${eventId}:impostor-usadas`, []);

  const allowed = maxImpostors(party.players.length);

  const start = () => {
    const secret = freshDeck(SECRETS, (s) => s.word, used, secureRandom)[0]!;
    const dealt = dealImpostor(party.players, secret, impostors, secureRandom);
    if (!dealt) return;
    setUsed((u) => rememberUsed(u, [secret.word]));
    setRound(dealt);
    setSeat(0);
    setShowing(false);
    setPhase('dealing');
    playSound('success');
  };

  if (phase === 'setup' || !round) {
    return (
      <>
        <WhoPlays party={party} min={MIN_PLAYERS} />
        <Card className="space-y-5">
          {allowed > 1 && (
            <Choices label="¿Cuántos impostores?" options={[1, 2].map((n) => ({ value: n, label: String(n) }))} isOn={(n) => n === impostors} onPick={setImpostors} />
          )}
          {party.players.length < MIN_PLAYERS && <Notice>Hacen falta al menos {MIN_PLAYERS} personas.</Notice>}
          <p className="text-lg text-ink-700">El teléfono va a pasar por todos. Cada quien mira su papel en secreto y lo oculta antes de pasarlo.</p>
          <Button variant="gold" size="lg" disabled={party.players.length < MIN_PLAYERS} onClick={start} icon={<Play className="size-6 fill-current" aria-hidden />}>
            Repartir los papeles
          </Button>
        </Card>
      </>
    );
  }

  if (phase === 'dealing') {
    const player = round.order[seat]!;
    const isImpostor = round.impostorIds.includes(player.id);
    const last = seat + 1 === round.order.length;
    const pass = () => {
      setShowing(false);
      if (last) setPhase('talking');
      else setSeat(seat + 1);
      playSound('tap');
    };
    return (
      <Card key={`${seat}:${showing}`} className="flex flex-1 flex-col justify-center gap-6">
        <p className="eyebrow text-center text-ink-500">
          {seat + 1} de {round.order.length}
        </p>
        {showing ? (
          <>
            {/* Mismo diseño para todos: que nadie se delate por el color de la pantalla */}
            <BigText eyebrow={isImpostor ? 'Eres…' : 'La palabra secreta es'}>{isImpostor ? '🕵️ El impostor' : round.word}</BigText>
            <p className="text-center text-lg text-ink-700">
              Tema: <strong>{round.category}</strong>
              <br />
              {isImpostor ? 'Disimula: di algo que encaje con el tema.' : 'Da una pista sin que sea muy obvia.'}
            </p>
            <Button size="lg" onClick={pass} icon={<EyeOff className="size-6" aria-hidden />}>
              Ya vi, ocultar
            </Button>
          </>
        ) : (
          <>
            <BigText eyebrow="Pásale el teléfono a">{player.name}</BigText>
            <p className="text-center text-lg text-ink-700">Que nadie más mire la pantalla.</p>
            <Button variant="gold" size="lg" onClick={() => setShowing(true)} icon={<Eye className="size-6" aria-hidden />}>
              Soy yo, ver mi papel
            </Button>
          </>
        )}
      </Card>
    );
  }

  if (phase === 'talking') {
    return (
      <Card className="space-y-6">
        <BigText eyebrow="Empieza">{round.starter.name}</BigText>
        <ol className="list-decimal space-y-3 pl-6 text-lg">
          <li>Por turnos, cada uno dice una sola palabra relacionada con el secreto.</li>
          <li>Den dos vueltas y conversen: ¿quién sonó sospechoso?</li>
          <li>A la cuenta de tres, todos señalan a quien creen que es el impostor.</li>
        </ol>
        <Notice>Si descubren al impostor, todavía puede ganar adivinando la palabra.</Notice>
        <Button
          variant="gold"
          size="lg"
          onClick={() => {
            setPhase('reveal');
            playSound('celebrate');
          }}
        >
          Ya votamos: revelar
        </Button>
      </Card>
    );
  }

  const names = round.order.filter((p) => round.impostorIds.includes(p.id)).map((p) => p.name);
  return (
    <Card className="space-y-6">
      <ConfettiBurst />
      <BigText eyebrow={names.length > 1 ? 'Los impostores eran' : 'El impostor era'}>🕵️ {names.join(' y ')}</BigText>
      <BigText eyebrow="La palabra era">{round.word}</BigText>
      <Button variant="gold" size="lg" onClick={start}>
        Otra ronda
      </Button>
      <Button variant="secondary" size="lg" onClick={() => setPhase('setup')}>
        Cambiar jugadores
      </Button>
    </Card>
  );
}
