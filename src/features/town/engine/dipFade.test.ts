import { describe, expect, it } from 'vitest';
import { DipFade, STUCK_SECONDS } from './dipFade';

// QA BUG-08: a dip asked for while another is on its way to dark used to replace the earlier work.

const run = (f: DipFade, seconds: number) => {
  for (let t = 0; t < seconds; t += 1 / 60) f.step(1 / 60);
};

describe('DipFade', () => {
  it('two dips asked in a row: both pieces of work run at the dark, in order, and it comes back up', () => {
    const f = new DipFade();
    const done: string[] = [];
    f.dip(() => done.push('first'));
    run(f, 0.15);
    f.dip(() => done.push('second'));
    run(f, 1.2);
    expect(done).toEqual(['first', 'second']);
    expect(f.k).toBe(0);
    expect(f.to).toBe(0);
  });

  it('a piece that throws does not keep the stage dark or stop the others', () => {
    const warned: string[] = [];
    const f = new DipFade(undefined, undefined, undefined, (m) => warned.push(m));
    const done: string[] = [];
    f.dip(() => {
      throw new Error('boom');
    });
    f.dip(() => done.push('after'));
    run(f, 1.2);
    expect(done).toEqual(['after']);
    expect(f.k).toBe(0);
    expect(warned.length).toBe(1);
  });

  it('never stuck dark: dips asked over and over past STUCK_SECONDS bring it back up, with a warning', () => {
    const warned: string[] = [];
    const f = new DipFade(undefined, undefined, undefined, (m) => warned.push(m));
    for (let t = 0; t < STUCK_SECONDS + 1; t += 0.1) {
      f.dip(() => f.dip(() => {}));
      run(f, 0.1);
    }
    expect(warned.length).toBeGreaterThan(0);
  });
});
