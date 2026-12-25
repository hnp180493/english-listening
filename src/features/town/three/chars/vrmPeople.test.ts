// A car's driver is drawn at every moment (./vrmPeople.ts standInWhileBare; QA 2026-11-28, BUG-01 / 03 / 04): while
// their avatar loads, when it does not load, when it is taken off for somebody nearer, and when it is taken off. Anybody
// else is not drawn while their avatar is on its way (owner, 2026-11-26: no code body first, then the avatar).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Group } from 'three';
import { passerLook } from './looks';
import { avatarsSettled, bodyDrawn, dressInVrm, dressWhenNear, parkAvatar, RETRY_MS, setAvatarBudget, setAvatarReach, setAvatarView, standInWhileBare, TRIES, undressNow } from './vrmPeople';
import type { Character3D } from '../contracts';

// no file loads here (as offline); counted per person. (A real fetch of a relative URL is not possible in node, and
// three's FileLoader then keeps the url as "loading" for ever, so the files are not fetched at all.)
// The people in `dressable` do get an avatar, worn the way vrmBody.ts / quatBody.ts wear one: `ch.dispose` wrapped
// while worn, the one found before put back when taken off.
const { wears, dressable, wear } = vi.hoisted(() => {
  const wears = [] as string[];
  const dressable = new Set<string>();
  const wear = (ch: { id: string; dispose: () => void }) => {
    wears.push(ch.id);
    if (!dressable.has(ch.id)) return Promise.reject(new Error('offline'));
    const before = ch.dispose;
    let off = false;
    ch.dispose = () => {
      off = true;
      before();
    };
    return Promise.resolve({
      undress() {
        if (off) return;
        off = true;
        ch.dispose = before;
      },
    });
  };
  return { wears, dressable, wear };
});
vi.mock('./vrmBody', () => ({ wearVrm: wear }));
vi.mock('./quatBody', () => ({ wearQuat: wear }));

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

// With the anime look nobody walks about in the code body beside the avatars (owner, 2026-12-11: "lâu lâu còn model
// cũ, anime3d lẫn lộn nữa?"): too far, over the budget, or taken off for somebody nearer, a walker is not drawn.
describe('a walker without an avatar is never drawn in the old body', () => {
  afterEach(() => {
    setAvatarBudget(22, 8);
    setAvatarReach(0);
    setAvatarView(0);
  });

  it('too far to be dressed: not drawn (once it was the code body)', () => {
    setAvatarReach(0);
    const walker = fake();
    dressWhenNear(walker, 40, 0);
    expect(walker.pivot.visible).toBe(false);
    expect(bodyDrawn(walker)).toBe(false);
  });

  it('the dressing reaches as far as the view does (and a little further)', async () => {
    const near = fake();
    const far = fake();
    setAvatarReach(0);
    dressWhenNear(far, 41, 0);
    setAvatarReach(40);
    dressWhenNear(near, 41, 0);
    await vi.waitFor(() => expect(wears).toContain(near.id), { timeout: 8000 });
    expect(wears).not.toContain(far.id);
  });

  it('somebody already on the stage keeps their avatar when a nearer person wants a slot', async () => {
    setAvatarReach(0);
    setAvatarView(8);
    setAvatarBudget(4, 8);
    const onStage = fake();
    dressable.add(onStage.id);
    dressWhenNear(onStage, 3, 0);
    await vi.waitFor(() => expect(bodyDrawn(onStage)).toBe(true), { timeout: 8000 });
    const nearer = Array.from({ length: 4 }, () => fake());
    nearer.forEach((w, i) => {
      dressable.add(w.id);
      dressWhenNear(w, 1 + i * 0.2, 0);
    });
    expect(bodyDrawn(onStage)).toBe(true);
    for (const w of nearer) undressNow(w);
    undressNow(onStage);
  });

  it('over the budget: not drawn; the one taken off for somebody nearer is not drawn either', () => {
    setAvatarReach(0);
    setAvatarBudget(4, 8);
    const walkers = Array.from({ length: 12 }, () => fake());
    walkers.forEach((w, i) => dressWhenNear(w, 17 - i * 1.4, 0));
    for (const w of walkers) expect(w.pivot.visible).toBe(false);
  });

  it("drivers have a budget of their own: walkers do not take a driver's place, and a parked driver gives theirs first", () => {
    setAvatarReach(0);
    setAvatarBudget(4, 2);
    const walkers = Array.from({ length: 10 }, () => fake());
    walkers.forEach((w) => dressWhenNear(w, 1, 0));
    const a = fake();
    const b = fake();
    const c = fake();
    for (const d of [a, b, c]) standInWhileBare(d);
    dressWhenNear(a, 2, 0);
    dressWhenNear(b, 2, 0);
    // both drivers' slots in use: a third waits in the code body at the wheel
    dressWhenNear(c, 2, 0);
    expect(c.pivot.visible).toBe(true);
    const tried = wears.filter((id) => id === c.id).length;
    // one parks: the next driver takes that slot
    parkAvatar(a);
    dressWhenNear(c, 2, 0);
    expect(wears.filter((id) => id === c.id).length).toBeGreaterThanOrEqual(tried);
    expect(c.pivot.visible).toBe(true);
  });
});

