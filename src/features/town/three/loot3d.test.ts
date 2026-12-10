// The wardrobe's and the egg shop's pictures follow the people look (owner, 2026-12-10: "sao đang là anime3d mà hiện
// model cũ?"): with 'anime' the learner is their avatar, dressed in the picture's hat and outfit; while it loads nothing
// is drawn (never the body built in code); a file that does not load gives the code body back; 'classic' is as before.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, type Object3D, type Vector3 } from 'three';

const h = vi.hoisted(() => ({
  state: 'loading' as 'loading' | 'ready' | 'failed',
  person: null as unknown,
  codeMade: 0,
  painted: [] as Object3D[][],
  people: 'anime' as 'anime' | 'classic',
}));

vi.mock('../townUi', () => ({ getTownUi: () => ({ people: h.people }) }));

vi.mock('./chars/lootAvatar', () => ({
  lootAvatar: () => ({ state: h.state, person: h.state === 'ready' ? h.person : null }),
}));
vi.mock('./offscreen', async () => {
  const { PerspectiveCamera: Cam, Scene: Sc } = await import('three');
  const st = { scene: new Sc(), camera: new Cam(24, 1, 0.05, 50), tone: 'none' };
  return {
    charStudio: () => st,
    frame: () => {},
    frameBox: () => {},
    // what stood in the studio when the picture was taken
    paint: () => {
      h.painted.push([...st.scene.children]);
      return true;
    },
  };
});
vi.mock('./chars/person', () => ({
  TILE_SCALE: 0.4,
  createPerson: () => {
    h.codeMade++;
    return fakePerson('code');
  },
}));
vi.mock('./characters', () => ({ createPet: () => ({ root: new Group(), setHeading() {}, update() {}, dispose() {} }) }));

import { LootView, wornTop } from './loot3d';

const setTownUi = (ui: { people: 'anime' | 'classic' }) => void (h.people = ui.people);

interface Fake {
  root: Group;
  name: string;
  hatId: string | null;
  outfit: string | null;
  look: { scale: number };
  animator: { setLook: () => void };
  setHat: (id: string | null) => void;
  setOutfit: (c: string | null) => void;
  setHeading: () => void;
  update: () => void;
  headTop: (t: Vector3) => Vector3;
  dispose: () => void;
}

/** A person as loot3d sees one; its hat a box above the head (1.5 high, the head's top at 1.5). */
function fakePerson(name: string): Fake {
  const root = new Group();
  root.name = name;
  let hat: Mesh | null = null;
  const p: Fake = {
    root,
    name,
    hatId: null,
    outfit: null,
    look: { scale: 1 },
    animator: { setLook() {} },
    setHat(id) {
      p.hatId = id;
      hat?.removeFromParent();
      hat = null;
      if (!id) return;
      hat = new Mesh(new BoxGeometry(0.3, 0.2, 0.3), new MeshBasicMaterial());
      hat.position.y = 1.58;
      root.add(hat);
    },
    setOutfit(c) {
      p.outfit = c;
    },
    setHeading() {},
    update() {},
    headTop: (t) => t.set(0, 1.5, 0),
    dispose() {},
  };
  return p;
}

const canvas = () => ({ width: 128, height: 128 }) as HTMLCanvasElement;

beforeEach(() => {
  h.people = 'anime';
  h.state = 'loading';
  h.person = fakePerson('avatar');
  h.codeMade = 0;
  h.painted.length = 0;
});

describe('the learner in the wardrobe follows the people look', () => {
  it("'anime': while the avatar loads the picture waits, and the code-built body is never made", () => {
    setTownUi({ people: 'anime' });
    const view = new LootView({ kind: 'bust', hat: 'non-la' });
    expect(view.waiting()).toBe(true);
    expect(view.draw(canvas())).toBe(false);
    expect(h.painted).toHaveLength(0);
    expect(h.codeMade).toBe(0);
  });

  it("'anime': once there, the avatar is drawn wearing the picture's hat and outfit", () => {
    setTownUi({ people: 'anime' });
    h.state = 'ready';
    const view = new LootView({ kind: 'figure', hat: 'non-la', outfit: '#d94f4f' });
    expect(view.waiting()).toBe(false);
    expect(view.draw(canvas())).toBe(true);
    const avatar = h.person as Fake;
    expect(h.painted[0]).toContain(avatar.root);
    expect(avatar.hatId).toBe('non-la');
    expect(avatar.outfit).toBe('#d94f4f');
    expect(h.codeMade).toBe(0);
  });

  it("'anime': one avatar for every picture, each dressing it its own way (and the next picture's hat off again)", () => {
    setTownUi({ people: 'anime' });
    h.state = 'ready';
    const avatar = h.person as Fake;
    new LootView({ kind: 'bust', hat: 'non-la' }).draw(canvas());
    expect(avatar.hatId).toBe('non-la');
    new LootView({ kind: 'bust', hat: null, outfit: '#3a7bd5' }).draw(canvas());
    expect(avatar.hatId).toBe(null);
    expect(avatar.outfit).toBe('#3a7bd5');
    new LootView({ kind: 'figure' }).draw(canvas());
    // (no outfit picked: its own top back)
    expect(avatar.outfit).toBe(null);
    expect(h.painted.every((parts) => parts.includes(avatar.root))).toBe(true);
  });

  it("'anime': a view's dispose never frees the shared avatar", () => {
    setTownUi({ people: 'anime' });
    h.state = 'ready';
    const avatar = h.person as Fake;
    const off = vi.spyOn(avatar, 'dispose');
    const view = new LootView({ kind: 'bust', hat: 'non-la' });
    view.draw(canvas());
    view.dispose();
    expect(off).not.toHaveBeenCalled();
  });

  it("'anime': an avatar that did not load gives the code-built body back", () => {
    setTownUi({ people: 'anime' });
    h.state = 'failed';
    const view = new LootView({ kind: 'bust', hat: 'non-la' });
    expect(view.waiting()).toBe(false);
    expect(view.draw(canvas())).toBe(true);
    expect(h.codeMade).toBe(1);
    expect(h.painted[0].map((o) => o.name)).toEqual(['code']);
  });

  it("'classic': the code-built body, as before (the avatar is not asked for)", () => {
    setTownUi({ people: 'classic' });
    const view = new LootView({ kind: 'bust', hat: 'non-la' });
    expect(view.waiting()).toBe(false);
    expect(view.draw(canvas())).toBe(true);
    expect(h.codeMade).toBe(1);
    expect(h.painted[0].map((o) => o.name)).toEqual(['code']);
  });

  it('a pet alone never waits for the avatar', () => {
    setTownUi({ people: 'anime' });
    const view = new LootView({ kind: 'pet', pet: 'cat' });
    expect(view.waiting()).toBe(false);
    expect(view.draw(canvas())).toBe(true);
    expect(h.codeMade).toBe(0);
  });
});

describe('wornTop: the framing makes room for the hat', () => {
  it('the top of a hat above the head, the head alone without one', () => {
    const p = fakePerson('a');
    p.root.updateMatrixWorld(true);
    expect(wornTop(p.root, 1.5)).toBe(1.5);
    p.setHat('non-la');
    p.root.updateMatrixWorld(true);
    expect(wornTop(p.root, 1.5)).toBeCloseTo(1.68, 5);
  });

  it('what is hidden (the code body under the avatar) does not count', () => {
    const p = fakePerson('a');
    p.setHat('non-la');
    p.root.children[0].visible = false;
    p.root.updateMatrixWorld(true);
    expect(wornTop(p.root, 1.5)).toBe(1.5);
  });
});
