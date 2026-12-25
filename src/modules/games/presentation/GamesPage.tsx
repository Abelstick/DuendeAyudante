import { Dices, Gamepad2, Lightbulb, PartyPopper, Users } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useEventScope } from '@/app/layout/EventLayout';
import { PageTitle } from '@/shared/ui/Card';
import { SegmentedTabs } from '@/shared/ui/Tabs';
import { GameIdeasTab } from './GameIdeasTab';
import { useGamePoll, useGameVotes } from './hooks';
import { LiveTab } from './LiveTab';
import { PlayTab } from './PlayTab';
import { TeamsTab } from './TeamsTab';

type Tab = 'jugar' | 'en-vivo' | 'equipos' | 'ideas';

/** Juegos: los que se juegan en la app, los que se juegan en vivo con cosas de la casa, los equipos con su marcador y las ideas de la familia. */
export function GamesPage() {
  const { event, context } = useEventScope();
  const [params, setParams] = useSearchParams();
  const poll = useGamePoll(event.id);
  const votes = useGameVotes(event.id);

  const view = params.get('vista');
  const tab: Tab = view === 'en-vivo' || view === 'equipos' || view === 'ideas' ? view : 'jugar';

  // Con la votación abierta, la pestaña avisa cuántos votos propios faltan usar
  const used = (votes.data ?? []).filter((v) => v.participantId === context.me?.id).length;
  const votesLeft = context.me && votes.data && poll.data?.status === 'open' ? Math.max(0, poll.data.maxVotes - used) : 0;

  return (
    <div className="space-y-5">
      <PageTitle tone="night" icon={<Dices className="size-8" aria-hidden />} title="Juegos" subtitle="Elige uno, armen equipos y ¡a jugar!" />

      <SegmentedTabs<Tab>
        label="Secciones de juegos"
        value={tab}
        options={[
          { value: 'jugar', label: 'En la app', icon: <Gamepad2 className="size-5" aria-hidden /> },
          { value: 'en-vivo', label: 'En vivo', icon: <PartyPopper className="size-5" aria-hidden /> },
          { value: 'equipos', label: 'Equipos', icon: <Users className="size-5" aria-hidden /> },
          { value: 'ideas', label: 'Ideas', icon: <Lightbulb className="size-5" aria-hidden />, badge: votesLeft, badgeLabel: 'votos por usar' },
        ]}
        onChange={(value) => setParams(value === 'jugar' ? {} : { vista: value }, { replace: true, preventScrollReset: true })}
      />

      <div role="tabpanel" key={tab} className="animate-rise space-y-5">
        {tab === 'jugar' && <PlayTab />}
        {tab === 'en-vivo' && <LiveTab />}
        {tab === 'equipos' && <TeamsTab />}
        {tab === 'ideas' && <GameIdeasTab />}
      </div>
    </div>
  );
}
