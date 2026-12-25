import { Megaphone, Plus, RotateCcw, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { playSound } from '@/shared/lib/sound';
import { speak, stopSpeaking } from '@/shared/lib/speak';
import { useLocalState } from '@/shared/lib/useSessionState';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ConfettiBurst } from '@/shared/ui/Confetti';
import { SegmentedTabs } from '@/shared/ui/Tabs';
import { shuffle } from '../../domain/Game';
import { checkBingo, makeBingoCard } from '../../domain/Party';
import { BINGO_SYMBOLS } from '../../domain/partyContent';
import { secureRandom } from '../random';
import type { PlayProps } from './PlayGamePage';

const IDS = BINGO_SYMBOLS.map((s) => s.id);
const BY_ID = new Map(BINGO_SYMBOLS.map((s) => [s.id, s]));
const MAX_CARDS = 3;

type Mode = 'card' | 'caller';

/**
 * Bingo con dibujos. Los teléfonos no se conectan entre sí: uno canta en voz alta y
 * cada quien marca en su cartilla, como el bingo de toda la vida. Todo queda guardado
 * en el teléfono, así nadie pierde su cartilla si se le apaga la pantalla.
 */
export function BingoGame({ eventId }: PlayProps) {
  const [mode, setMode] = useLocalState<Mode>(`${eventId}:bingo-modo`, 'card');
  return (
    <>
      <SegmentedTabs<Mode>
        label="¿Qué hace este teléfono?"
        value={mode}
        options={[
          { value: 'card', label: 'Mi cartilla', icon: <Ticket className="size-5" aria-hidden /> },
          { value: 'caller', label: 'Cantar el bingo', icon: <Megaphone className="size-5" aria-hidden /> },
        ]}
        onChange={setMode}
      />
      {mode === 'card' ? <BingoCards eventId={eventId} /> : <BingoCaller eventId={eventId} />}
    </>
  );
}

/** Dos toques para lo que no se puede deshacer; si no se confirma, vuelve solo a la normalidad. */
function useConfirm(action: () => void) {
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!asking) return;
    const id = setTimeout(() => setAsking(false), 4000);
    return () => clearTimeout(id);
  }, [asking]);
  return {
    asking,
    press: () => {
      setAsking(!asking);
      if (asking) action();
    },
  };
}

