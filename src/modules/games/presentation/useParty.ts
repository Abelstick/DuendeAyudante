import { useMemo } from 'react';
import { displayName, type Participant } from '@/modules/members/domain/Participant';
import { useParticipants } from '@/modules/members/presentation/hooks';
import { useLocalState } from '@/shared/lib/useSessionState';
import { toTitleCase } from '@/shared/validation/names';
import { addLatecomers, addPoints, EMPTY_PARTY, type Guest, makeTeams, type PartyState, type Player, playersWithoutTeam } from '../domain/Party';
import { secureRandom } from './random';

/** Nombre corto para jugar; si dos personas se llaman igual, va el nombre completo. */
function toPlayers(participants: Participant[], guests: Guest[]): Player[] {
  const short = (p: Participant) => toTitleCase(p.firstName);
  const times = new Map<string, number>();
  for (const p of participants) times.set(short(p), (times.get(short(p)) ?? 0) + 1);
  return [
    ...participants.map((p) => ({ id: p.id, name: times.get(short(p)) === 1 ? short(p) : toTitleCase(displayName(p)), familyId: p.familyId })),
    ...guests.map((g) => ({ id: g.id, name: g.name, familyId: null })),
  ];
}

/** Quiénes juegan, los equipos y el marcador. Se guarda solo en este teléfono, por cada Navidad. */
export function useParty(eventId: string) {
  const participants = useParticipants(eventId);
  const [party, setParty] = useLocalState<PartyState>(`${eventId}:fiesta`, EMPTY_PARTY);

  const everyone = useMemo(() => toPlayers(participants.data ?? [], party.guests), [participants.data, party.guests]);
  const players = useMemo(() => everyone.filter((p) => !party.absentIds.includes(p.id)), [everyone, party.absentIds]);

  return {
    loading: participants.isLoading,
    error: participants.error,
    everyone,
    /** Solo quienes están jugando. */
    players,
    guests: party.guests,
    teams: party.teams,
    withoutTeam: party.teams.length > 0 ? playersWithoutTeam(party.teams, players) : [],
    togglePlayer: (id: string) =>
      setParty((p) => ({ ...p, absentIds: p.absentIds.includes(id) ? p.absentIds.filter((x) => x !== id) : [...p.absentIds, id] })),
    setAllPlaying: (playing: boolean) => setParty((p) => ({ ...p, absentIds: playing ? [] : everyone.map((x) => x.id) })),
    addGuest: (name: string) => {
      const guest = { id: `invitado:${Date.now()}`, name };
      setParty((p) => ({ ...p, guests: [...p.guests, guest] }));
    },
    removeGuest: (id: string) =>
      setParty((p) => ({
        ...p,
        guests: p.guests.filter((g) => g.id !== id),
        teams: p.teams.map((t) => ({ ...t, memberIds: t.memberIds.filter((m) => m !== id) })),
      })),
    createTeams: (count: number) => {
      const teams = makeTeams(players, count, secureRandom);
      setParty((p) => ({ ...p, teams }));
    },
    addLatecomers: () => setParty((p) => ({ ...p, teams: addLatecomers(p.teams, players) })),
    addPoints: (teamId: string, delta: number) => setParty((p) => ({ ...p, teams: addPoints(p.teams, teamId, delta) })),
    resetScores: () => setParty((p) => ({ ...p, teams: p.teams.map((t) => ({ ...t, score: 0 })) })),
    removeTeams: () => setParty((p) => ({ ...p, teams: [] })),
  };
}

export type Party = ReturnType<typeof useParty>;
