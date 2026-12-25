import { type ReactNode, useState } from 'react';
import { chipClasses } from '@/shared/ui/Tabs';
import { Card, Pill } from '@/shared/ui/Card';
import type { Party } from '../useParty';
import { PlayerPicker } from '../TeamsTab';

interface ChoiceProps<T> {
  label: string;
  options: { value: T; label: ReactNode }[];
  isOn: (value: T) => boolean;
  onPick: (value: T) => void;
}

/** Opciones tipo ficha, de una o varias elecciones según `isOn`. */
export function Choices<T extends string | number>({ label, options, isOn, onPick }: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend className="mb-2 text-lg font-extrabold text-heading">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={isOn(o.value)} onClick={() => onPick(o.value)} className={chipClasses(isOn(o.value))}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** «¿Quiénes juegan?» dentro de un juego: empieza abierto solo si falta gente. */
export function WhoPlays({ party, min }: { party: Party; min: number }) {
  const [open, setOpen] = useState(party.players.length < min);
  return (
    <Card>
      <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary className="min-h-12 content-center text-lg font-extrabold text-heading">
          ¿Quiénes juegan? <Pill tone="brand">{party.players.length}</Pill>
        </summary>
        <div className="pt-3">
          <PlayerPicker party={party} />
        </div>
      </details>
    </Card>
  );
}

/** Mensaje grande al centro, para leer entre todos desde lejos. */
export function BigText({ eyebrow, children }: { eyebrow?: string; children: ReactNode }) {
  return (
    <div className="text-center">
      {eyebrow && <p className="eyebrow text-base text-ink-500">{eyebrow}</p>}
      <p className="font-display mt-1 text-4xl font-extrabold leading-tight text-heading wrap-break-word sm:text-5xl">{children}</p>
    </div>
  );
}
