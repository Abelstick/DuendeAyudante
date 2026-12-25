import { leaders, type PartyTeam } from '../domain/Party';

/** Marcador compacto. `turnId` resalta al equipo que está jugando. */
export function Scoreboard({ teams, turnId }: { teams: PartyTeam[]; turnId?: string }) {
  const winning = new Set(leaders(teams).map((t) => t.id));
  return (
    <ul aria-label="Marcador" className="grid gap-2" style={{ gridTemplateColumns: `repeat(${teams.length > 4 ? 3 : teams.length}, minmax(0, 1fr))` }}>
      {teams.map((t) => {
        const turn = t.id === turnId;
        return (
          <li
            key={t.id}
            className={`flex flex-col items-center rounded-xl border-2 border-line px-1 py-2 text-center shadow-block ${turn ? 'bg-gold-400 text-night-900' : 'bg-surface text-heading'}`}
          >
            <span className="text-2xl leading-none" aria-hidden>
              {t.emoji}
              {winning.has(t.id) && '👑'}
            </span>
            <span className="mt-1 text-sm font-bold leading-tight">{t.name}</span>
            <span key={t.score} className="font-display text-3xl font-extrabold leading-none tabular-nums motion-safe:animate-tick">
              {t.score}
              <span className="sr-only">
                {t.score === 1 ? ' punto' : ' puntos'}
                {winning.has(t.id) && ', va ganando'}
              </span>
            </span>
            {turn && <span className="mt-1 text-xs font-extrabold">LE TOCA</span>}
          </li>
        );
      })}
    </ul>
  );
}