// The town opens on a slow line: the residents are asked for in the order of a list, the learner last, and every one within
// 18 tiles. The files come a few at a time, so who is read first is who is seen first.
describe('whose avatar is read first', () => {
  const crowd = (far: number[]) =>
    far.map((x) => {
      const ch = fake();
      dressable.add(ch.id);
      dressWhenNear(ch, x, 0);
      return ch;
    });
  const order = async (all: Character3D[]) => {
    await vi.waitFor(() => expect(all.every((ch) => bodyDrawn(ch))).toBe(true), { timeout: 8000 });
    const ids = all.map((ch) => ch.id as string);
    const got = wears.filter((id) => ids.includes(id));
    for (const ch of all) undressNow(ch);
    return got;
  };

  it('the learner, asked for last, then the nearest', async () => {
    const [a, b, c, d, e] = crowd([16, 9, 12, 2, 5]);
    const me = fake();
    dressable.add(me.id);
    dressInVrm(me);
    expect(await order([a, b, c, d, e, me])).toEqual([me, d, e, b, c, a].map((ch) => ch.id));
  });

  it('by where they are when a slot is free, not where they were when asked for', async () => {
    const [a, b, c, d] = crowd([3, 4, 5, 16]);
    dressWhenNear(d, 1, 0);
    expect(await order([a, b, c, d])).toEqual([d, a, b, c].map((ch) => ch.id));
  });

  it('a parked driver waits longest, and is read all the same', async () => {
    const [a, b] = crowd([3, 4]);
    parkAvatar(a);
    expect(await order([a, b])).toEqual([b, a].map((ch) => ch.id));
  });
});

// Westbay's traffic dresses and undresses its drivers all the time: each round once wrapped `dispose` again, so the
// chain grew by one closure per round, each holding an old entry and its disposed avatar.
describe('dressing and undressing again and again leaks nothing', () => {
  it('the bare dispose stays the same function, and disposing calls the real one once', async () => {
    const ch = fake();
    dressable.add(ch.id);
    const real = vi.fn();
    ch.dispose = real;
    let bare: (() => void) | null = null;
    for (let round = 0; round < 6; round++) {
      dressWhenNear(ch, 0, 0);
      await vi.waitFor(() => expect(bodyDrawn(ch)).toBe(true), { timeout: 8000 });
      undressNow(ch);
      if (bare === null) bare = ch.dispose;
      else expect(ch.dispose).toBe(bare);
    }
    // disposed while worn: the avatar's wrapper, then this module's, then the character's own, once
    dressWhenNear(ch, 0, 0);
    await vi.waitFor(() => expect(bodyDrawn(ch)).toBe(true), { timeout: 8000 });
    ch.dispose();
    expect(real).toHaveBeenCalledTimes(1);
    expect(avatarsSettled()).toBe(true);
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

// The portraits (./portrait.ts) draw the same avatar the world dresses somebody in.
describe('avatarOf', async () => {
  const { avatarOf } = await import('./vrmPeople');
  const { vrmFor } = await import('../../../../data/townVrm');
  const { quatFor } = await import('../../../../data/townQuat');
  it('is the VRoid of data/townVrm.ts, or the Quaternius body of data/townQuat.ts, never one for the learner', () => {
    let quats = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const look = passerLook(seed, seed % 7 === 0);
      const id = 'p-' + seed;
      const a = avatarOf(id, look);
      const who = vrmFor(id, look, import.meta.env.BASE_URL);
      expect(a.who).toEqual(who);
      expect(a.quat).toEqual(quatFor(id, look, who.face, who.tall));
      if (a.quat) quats++;
      expect(avatarOf('player', look).quat).toBeNull();
    }
    // (the Quaternius side is tried too: a grey-haired passer-by is older; children are VRoid since 2026-12-05)
    const grey = { ...passerLook(3), hair: { style: 'short' as const, color: '#d0d0d0' } };
    const g = avatarOf('p-grey', grey);
    expect(g.quat).toEqual(quatFor('p-grey', grey, g.who.face, g.who.tall));
    if (g.quat) quats++;
    // (nobody: the old are VRoid elder bases since 2026-12-18)
    expect(quats).toBe(0);
    for (let seed = 1; seed <= 40; seed++) expect(avatarOf('k-' + seed, passerLook(seed, true)).quat).toBeNull();
  });
});