function BingoCards({ eventId }: { eventId: string }) {
  const [state, setState] = useLocalState<{ cards: string[][]; marked: string[] }>(`${eventId}:bingo-cartillas`, { cards: [], marked: [] });
  const newCard = () => makeBingoCard(IDS, secureRandom);

  // La primera cartilla se reparte sola
  useEffect(() => {
    if (state.cards.length > 0) return;
    const card = makeBingoCard(IDS, secureRandom);
    setState((s) => (s.cards.length > 0 ? s : { ...s, cards: [card] }));
  }, [state.cards.length, setState]);

  const renew = useConfirm(() => {
    const cards = state.cards.map(newCard);
    setState({ cards, marked: [] });
  });

  const toggle = (id: string) => {
    const marked = state.marked.includes(id) ? state.marked.filter((x) => x !== id) : [...state.marked, id];
    const wins = (list: string[]) => state.cards.map((c) => checkBingo(c, list)).filter((r) => r.hasLine).length + 10 * state.cards.filter((c) => checkBingo(c, list).isFull).length;
    playSound(wins(marked) > wins(state.marked) ? 'celebrate' : 'tap');
    setState({ ...state, marked });
  };

  return (
    <>
      {state.cards.map((card, n) => {
        const result = checkBingo(card, state.marked);
        return (
          <section key={card.join()} aria-label={`Cartilla ${n + 1}`} className="space-y-2">
            {(result.isFull || result.hasLine) && (
              <div key={String(result.isFull)} role="status" className="font-display animate-pop-in rounded-xl border-2 border-line bg-gold-400 px-4 py-3 text-center text-2xl font-extrabold text-night-900">
                <ConfettiBurst />
                {result.isFull ? '🎉 ¡BINGO! Cartilla llena' : '🎉 ¡Línea! Grita ¡BINGO!'}
              </div>
            )}
            <ul className="grid grid-cols-4 gap-1.5 rounded-2xl border-2 border-line bg-berry-600 p-2">
              {card.map((id, i) => {
                const on = state.marked.includes(id);
                const symbol = BY_ID.get(id);
                return (
                  <li key={id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(id)}
                      className={`flex aspect-square w-full flex-col items-center justify-center gap-0.5 rounded-lg border-2 border-line p-0.5 ${
                        on ? (result.winning.has(i) ? 'bg-gold-400 text-night-900' : 'bg-pine-600 text-white') : 'bg-surface text-heading'
                      }`}
                    >
                      <span className="text-3xl leading-none sm:text-5xl" aria-hidden>
                        {symbol?.emoji}
                      </span>
                      <span className="w-full text-center text-[min(0.65rem,2.7vw)] font-bold leading-none sm:text-sm">
                        {on && <span aria-hidden>✓ </span>}
                        {symbol?.name ?? id}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <div className="grid gap-3 sm:grid-cols-2">
        <Button variant={renew.asking ? 'danger' : 'secondary'} onClick={renew.press} icon={<RotateCcw className="size-5" aria-hidden />}>
          {renew.asking ? 'Toca otra vez para confirmar' : 'Nueva partida'}
        </Button>
        {state.cards.length < MAX_CARDS && (
          <Button
            variant="secondary"
            onClick={() => {
              const card = newCard();
              setState((s) => ({ ...s, cards: [...s.cards, card] }));
            }}
            icon={<Plus className="size-5" aria-hidden />}
          >
            Cartilla para otra persona
          </Button>
        )}
      </div>
    </>
  );
}

function BingoCaller({ eventId }: { eventId: string }) {
  const [state, setState] = useLocalState<{ order: string[]; called: number }>(`${eventId}:bingo-canta`, { order: [], called: 0 });
  const called = state.order.slice(0, state.called);
  const current = BY_ID.get(called.at(-1) ?? '');
  const finished = state.called > 0 && state.called >= state.order.length;

  useEffect(() => stopSpeaking, []);

  const restart = useConfirm(() => setState({ order: [], called: 0 }));

  const next = () => {
    const order = state.order.length > 0 ? state.order : shuffle(IDS, secureRandom);
    const id = order[state.called];
    if (!id) return;
    setState({ order, called: state.called + 1 });
    playSound('tick');
    speak(id);
  };

  return (
    <>
      <Card key={state.called} className="flex min-h-60 flex-col items-center justify-center gap-2 text-center" aria-live="polite">
        {current ? (
          <>
            <span className="text-[7rem] leading-none sm:text-[10rem]" aria-hidden>
              {current.emoji}
            </span>
            <p className="font-display text-4xl font-extrabold leading-tight text-heading sm:text-5xl">{current.name}</p>
          </>
        ) : (
          <p className="text-xl font-bold text-ink-700">Cuando todos tengan su cartilla abierta, saca la primera figura.</p>
        )}
      </Card>
      <Button variant="gold" size="lg" className="min-h-20!" onClick={next} disabled={finished} icon={<Megaphone className="size-7" aria-hidden />}>
        {finished ? 'Ya salieron todas' : state.called === 0 ? 'Sacar la primera' : 'Sacar otra figura'}
      </Button>
      {called.length > 0 && (
        <Card className="space-y-3">
          <h2 className="text-xl font-extrabold text-heading">
            Ya salieron ({called.length} de {IDS.length})
          </h2>
          <p className="text-base text-ink-700">Úsalo para revisar la cartilla de quien grite ¡BINGO!</p>
          <ul className="flex flex-wrap gap-1.5">
            {[...called].reverse().map((id) => (
              <li key={id} className="rounded-lg bg-mist-200 px-2 py-1 text-base font-bold text-ink-900">
                <span aria-hidden>{BY_ID.get(id)?.emoji} </span>
                {id}
              </li>
            ))}
          </ul>
          <Button variant={restart.asking ? 'danger' : 'ghost'} onClick={restart.press} icon={<RotateCcw className="size-5" aria-hidden />}>
            {restart.asking ? 'Toca otra vez para confirmar' : 'Empezar otra partida'}
          </Button>
        </Card>
      )}
    </>
  );
}
