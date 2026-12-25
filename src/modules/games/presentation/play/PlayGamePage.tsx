import { ArrowLeft, CircleQuestionMark } from 'lucide-react';
import { type ComponentType, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { FullPageSpinner } from '@/app/layout/FullPageSpinner';
import { unlockSpeech } from '@/shared/lib/speak';
import { useWakeLock } from '@/shared/lib/useWakeLock';
import { Notice } from '@/shared/ui/Card';
import { errorMessage } from '@/shared/ui/errorMessages';
import { Modal } from '@/shared/ui/Modal';
import { SoundToggle } from '@/shared/ui/SoundToggle';
import { LIVE_GAMES } from '../../domain/liveGames';
import { PARTY_GAMES, type PartyGameId } from '../../domain/Party';
import { DemoPlayer } from '../demo/DemoPlayer';
import { type Party, useParty } from '../useParty';
import { BingoGame } from './BingoGame';
import { DareGame } from './DareGame';
import { ImpostorGame } from './ImpostorGame';
import { LiveGameScreen } from './LiveGameScreen';
import { MimeGame } from './MimeGame';
import { TriviaGame } from './TriviaGame';

export interface PlayProps {
  eventId: string;
  party: Party;
}

const SCREENS: Record<PartyGameId, ComponentType<PlayProps>> = {
  mimica: MimeGame,
  trivia: TriviaGame,
  impostor: ImpostorGame,
  bingo: BingoGame,
  retos: DareGame,
};

/** Un juego en marcha, a pantalla completa y sin menús para no salir por accidente. */
export function PlayGamePage() {
  const { eventId = '', gameId } = useParams();
  const party = useParty(eventId);
  const [help, setHelp] = useState(false);
  useWakeLock();

  const appGame = PARTY_GAMES.find((g) => g.id === gameId);
  const liveGame = LIVE_GAMES.find((g) => g.id === gameId);
  const game = appGame ?? liveGame;
  if (!game) return <Navigate to={`/e/${eventId}/juegos`} replace />;
  if (party.loading) return <FullPageSpinner />;

  const Screen = appGame && SCREENS[appGame.id];
  const headerButton = 'flex min-h-12 items-center gap-1.5 rounded-xl px-3 text-base font-bold text-white hover:bg-white/15';

  return (
    <div data-playing className="sky-bg snow-bg flex min-h-dvh flex-col overflow-x-clip text-white">
      <header className="flex flex-wrap items-center justify-between gap-1 px-2 pt-[calc(0.5rem+env(safe-area-inset-top))]">
        <Link to={`/e/${eventId}/juegos${liveGame ? '?vista=en-vivo' : ''}`} className={headerButton}>
          <ArrowLeft className="size-6" aria-hidden /> Salir
        </Link>
        <div className="flex items-center">
          <SoundToggle className={headerButton} />
          <button type="button" onClick={() => { unlockSpeech(); setHelp(true); }} className={headerButton} aria-label="Cómo se juega">
            <CircleQuestionMark className="size-6" aria-hidden />
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-2">
        <h1 className="text-center text-3xl font-extrabold leading-tight text-gold-300">
          <span aria-hidden>{game.emoji} </span>
          {game.name}
        </h1>
        {party.error && <Notice tone="warning">No pudimos cargar la lista de familiares: {errorMessage(party.error)} Puedes agregar nombres a mano.</Notice>}
        {Screen && <Screen eventId={eventId} party={party} />}
        {liveGame && <LiveGameScreen key={liveGame.id} game={liveGame} party={party} />}
      </main>

      {help && (
        <Modal open title="Cómo se juega" onClose={() => setHelp(false)}>
          <DemoPlayer id={game.id} narrated />
          <ol className="mt-4 list-decimal space-y-3 pl-6 text-lg">
            {game.how.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Modal>
      )}
    </div>
  );
}
