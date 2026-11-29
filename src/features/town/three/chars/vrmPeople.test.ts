// A car's driver is drawn at every moment (./vrmPeople.ts standInWhileBare; QA 2026-11-28, BUG-01 / 03 / 04): while
// their avatar loads, when it does not load, when it is taken off for somebody nearer, and when it is taken off. Anybody
// else is not drawn while their avatar is on its way (owner, 2026-11-26: no code body first, then the avatar).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Group } from 'three';
import { passerLook } from './looks';
import { avatarsSettled, bodyDrawn, dressWhenNear, RETRY_MS, standInWhileBare, TRIES, undressNow } from './vrmPeople';
import type { Character3D } from '../contracts';

// no file loads here (as offline); counted per person. (A real fetch of a relative URL is not possible in node, and
// three's FileLoader then keeps the url as "loading" for ever, so the files are not fetched at all.)
const wears = vi.hoisted(() => [] as string[]);
vi.mock('./vrmBody', () => ({ wearVrm: (ch: { id: string }) => (wears.push(ch.id), Promise.reject(new Error('offline'))) }));
vi.mock('./quatBody', () => ({ wearQuat: (ch: { id: string }) => (wears.push(ch.id), Promise.reject(new Error('offline'))) }));

let n = 0;
/** A character as the people's code sees one: a root with the code body ('pivot'), a look and an animator. */
function fake(): Character3D & { pivot: Group } {
  const root = new Group();
  const pivot = new Group();
  pivot.name = 'pivot';
  root.add(pivot);
  const id = `qa-${n++}`;
  return { id, root, pivot, animator: {}, look: passerLook(n), dispose() {} } as unknown as Character3D & { pivot: Group };
}

const settle = () => new Promise((r) => setTimeout(r, 400));

describe('a driver is never an empty seat', () => {
  it('while the avatar is on its way the driver sits in the code body; a walker is not drawn yet', () => {
    const driver = fake();
    standInWhileBare(driver);
    const walker = fake();
    dressWhenNear(driver, 1, 1);
    dressWhenNear(walker, 1, 1);
    expect(driver.pivot.visible).toBe(true);
    expect(bodyDrawn(driver)).toBe(true);
    expect(walker.pivot.visible).toBe(false);
    expect(bodyDrawn(walker)).toBe(false);
  });

  it('when the file does not load (here: there is no file at all), the driver is still at the wheel', async () => {
    const driver = fake();
    standInWhileBare(driver);
    dressWhenNear(driver, 0, 0);
    await settle();
    expect(driver.pivot.visible).toBe(true);
    expect(bodyDrawn(driver)).toBe(true);
  });

  it('taken off (the car parked, the classic look chosen), the code body is back', () => {
    const driver = fake();
    standInWhileBare(driver);
    driver.pivot.visible = false;
    undressNow(driver);
    expect(driver.pivot.visible).toBe(true);
  });

  it('with every avatar given out, the driver who gives theirs up for somebody nearer keeps a body', () => {
    const drivers = Array.from({ length: 30 }, () => {
      const d = fake();
      standInWhileBare(d);
      return d;
    });
    // far ones first, then near ones take their places
    drivers.forEach((d, i) => dressWhenNear(d, 17 - i * 0.5, 0));
    for (const d of drivers) expect(d.pivot.visible).toBe(true);
  });
});

// QA 2026-11-29, NEW-M5: one failed load (a network that dropped for a moment) no longer leaves somebody in the code
// body for the whole session: tried again after RETRY_MS × failures, at most TRIES times, never every frame, and the
// person stays drawn in the code body meanwhile.
describe('an avatar that did not load is tried again, a few times', () => {
  afterEach(() => vi.restoreAllMocks());

  it('waits, retries with the code body still shown, then gives up after TRIES', { timeout: 30_000 }, async () => {
    let clock = 1_000_000;
    vi.spyOn(performance, 'now').mockImplementation(() => clock);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const walker = fake();
    const tries = {
      get length() {
        return wears.filter((id) => id === walker.id).length;
      },
    };
    const ask = () => {
      // asked every frame, as the engine does
      for (let i = 0; i < 5; i++) dressWhenNear(walker, 1, 1);
    };
    ask();
    await vi.waitFor(() => expect(tries.length).toBe(1), { timeout: 8000 });
    expect(walker.pivot.visible).toBe(true);
    // asked again at once: nothing new is fetched
    clock += RETRY_MS - 1;
    ask();
    await settle();
    expect(tries.length).toBe(1);
    // the wait is over: one retry, during which the code body is still drawn and the town not held up
    clock += 2;
    ask();
    expect(walker.pivot.visible).toBe(true);
    expect(bodyDrawn(walker)).toBe(true);
    expect(avatarsSettled()).toBe(true);
    await vi.waitFor(() => expect(tries.length).toBe(2), { timeout: 8000 });
    // the second wait is twice as long
    clock += RETRY_MS * 2 - 10;
    ask();
    await settle();
    expect(tries.length).toBe(2);
    clock += 20;
    ask();
    await vi.waitFor(() => expect(tries.length).toBe(TRIES), { timeout: 8000 });
    // then never again this session
    clock += RETRY_MS * 100;
    ask();
    await settle();
    expect(tries.length).toBe(TRIES);
    expect(walker.pivot.visible).toBe(true);
    expect(bodyDrawn(walker)).toBe(true);
  });
});
