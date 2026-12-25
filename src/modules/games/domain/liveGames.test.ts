import { describe, expect, it } from 'vitest';
import { melodySeconds } from '@/shared/lib/melody';
import { CAROLS, HUM_TITLES } from './carols';
import { bestOf, LIVE_GAMES, type LiveGame, makeOrders, programMessage, shoppingList } from './liveGames';
import { PARTY_GAMES } from './Party';

const pick = (...ids: string[]) => ids.map((id) => LIVE_GAMES.find((g) => g.id === id)!) as LiveGame[];

describe('lista de materiales', () => {
  it('reutiliza los vasos y suma los globos, que se gastan', () => {
    const list = shoppingList(pick('globo-grua', 'desafio-globo'));
    expect(list.find((m) => m.id === 'vasos')?.quantity).toBe(20);
    expect(list.find((m) => m.id === 'globos')?.quantity).toBe(6);
  });

  it('el mensaje no pide nada si no hacen falta materiales', () => {
    expect(programMessage(pick('villancico'))).not.toContain('Necesitamos');
    expect(programMessage(pick('torre-vasos'))).toContain('• 20 vasos');
  });
});

describe('ganadores', () => {
  it('en carrera gana el menor tiempo entre quienes llegaron', () => {
    expect(bestOf({ a: 12.4, b: 9.1, c: undefined }, 'lowest')).toEqual(['b']);
  });
  it('por cantidad gana el mayor, con empates, y con cero no gana nadie', () => {
    expect(bestOf({ a: 5, b: 5, c: 2 }, 'highest')).toEqual(['a', 'b']);
    expect(bestOf({ a: 0, b: 0 }, 'highest')).toEqual([]);
  });
});

describe('órdenes del duelo', () => {
  it('da de 4 a 10, sin repetir dos seguidas', () => {
    for (let i = 0; i < 200; i++) {
      const orders = makeOrders();
      expect(orders.length).toBeGreaterThanOrEqual(4);
      expect(orders.length).toBeLessThanOrEqual(10);
      orders.forEach((o, k) => expect(o).not.toBe(orders[k - 1]));
    }
  });
});

describe('contenido', () => {
  it('los juegos tienen direcciones únicas, también frente a los de la app', () => {
    const ids = [...PARTY_GAMES, ...LIVE_GAMES].map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('los villancicos tienen notas válidas y alcanzan para la pista larga', () => {
    for (const c of CAROLS) {
      c.notes.forEach(([midi, beats]) => {
        expect(midi).toBeGreaterThan(50);
        expect(midi).toBeLessThan(100);
        expect(beats).toBeGreaterThan(0);
      });
      expect(melodySeconds(c.notes, c.bpm)).toBeGreaterThan(6);
    }
    expect(new Set(HUM_TITLES).size).toBe(HUM_TITLES.length);
  });
});
