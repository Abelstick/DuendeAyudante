import { CalendarClock, ChevronRight, Dices, Gift, HandPlatter, type LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useEventScope } from '@/app/layout/EventLayout';
import { LIVE_GAMES } from '@/modules/games/domain/liveGames';
import { PARTY_GAMES } from '@/modules/games/domain/Party';
import { useGamePoll, useGames } from '@/modules/games/presentation/hooks';
import { ResponsibilityService } from '@/modules/responsibilities/application/ResponsibilityService';
import { useResponsibilities } from '@/modules/responsibilities/presentation/hooks';
import { useSchedule } from '@/modules/schedule/presentation/hooks';
import { playSound } from '@/shared/lib/sound';
import { useEventWishlist } from '@/modules/wishlist/presentation/hooks';
import { actingParticipants } from '../domain/Event';

interface Tile {
  to: string;
  title: string;
  /** Dato vivo de esa sección (qué hay o qué falta). */
  detail: string;
  icon: LucideIcon;
  /** Fondo y texto del mosaico. */
  style: string;
  /** Resalta el mosaico cuando hay algo que hacer ahora. */
  badge?: string;
}

/** Accesos rápidos del inicio: cuatro mosaicos grandes, cada uno con su color y un dato útil. */
export function QuickAccessGrid() {
  const { event, context } = useEventScope();
  const wishlist = useEventWishlist(event.id);
  const games = useGames(event.id);
  const poll = useGamePoll(event.id);
  const responsibilities = useResponsibilities(event.id);
  const schedule = useSchedule(event.id);

  const base = `/e/${event.id}`;
  const me = actingParticipants(context);
  const myWishes = (wishlist.data ?? []).filter((w) => w.participantId === context.me?.id).length;
  const gameCount = (games.data ?? []).filter((g) => g.status === 'active').length;
  const pollOpen = poll.data?.status === 'open';
  const mine = ResponsibilityService.mine(responsibilities.data ?? [], me);
  const pending = mine.filter((r) => r.status !== 'done').length;
  const activities = (schedule.data ?? []).filter((s) => s.status !== 'cancelled').length;

  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

  const tiles: Tile[] = [
    {
      to: `${base}/regalos`,
      title: 'Regalos',
      detail: myWishes === 0 ? 'Agrega tu lista de deseos' : `${plural(myWishes, 'regalo', 'regalos')} en tu lista`,
      icon: Gift,
      style: 'bg-berry-500 text-white',
    },
    {
      to: pollOpen ? `${base}/juegos?vista=ideas` : `${base}/juegos`,
      title: 'Juegos',
      detail: pollOpen ? 'Elige tus favoritos' : `${PARTY_GAMES.length + LIVE_GAMES.length} listos para jugar${gameCount > 0 ? ` · ${plural(gameCount, 'idea', 'ideas')}` : ''}`,
      icon: Dices,
      style: 'bg-sky-600 text-white',
      badge: pollOpen ? '¡A votar!' : undefined,
    },
    {
      to: `${base}/celebracion`,
      title: 'Aportes y tareas',
      detail: mine.length === 0 ? 'Quién lleva qué' : pending === 0 ? '¡Todo listo de tu parte!' : `Te ${pending === 1 ? 'falta' : 'faltan'} ${pending}`,
      icon: HandPlatter,
      style: 'bg-pine-600 text-white',
      badge: pending > 0 ? `${pending}` : undefined,
    },
    {
      to: `${base}/celebracion?vista=cronograma`,
      title: 'Cronograma',
      detail: activities === 0 ? 'Horarios del día' : plural(activities, 'actividad', 'actividades'),
      icon: CalendarClock,
      style: 'bg-gold-400 text-night-900',
    },
  ];

  return (
    <nav aria-label="Accesos rápidos">
      <ul className="grid grid-cols-2 gap-3">
        {tiles.map(({ to, title, detail, icon: Icon, style, badge }, i) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.06 * i }}
            whileHover={{ y: -4, rotate: i % 2 === 0 ? -1.2 : 1.2 }}
            whileTap={{ scale: 0.95, y: 3 }}
          >
            <Link
              to={to}
              onClick={() => playSound('tap')}
              className={`select-ring relative flex h-full min-h-32 flex-col justify-between gap-2 overflow-hidden rounded-2xl border-2 border-line p-3 shadow-block active:shadow-none sm:p-3.5 ${style}`}
            >
              {/* franja de brillo, como la carátula de un juego */}
              <span className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-white/25" aria-hidden />
              <span className="relative flex flex-wrap items-start justify-between gap-2">
                <span className="flex size-12 items-center justify-center rounded-xl border-2 border-line bg-surface text-heading shadow-[0_3px_0_0_var(--color-line)]">
                  <Icon className="size-7 motion-safe:animate-float" style={{ animationDelay: `${i * 0.3}s` }} aria-hidden />
                </span>
                {badge && (
                  <span className="font-display whitespace-nowrap rounded-lg border-2 border-line bg-surface px-2 py-0.5 text-sm font-semibold text-berry-700 motion-safe:animate-float">
                    {badge}
                  </span>
                )}
              </span>
              <span className="relative">
                <span className="font-display flex items-center gap-0.5 text-lg font-semibold leading-tight">
                  {title}
                  <ChevronRight className="size-5 shrink-0" aria-hidden />
                </span>
                <span className="block text-sm font-bold leading-snug">{detail}</span>
              </span>
            </Link>
          </motion.li>
        ))}
      </ul>
    </nav>
  );
}
