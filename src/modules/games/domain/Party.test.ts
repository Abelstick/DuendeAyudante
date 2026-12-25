import { describe, expect, it } from 'vitest';
import {
  addLatecomers,
  addPoints,
  checkBingo,
  dealImpostor,
  freshDeck,
  leaders,
  makeBingoCard,
  makeTeams,
  type PartyTeam,
  type Player,
  playersWithoutTeam,
  rememberUsed,
} from './Party';
import { BINGO_SYMBOLS, DARES, IMPOSTOR_PACKS, MIME_PACKS, QUESTIONS, TRIVIA } from './partyContent';

const player = (id: string, familyId: string | null = null): Player => ({ id, name: id, familyId });
const team = (id: string, memberIds: string[], score = 0): PartyTeam => ({ id, name: id, emoji: '', memberIds, score });

describe('equipos', () => {
  it('reparte a todos una sola vez, parejos y con cada familia mezclada', () => {
    const players = [
      ...['a1', 'a2', 'a3', 'a4', 'a5'].map((p) => player(p, 'A')),
      ...['b1', 'b2', 'b3'].map((p) => player(p, 'B')),
      player('x'),
    ];
    for (let round = 0; round < 50; round++) {
      const teams = makeTeams(players, 2);
      expect(teams.flatMap((t) => t.memberIds).sort()).toEqual(players.map((p) => p.id).sort());
      const spread = (count: (t: PartyTeam) => number) => Math.abs(count(teams[0]!) - count(teams[1]!));
      expect(spread((t) => t.memberIds.length)).toBeLessThanOrEqual(1);
      expect(spread((t) => t.memberIds.filter((m) => m.startsWith('a')).length)).toBeLessThanOrEqual(1);
      expect(spread((t) => t.memberIds.filter((m) => m.startsWith('b')).length)).toBeLessThanOrEqual(1);
    }
  });

  it('nunca deja equipos vacíos ni arma equipos con una sola persona en total', () => {
    expect(makeTeams([player('a'), player('b'), player('c')], 6)).toHaveLength(3);
    expect(makeTeams([player('a')], 2)).toEqual([]);
  });

  it('suma a los que llegan tarde al equipo con menos gente presente y conserva los puntos', () => {
    const teams = [team('0', ['a', 'b'], 4), team('1', ['c', 'se-fue'], 2)];
    const present = ['a', 'b', 'c', 'nuevo'].map((id) => player(id));
    expect(playersWithoutTeam(teams, present).map((p) => p.id)).toEqual(['nuevo']);
    const next = addLatecomers(teams, present);
    expect(next[1]!.memberIds).toContain('nuevo');
    expect(next.map((t) => t.score)).toEqual([4, 2]);
  });

  it('los puntos no bajan de 0 y reconoce los empates', () => {
    const teams = [team('0', [], 1), team('1', [], 0)];
    expect(addPoints(teams, '1', -3)[1]!.score).toBe(0);
    expect(leaders(addPoints(teams, '1', 1)).map((t) => t.id)).toEqual(['0', '1']);
    expect(leaders([team('0', [])])).toEqual([]);
  });
});

describe('mazos', () => {
  it('primero sale lo que no se ha visto', () => {
    const deck = freshDeck(['a', 'b', 'c', 'd'], (x) => x, ['a', 'c']);
    expect(deck.slice(0, 2).sort()).toEqual(['b', 'd']);
    expect(deck.slice(2).sort()).toEqual(['a', 'c']);
  });

  it('recuerda sin duplicar y olvida lo más antiguo', () => {
    expect(rememberUsed(['a', 'b'], ['a', 'c'])).toEqual(['b', 'a', 'c']);
    expect(rememberUsed(['a', 'b'], ['c'], 2)).toEqual(['b', 'c']);
  });
});

describe('el impostor', () => {
  const secret = { word: 'Reno', category: 'Navidad' };

  it('necesita 3 personas; el segundo impostor, 6', () => {
    const people = (n: number) => Array.from({ length: n }, (_, i) => player(`p${i}`));
    expect(dealImpostor(people(2), secret, 1)).toBeNull();
    expect(dealImpostor(people(5), secret, 2)!.impostorIds).toHaveLength(1);
    const round = dealImpostor(people(6), secret, 2)!;
    expect(new Set(round.impostorIds).size).toBe(2);
    expect(round.order).toHaveLength(6);
  });
});

describe('bingo', () => {
  const card = Array.from({ length: 16 }, (_, i) => `s${i}`);

  it('la cartilla tiene 16 figuras distintas', () => {
    expect(new Set(makeBingoCard(BINGO_SYMBOLS.map((s) => s.id))).size).toBe(16);
  });

  it.each([
    ['fila', [4, 5, 6, 7]],
    ['columna', [1, 5, 9, 13]],
    ['diagonal', [0, 5, 10, 15]],
    ['otra diagonal', [3, 6, 9, 12]],
  ])('reconoce una %s', (_, line) => {
    const result = checkBingo(card, line.map((i) => `s${i}`));
    expect(result.hasLine).toBe(true);
    expect(result.isFull).toBe(false);
    expect([...result.winning].sort((a, b) => a - b)).toEqual(line);
  });

  it('cuatro sueltas no son línea; todas son cartilla llena', () => {
    expect(checkBingo(card, ['s0', 's1', 's2', 's4']).hasLine).toBe(false);
    expect(checkBingo(card, card).isFull).toBe(true);
  });
});

describe('contenido', () => {
  it('no tiene repetidos (las claves deben ser únicas)', () => {
    const unique = (list: string[]) => expect(new Set(list).size).toBe(list.length);
    unique(BINGO_SYMBOLS.map((s) => s.id));
    unique(BINGO_SYMBOLS.map((s) => s.emoji));
    unique(TRIVIA.map((q) => q.question));
    unique(DARES);
    unique(QUESTIONS);
    [...MIME_PACKS, ...IMPOSTOR_PACKS].forEach((p) => unique(p.words));
    TRIVIA.forEach((q) => unique([q.answer, ...q.wrong]));
  });
});
