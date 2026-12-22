import { describe, expect, it } from 'vitest';
import { DipFade } from '../engine/dipFade';
import { sceneRun } from './sceneRun';

/** A page's scene through the stage's own dip: who was put there. */
function page() {
  const fade = new DipFade();
  const run = sceneRun();
  const put: string[] = [];
  return {
    run,
    put,
    begin: (host: string, guests?: string[]) => {
      const scene = run.begin();
      fade.dip(() => {
        if (scene.on()) put.push(host, ...(scene.still(guests) ?? []));
      });
    },
    dark: () => {
      for (let t = 0; t < 2; t += 1 / 60) fade.step(1 / 60);
    },
  };
}

describe('a scene whose people come at the dark', () => {
  it('puts them there; closed on the way down, nobody', () => {
    const a = page();
    a.begin('cafe', ['shop']);
    a.dark();
    expect(a.put).toEqual(['cafe', 'shop']);
    const b = page();
    b.begin('cafe', ['shop']);
    b.run.end();
    b.dark();
    expect(b.put).toEqual([]);
  });

  it('closed and another begun before the dark: only the second one', () => {
    const p = page();
    p.begin('cafe', ['shop']);
    p.run.end();
    p.begin('clinic');
    p.dark();
    expect(p.put).toEqual(['clinic']);
  });

  it('somebody done before the dark is not put there; the next scene starts afresh', () => {
    const p = page();
    p.begin('cafe', ['shop']);
    p.run.leave('shop');
    p.dark();
    p.begin('cafe', ['shop']);
    p.dark();
    expect(p.put).toEqual(['cafe', 'cafe', 'shop']);
  });
});
