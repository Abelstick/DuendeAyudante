import { Check, CirclePlay, Plus, Send, Users } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { useEventScope } from '@/app/layout/EventLayout';
import { playSound } from '@/shared/lib/sound';
import { unlockSpeech } from '@/shared/lib/speak';
import { useLocalState } from '@/shared/lib/useSessionState';
import { whatsappShareUrl } from '@/shared/lib/whatsapp';
import { buttonClasses } from '@/shared/ui/Button';
import { Card, CardTitle } from '@/shared/ui/Card';
import { chipClasses } from '@/shared/ui/Tabs';
import { LIVE_GAMES, LIVE_TAGS, type LiveTag, programMessage, shoppingList } from '../domain/liveGames';

/** Las animaciones se descargan recién al abrir una (o en segundo plano, con las pantallas de juego). */
const DemoModal = lazy(() => import('./demo/DemoModal').then((m) => ({ default: m.DemoModal })));

/** Juegos de pie, con cosas de la casa: se eligen los de la noche y sale la lista de materiales. */
export function LiveTab() {
  const { event } = useEventScope();
  const [tag, setTag] = useState<LiveTag | null>(null);
  const [chosen, setChosen] = useLocalState<string[]>(`${event.id}:programa`, []);

  const [demo, setDemo] = useState<{ id: string; name: string } | null>(null);

  const program = chosen.flatMap((id) => LIVE_GAMES.find((g) => g.id === id) ?? []);
  const list = shoppingList(program);
  const visible = LIVE_GAMES.filter((g) => !tag || g.tags.includes(tag));
  const toggle = (id: string) => {
    playSound('tap');
    setChosen((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <>
      <p className="text-base font-semibold text-ink-700">
        Para jugar de pie con cosas de la casa. La app explica, toma el tiempo y suma los puntos. Toca «Agregar» en los que quieran jugar y armamos la lista de materiales.
      </p>

      {program.length > 0 && (
        <Card className="space-y-3 bg-gold-50!">
          <CardTitle icon="📋" tone="gold">
            Programa de la noche
          </CardTitle>
          <ol className="list-decimal space-y-1 pl-6 text-lg font-bold">
            {program.map((g) => (
              <li key={g.id}>
                <Link to={`/e/${event.id}/jugar/${g.id}`} className="inline-block min-h-10 content-center underline decoration-2 underline-offset-4">
                  <span aria-hidden>{g.emoji} </span>
                  {g.name}
                </Link>
              </li>
            ))}
          </ol>
          {list.length > 0 && (
            <div>
              <h3 className="text-lg font-extrabold text-heading">🧺 Consigan, para dos equipos:</h3>
              <ul className="mt-1 list-disc space-y-0.5 pl-6 text-base">
                {list.map((m) => (
                  <li key={m.id}>
                    <strong>{m.quantity}</strong> {m.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <a href={whatsappShareUrl(programMessage(program))} target="_blank" rel="noopener noreferrer" className={buttonClasses('whatsapp', 'lg')}>
            <Send className="size-5" aria-hidden />
            Enviar al grupo por WhatsApp
          </a>
        </Card>
      )}

      <div role="group" aria-label="Filtrar juegos" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={tag === null} onClick={() => setTag(null)} className={chipClasses(tag === null)}>
          Todos ({LIVE_GAMES.length})
        </button>
        {(Object.keys(LIVE_TAGS) as LiveTag[]).map((t) => (
          <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)} className={chipClasses(tag === t)}>
            {LIVE_TAGS[t]}
          </button>
        ))}
      </div>

      <ul className="space-y-4">
        {visible.map((g) => {
          const on = chosen.includes(g.id);
          return (
            <li key={g.id} className="overflow-hidden rounded-2xl border-2 border-line bg-surface shadow-block">
              <Link to={`/e/${event.id}/jugar/${g.id}`} onClick={() => playSound('tap')} className="flex items-start gap-3 p-4 hover:bg-brand-soft">
                <span className="flex size-16 shrink-0 items-center justify-center rounded-xl border-2 border-line bg-sky-100 text-4xl" aria-hidden>
                  {g.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-display block text-xl font-extrabold leading-tight text-heading">{g.name}</span>
                  <span className="mt-1 block text-base leading-snug text-ink-700">{g.tagline}</span>
                  <span className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-ink-500">
                    <Users className="mt-0.5 size-4 shrink-0" aria-hidden /> {g.people}
                  </span>
                </span>
              </Link>
              <div className="flex flex-wrap gap-0.5 border-t-2 border-line bg-line">
                <button type="button" onClick={() => { unlockSpeech(); setDemo(g); }} aria-label={`Ver cómo se juega ${g.name}`} className="font-display flex min-h-12 grow bg-surface items-center justify-center gap-1.5 px-3 text-lg font-bold text-heading hover:bg-brand-soft">
                  <CirclePlay className="size-6" aria-hidden /> Ver
                </button>
                <Link to={`/e/${event.id}/jugar/${g.id}`} className="font-display flex min-h-12 grow-[2] px-3 items-center justify-center bg-brand text-lg font-bold text-white hover:bg-brand-strong" aria-label={`Jugar ${g.name}`}>
                  Jugar
                </Link>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`${on ? 'Quitar' : 'Agregar'} ${g.name} ${on ? 'del' : 'al'} programa`}
                  onClick={() => toggle(g.id)}
                  className={`font-display flex min-h-12 grow-[2] px-3 items-center justify-center gap-1.5 text-lg font-bold ${on ? 'bg-gold-400 text-night-900' : 'bg-surface text-heading hover:bg-brand-soft'}`}
                >
                  {on ? <Check className="size-5" aria-hidden /> : <Plus className="size-5" aria-hidden />}
                  {on ? 'Agregado' : 'Agregar'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {demo && (
        <Suspense fallback={null}>
          <DemoModal id={demo.id} name={demo.name} to={`/e/${event.id}/jugar/${demo.id}`} onClose={() => setDemo(null)} />
        </Suspense>
      )}
    </>
  );
}
