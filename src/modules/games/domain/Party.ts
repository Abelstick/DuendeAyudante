/**
 * Lógica de los juegos que se juegan dentro de la app (sin red ni pantalla).
 * El estado vive en el teléfono que dirige el juego: no se guarda en la base.
 */
import { shuffle } from './Game';

export type PartyGameId = 'mimica' | 'trivia' | 'impostor' | 'bingo' | 'retos';

export interface PartyGame {
  id: PartyGameId;
  name: string;
  emoji: string;
  tagline: string;
  /** Cuántas personas y cuántos teléfonos hacen falta. */
  needs: string;
  how: string[];
}

export const PARTY_GAMES: PartyGame[] = [
  {
    id: 'mimica',
    name: 'Mímica navideña',
    emoji: '🎭',
    tagline: 'Actúa sin hablar y que tu equipo adivine antes de que acabe el tiempo.',
    needs: 'Desde 4 personas · 1 teléfono',
    how: ['Una persona toma el teléfono y ve una palabra en secreto.', 'La actúa sin hablar ni hacer sonidos.', 'Si su equipo adivina, toca «¡Adivinaron!» y sale otra palabra.'],
  },
  {
    id: 'trivia',
    name: 'Trivia de Navidad',
    emoji: '🧠',
    tagline: 'Preguntas para chicos y grandes. ¿Quién sabe más de la Navidad?',
    needs: 'Desde 2 personas · 1 teléfono',
    how: ['Alguien lee la pregunta en voz alta.', 'El equipo de turno elige una respuesta.', 'Cada acierto suma un punto.'],
  },
  {
    id: 'impostor',
    name: 'El impostor',
    emoji: '🕵️',
    tagline: 'Todos conocen la palabra secreta… menos uno. ¡Descúbranlo!',
    needs: 'Desde 3 personas · 1 teléfono',
    how: [
      'El teléfono pasa de mano en mano: cada quien ve su papel en secreto.',
      'Por turnos, cada uno dice una sola palabra relacionada, sin delatar el secreto.',
      'Al final, todos votan señalando a quien creen que es el impostor.',
    ],
  },
  {
    id: 'bingo',
    name: 'Bingo navideño',
    emoji: '🎄',
    tagline: 'Con dibujos en vez de números: hasta los más chiquitos pueden jugar.',
    needs: 'Desde 2 personas · 1 teléfono que canta y los demás con su cartilla',
    how: [
      'Un teléfono canta las figuras; los demás abren su cartilla en este mismo juego.',
      'Toca en tu cartilla cada figura que salga.',
      'Gana quien complete primero una línea de 4 o, si lo prefieren, toda la cartilla.',
    ],
  },
  {
    id: 'retos',
    name: 'Reto o pregunta',
    emoji: '🔥',
    tagline: 'La suerte elige a una persona: ¿cumple un reto o responde una pregunta?',
    needs: 'Desde 2 personas · 1 teléfono',
    how: ['La app elige a alguien; nadie repite hasta que pasen todos.', 'Esa persona escoge reto o pregunta.', 'Si no le gusta lo que salió, puede pedir otro.'],
  },
];

// ---------------------------------------------------------------- Jugadores y equipos

export interface Player {
  id: string;
  name: string;
  familyId: string | null;
}

export interface Guest {
  id: string;
  name: string;
}

export interface PartyTeam {
  id: string;
  name: string;
  emoji: string;
  memberIds: string[];
  score: number;
}

export interface PartyState {
  /** Quiénes no están jugando hoy. */
  absentIds: string[];
  /** Personas que no están en la lista de la Navidad (vecinos, visitas). */
  guests: Guest[];
  teams: PartyTeam[];
}

export const EMPTY_PARTY: PartyState = { absentIds: [], guests: [], teams: [] };

export const TEAM_IDENTITIES = [
  { name: 'Los Renos', emoji: '🦌' },
  { name: 'Los Duendes', emoji: '🧝' },
  { name: 'Los Pingüinos', emoji: '🐧' },
  { name: 'Las Estrellas', emoji: '⭐' },
  { name: 'Los Muñecos de Nieve', emoji: '⛄' },
  { name: 'Las Campanas', emoji: '🔔' },
];

export const MAX_TEAMS = TEAM_IDENTITIES.length;

/**
 * Equipos parejos y con las familias mezcladas: se reparte familia por familia, como
 * cartas. Así los tamaños difieren a lo más en 1 y cada familia queda repartida igual.
 */
export function makeTeams(players: Player[], count: number, random: () => number = Math.random): PartyTeam[] {
  const n = Math.max(2, Math.min(count, MAX_TEAMS, players.length));
  if (players.length < 2) return [];
  const byFamily = new Map<string, Player[]>();
  for (const p of players) {
    // Sin familia: cada quien cuenta por separado
    const key = p.familyId ?? `solo:${p.id}`;
    byFamily.set(key, [...(byFamily.get(key) ?? []), p]);
  }
  const dealt = shuffle([...byFamily.values()], random).flatMap((family) => shuffle(family, random));
  return TEAM_IDENTITIES.slice(0, n).map((identity, i) => ({
    id: String(i),
    ...identity,
    memberIds: dealt.filter((_, k) => k % n === i).map((p) => p.id),
    score: 0,
  }));
}

