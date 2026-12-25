import { Minus, Plus, RotateCcw, Shuffle, Trophy, UserPlus, Users, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useEventScope } from '@/app/layout/EventLayout';
import { FAMILY_COLORS } from '@/modules/families/presentation/familyTheme';
import { useFamilies } from '@/modules/families/presentation/hooks';
import { useParticipants } from '@/modules/members/presentation/hooks';
import { playSound } from '@/shared/lib/sound';
import { Button, Spinner } from '@/shared/ui/Button';
import { Card, CardTitle, Notice, Pill } from '@/shared/ui/Card';
import { errorMessage } from '@/shared/ui/errorMessages';
import { chipClasses } from '@/shared/ui/Tabs';
import { MAX_TEAMS } from '../domain/Party';
import { ParticipantDraw } from './ParticipantDraw';
import { type Party, useParty } from './useParty';

/** Quiénes juegan, equipos al azar con las familias mezcladas, marcador y sorteo. */
export function TeamsTab() {
  const { event } = useEventScope();
  const party = useParty(event.id);
  const participants = useParticipants(event.id);
  const families = useFamilies(event.id);
  const [count, setCount] = useState(2);
  // Cambiar los equipos o borrar puntos no se puede deshacer: se confirma antes
  const [confirming, setConfirming] = useState<'teams' | 'scores' | null>(null);

  if (party.loading) return <Spinner label="Cargando…" />;

  const hasTeams = party.teams.length > 0;
  const hasPoints = party.teams.some((t) => t.score > 0);
  const nameOf = new Map(party.players.map((p) => [p.id, p]));
  const maxTeams = Math.max(2, Math.min(MAX_TEAMS, party.players.length));

  const create = () => {
    party.createTeams(count);
    setConfirming(null);
    playSound('reveal');
  };

  return (
    <>
      {party.error && <Notice tone="error">{errorMessage(party.error)}</Notice>}

      {hasTeams && (
        <Card className="space-y-4">
          <CardTitle icon={<Trophy className="size-6" />} tone="gold">
            Marcador
          </CardTitle>
          <ul className="space-y-3">
            {party.teams.map((t) => (
              <li key={t.id} className="space-y-2 rounded-xl border-2 border-line bg-mist-50 p-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h3 className="min-w-0 flex-1 text-lg font-extrabold leading-tight text-heading">
                    <span aria-hidden>{t.emoji} </span>
                    {t.name}
                  </h3>
                  <div className="flex items-center gap-2" role="group" aria-label={`Puntos de ${t.name}`}>
                    <StepButton label={`Quitar un punto a ${t.name}`} disabled={t.score === 0} onClick={() => party.addPoints(t.id, -1)}>
                      <Minus className="size-6" aria-hidden />
                    </StepButton>
                    <span className="font-display min-w-10 text-center text-3xl font-extrabold tabular-nums" aria-live="polite">
                      {t.score}
                    </span>
                    <StepButton label={`Sumar un punto a ${t.name}`} onClick={() => party.addPoints(t.id, 1)}>
                      <Plus className="size-6" aria-hidden />
                    </StepButton>
                  </div>
                </div>
                <ul className="flex flex-wrap gap-1.5">
                  {t.memberIds.map((id) => {
                    const p = nameOf.get(id);
                    if (!p) return null; // hoy no juega
                    const family = families.data?.find((f) => f.id === p.familyId);
                    const color = family && FAMILY_COLORS[family.color];
                    return (
                      <li
                        key={id}
                        className={`rounded-lg px-2.5 py-1 text-base font-bold ${color ? '' : 'bg-mist-200 text-ink-900'}`}
                        style={color && { backgroundColor: color.soft, color: color.text }}
                      >
                        {p.name}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
          {party.withoutTeam.length > 0 && (
            <div className="space-y-2">
              <p className="text-base">
                Sin equipo: <strong>{party.withoutTeam.map((p) => p.name).join(', ')}</strong>
              </p>
              <Button variant="secondary" onClick={party.addLatecomers} icon={<UserPlus className="size-5" aria-hidden />}>
                Sumar a un equipo
              </Button>
            </div>
          )}
          {hasPoints &&
            (confirming === 'scores' ? (
              <Confirm
                text="¿Volver todos los puntos a cero?"
                yes="Sí, a cero"
                onYes={() => {
                  party.resetScores();
                  setConfirming(null);
                }}
                onNo={() => setConfirming(null)}
              />
            ) : (
              <Button variant="ghost" onClick={() => setConfirming('scores')} icon={<RotateCcw className="size-5" aria-hidden />}>
                Empezar el marcador de cero
              </Button>
            ))}
        </Card>
      )}

      <Card className="space-y-4">
        <CardTitle icon={<Users className="size-6" />} action={<Pill tone="brand">{party.players.length} jugando</Pill>}>
          ¿Quiénes juegan?
        </CardTitle>
        <PlayerPicker party={party} />
        <fieldset>
          <legend className="mb-2 text-base font-bold">¿Cuántos equipos?</legend>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: maxTeams - 1 }, (_, i) => i + 2).map((n) => (
              <button key={n} type="button" aria-pressed={Math.min(count, maxTeams) === n} onClick={() => setCount(n)} className={chipClasses(Math.min(count, maxTeams) === n)}>
                {n}
              </button>
            ))}
          </div>
        </fieldset>
        {confirming === 'teams' ? (
          <Confirm text="Se arman equipos nuevos y el marcador vuelve a cero. ¿Seguimos?" yes="Sí, armar de nuevo" onYes={create} onNo={() => setConfirming(null)} />
        ) : (
          <Button
            variant="gold"
            size="lg"
            disabled={party.players.length < 2}
            onClick={() => (hasPoints ? setConfirming('teams') : create())}
            icon={<Shuffle className="size-6" aria-hidden />}
          >
            {hasTeams ? 'Armar de nuevo' : 'Armar equipos al azar'}
          </Button>
        )}
        <p className="text-sm text-ink-500">Mezclamos a las familias entre los equipos. Los equipos y puntos quedan guardados solo en este teléfono: usen siempre el mismo para jugar.</p>
      </Card>

      <ParticipantDraw participants={participants.data ?? []} families={families.data ?? []} />
    </>
  );
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        playSound('tap');
        onClick();
      }}
      className="btn-3d flex size-12 items-center justify-center rounded-xl border-2 border-line bg-surface text-heading disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function Confirm({ text, yes, onYes, onNo }: { text: string; yes: string; onYes: () => void; onNo: () => void }) {
  return (
    <div className="space-y-3 rounded-xl bg-berry-50 p-3" role="alert">
      <p className="font-semibold text-berry-700">{text}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button variant="danger" onClick={onYes}>
          {yes}
        </Button>
        <Button variant="secondary" onClick={onNo}>
          No
        </Button>
      </div>
    </div>
  );
}

/** Se toca un nombre para sacarlo o sumarlo; también se agregan visitas que no están en la lista. */
export function PlayerPicker({ party }: { party: Party }) {
  const [name, setName] = useState('');
  const playing = new Set(party.players.map((p) => p.id));
  const guestIds = new Set(party.guests.map((g) => g.id));

  const add = (e: FormEvent) => {
    e.preventDefault();
    const clean = name.trim().replace(/\s+/g, ' ');
    if (!clean) return;
    party.addGuest(clean);
    setName('');
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base text-ink-700">Toca un nombre para sacarlo o sumarlo.</p>
        {party.everyone.length > 0 && (
          <Button variant="ghost" onClick={() => party.setAllPlaying(playing.size === 0)}>
            {playing.size === 0 ? 'Marcar a todos' : 'Desmarcar a todos'}
          </Button>
        )}
      </div>
      <ul className="flex flex-wrap gap-2">
        {party.everyone.map((p) => {
          const on = playing.has(p.id);
          return (
            <li key={p.id} className="flex items-center gap-1">
              <button type="button" aria-pressed={on} onClick={() => party.togglePlayer(p.id)} className={`${chipClasses(on)} ${on ? '' : 'opacity-70'}`}>
                {on && <span aria-hidden>✓ </span>}
                {p.name}
              </button>
              {guestIds.has(p.id) && (
                <button type="button" onClick={() => party.removeGuest(p.id)} aria-label={`Quitar a ${p.name}, invitado`} className="flex size-12 items-center justify-center rounded-xl text-ink-700 hover:bg-mist-200">
                  <X className="size-5" aria-hidden />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <form onSubmit={add} className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={30}
          aria-label="Nombre del invitado"
          placeholder="¿Falta alguien? Su nombre"
          autoComplete="off"
          className="min-h-12 min-w-0 flex-1 rounded-xl border-2 border-line bg-surface px-3 text-base text-ink-900"
        />
        <Button type="submit" variant="secondary" disabled={!name.trim()} icon={<UserPlus className="size-5" aria-hidden />}>
          Sumar
        </Button>
      </form>
    </div>
  );
}
