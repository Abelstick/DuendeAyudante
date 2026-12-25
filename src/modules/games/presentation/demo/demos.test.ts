import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LIVE_GAMES } from '../../domain/liveGames';
import { PARTY_GAMES } from '../../domain/Party';
import { DEMOS, sceneMs } from './demos';
import { Room } from './stage';

const ids = [...PARTY_GAMES, ...LIVE_GAMES].map((g) => g.id);

describe('animaciones de los juegos', () => {
  it('cada juego tiene la suya, y no sobra ninguna', () => {
    expect(Object.keys(DEMOS).sort()).toEqual([...ids].sort());
  });

  it.each(ids)('%s se dibuja completa, sin medidas rotas', (id) => {
    for (const scene of DEMOS[id]!) {
      for (let t = 0; t <= 1; t += 0.05) {
        const svg = renderToStaticMarkup(createElement(Room, null, scene.draw(t)));
        expect(svg).not.toMatch(/NaN|undefined|Infinity/);
      }
      expect(renderToStaticMarkup(createElement(Room, null, scene.draw(1)))).not.toMatch(/NaN|undefined|Infinity/);
      expect(sceneMs(scene)).toBeLessThan(9000);
    }
  });
});
