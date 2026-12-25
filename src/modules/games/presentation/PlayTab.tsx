import { CirclePlay, Play, Smartphone, Users } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useEventScope } from '@/app/layout/EventLayout';
import { playSound } from '@/shared/lib/sound';
import { unlockSpeech } from '@/shared/lib/speak';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { PARTY_GAMES, type PartyGameId } from '../domain/Party';
import { useGamePoll } from './hooks';
import { Scoreboard } from './Scoreboard';
import { useParty } from './useParty';

const COVER: Record<PartyGameId, string> = {
  mimica: 'bg-berry-500',
  trivia: 'bg-sky-600',
  impostor: 'bg-night-700',
  bingo: 'bg-pine-600',
  retos: 'bg-gold-400',
};

/** Las animaciones se descargan recién al abrir una (o en segundo plano, con las pantallas de juego). */
const DemoModal = lazy(() => import('./demo/DemoModal').then((m) => ({ default: m.DemoModal })));

/** Los juegos que se juegan aquí mismo: se elige uno y empieza a pantalla completa. */
export function PlayTab() {
  const { event } = useEventScope();
  const party = useParty(event.id);
  const poll = useGamePoll(event.id);
  const [, setParams] = useSearchParams();
  const [demo, setDemo] = useState<{ id: string; name: string } | null>(null);
  const goTo = (vista: string) => setParams({ vista }, { replace: true, preventScrollReset: true });

  return (
    <>
      {poll.data?.status === 'open' && (
        <ButtonLink to="?vista=ideas" replace variant="gold" size="lg">
          🗳️ ¡Votación abierta! Ir a votar
        </ButtonLink>
      )}

      {party.teams.length > 0 ? (
        <Scoreboard teams={party.teams} />
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-line bg-gold-50 p-4 shadow-block sm:flex-row sm:items-center">
          <p className="flex-1 text-base font-semibold text-heading">
            <span aria-hidden>🏆 </span>Armen equipos y los puntos de mímica, trivia y retos se suman solos.
          </p>
          <Button variant="secondary" onClick={() => goTo('equipos')} icon={<Users className="size-5" aria-hidden />}>
            Armar equipos
          </Button>
        </div>
      )}

      <ul className="stagger space-y-4">
        {PARTY_GAMES.map((g) => (
          <li key={g.id} className="overflow-hidden rounded-2xl border-2 border-line bg-surface shadow-block">
            <Link
              to={`/e/${event.id}/jugar/${g.id}`}
              onClick={() => playSound('tap')}
              className="group flex items-stretch hover:bg-brand-soft"
            >
              <span className={`flex w-24 shrink-0 items-center justify-center border-r-2 border-line text-5xl ${COVER[g.id]}`} aria-hidden>
                <span className="motion-safe:group-hover:animate-wiggle">{g.emoji}</span>
              </span>
              <span className="min-w-0 flex-1 space-y-1.5 p-4">
                <span className="font-display block text-xl font-extrabold leading-tight text-heading">{g.name}</span>
                <span className="block text-base leading-snug text-ink-700">{g.tagline}</span>
                <span className="flex items-start gap-1.5 text-sm font-semibold text-ink-500">
                  <Smartphone className="mt-0.5 size-4 shrink-0" aria-hidden /> {g.needs}
                </span>
                <span className="font-display flex items-center gap-1.5 pt-1 text-lg font-bold text-brand-ink">
                  <Play className="size-5 fill-current" aria-hidden /> Jugar
                </span>
              </span>
            </Link>
            <button type="button" onClick={() => { unlockSpeech(); setDemo(g); }} aria-label={`Ver cómo se juega ${g.name}`} className="font-display flex min-h-12 w-full items-center justify-center gap-2 border-t-2 border-line text-lg font-bold text-heading hover:bg-brand-soft">
              <CirclePlay className="size-6" aria-hidden /> Ver cómo se juega
            </button>
          </li>
        ))}
      </ul>
      {demo && (
        <Suspense fallback={null}>
          <DemoModal id={demo.id} name={demo.name} to={`/e/${event.id}/jugar/${demo.id}`} onClose={() => setDemo(null)} />
        </Suspense>
      )}
    </>
  );
}
