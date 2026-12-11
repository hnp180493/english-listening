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
  it('stays dark while what the dark made gets ready, at most as long as asked', async () => {
    const f = new DipFade();
    let ready!: () => void;
    f.dip(() => f.waitFor(new Promise<void>((r) => (ready = r)), 1));
    run(f, 0.5);
    expect(f.k).toBe(1);
    run(f, 0.6);
    // (still compiling: held dark past the usual hold)
    expect(f.k).toBe(1);
    ready();
    await Promise.resolve();
    run(f, 1);
    expect(f.k).toBe(0);
    // never longer than asked when it does not settle
    const g = new DipFade();
    g.dip(() => g.waitFor(new Promise<void>(() => {}), 1));
    run(g, 0.5);
    run(g, 0.8);
    expect(g.k).toBe(1);
    run(g, 1.2);
    expect(g.k).toBe(0);
    // outside a dip it does nothing
    const h = new DipFade();
    h.waitFor(new Promise<void>(() => {}), 1);
    run(h, 0.1);
    expect(h.k).toBe(0);
  });
});