/** Quienes juegan y todavía no tienen equipo (llegaron tarde). */
export function playersWithoutTeam(teams: PartyTeam[], players: Player[]): Player[] {
  const assigned = new Set(teams.flatMap((t) => t.memberIds));
  return players.filter((p) => !assigned.has(p.id));
}

/** Suma a los que llegaron tarde al equipo con menos gente presente, sin tocar los puntos. */
export function addLatecomers(teams: PartyTeam[], players: Player[]): PartyTeam[] {
  const present = new Set(players.map((p) => p.id));
  const next = teams.map((t) => ({ ...t, memberIds: [...t.memberIds] }));
  const size = (t: PartyTeam) => t.memberIds.filter((id) => present.has(id)).length;
  for (const p of playersWithoutTeam(teams, players)) {
    const smallest = next.reduce<PartyTeam | null>((min, t) => (min && size(min) <= size(t) ? min : t), null);
    smallest?.memberIds.push(p.id);
  }
  return next;
}

/** Cambia los puntos de un equipo (nunca baja de 0). */
export function addPoints(teams: PartyTeam[], teamId: string, delta: number): PartyTeam[] {
  return teams.map((t) => (t.id === teamId ? { ...t, score: Math.max(0, t.score + delta) } : t));
}

/** Equipos que van ganando (varios si hay empate; ninguno si nadie tiene puntos). */
export function leaders(teams: PartyTeam[]): PartyTeam[] {
  const best = Math.max(0, ...teams.map((t) => t.score));
  return best === 0 ? [] : teams.filter((t) => t.score === best);
}

// ---------------------------------------------------------------- Mazos sin repetir

/**
 * Baraja dejando primero lo que todavía no salió: así no se repiten palabras ni
 * preguntas entre partidas hasta que se acaben.
 */
export function freshDeck<T>(items: readonly T[], keyOf: (item: T) => string, used: readonly string[], random: () => number = Math.random): T[] {
  const seen = new Set(used);
  const fresh = items.filter((i) => !seen.has(keyOf(i)));
  const old = items.filter((i) => seen.has(keyOf(i)));
  return [...shuffle(fresh, random), ...shuffle(old, random)];
}

/** Anota lo que ya salió. Lo más reciente va al final y se olvida lo más antiguo. */
export function rememberUsed(used: readonly string[], keys: readonly string[], max = 400): string[] {
  const now = new Set(keys);
  return [...used.filter((k) => !now.has(k)), ...now].slice(-max);
}

// ---------------------------------------------------------------- El impostor

export interface ImpostorRound {
  word: string;
  category: string;
  /** Orden en que pasa el teléfono. */
  order: Player[];
  impostorIds: string[];
  /** Quien da la primera pista. */
  starter: Player;
}

/** Con 2 impostores hacen falta más personas para que se pueda jugar. */
export const maxImpostors = (players: number) => (players >= 6 ? 2 : 1);

export function dealImpostor(players: Player[], secret: { word: string; category: string }, impostors: number, random: () => number = Math.random): ImpostorRound | null {
  if (players.length < 3) return null;
  const count = Math.max(1, Math.min(impostors, maxImpostors(players.length)));
  const order = shuffle(players, random);
  return {
    ...secret,
    order,
    impostorIds: shuffle(players, random)
      .slice(0, count)
      .map((p) => p.id),
    starter: shuffle(players, random)[0]!,
  };
}

// ---------------------------------------------------------------- Bingo

export const BINGO_SIDE = 4;

/** Filas, columnas y las dos diagonales, como posiciones de la cartilla. */
const BINGO_LINES: number[][] = (() => {
  const side = Array.from({ length: BINGO_SIDE }, (_, i) => i);
  return [
    ...side.map((r) => side.map((c) => r * BINGO_SIDE + c)),
    ...side.map((c) => side.map((r) => r * BINGO_SIDE + c)),
    side.map((i) => i * BINGO_SIDE + i),
    side.map((i) => i * BINGO_SIDE + (BINGO_SIDE - 1 - i)),
  ];
})();

export function makeBingoCard(symbolIds: readonly string[], random: () => number = Math.random): string[] {
  return shuffle(symbolIds, random).slice(0, BINGO_SIDE * BINGO_SIDE);
}

export interface BingoResult {
  /** Posiciones que forman parte de una línea completa. */
  winning: Set<number>;
  hasLine: boolean;
  isFull: boolean;
}

export function checkBingo(card: readonly string[], marked: readonly string[]): BingoResult {
  const set = new Set(marked);
  const done = BINGO_LINES.filter((line) => line.every((i) => card[i] !== undefined && set.has(card[i])));
  return { winning: new Set(done.flat()), hasLine: done.length > 0, isFull: card.length > 0 && card.every((id) => set.has(id)) };
}
