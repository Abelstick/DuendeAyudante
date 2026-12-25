import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LIVE_GAMES } from '../../domain/liveGames';
import { PARTY_GAMES } from '../../domain/Party';
import { readdirSync, readFileSync } from 'node:fs';
import { DEMOS, sceneMs } from './demos';
import { Room } from './stage';

const ids = [...PARTY_GAMES, ...LIVE_GAMES].map((g) => g.id);

describe('animaciones de los juegos', () => {
  it('cada juego tiene la suya, y no sobra ninguna', () => {
    expect(Object.keys(DEMOS).sort()).toEqual([...ids].sort());
  });

  it('cada escena tiene su narración grabada, y dice lo mismo que el texto', () => {
    const voice = new URL('./voice/', import.meta.url);
    const lines = Object.fromEntries(Object.entries(DEMOS).flatMap(([id, scenes]) => scenes.map((s, i) => [`${id}-${i + 1}`, s.text])));
    expect(JSON.parse(readFileSync(new URL('lines.json', voice), 'utf8'))).toEqual(lines);
    expect(readdirSync(voice).filter((f) => f.endsWith('.mp3')).sort()).toEqual(Object.keys(lines).map((k) => `${k}.mp3`).sort());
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
