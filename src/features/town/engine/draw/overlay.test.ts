import { describe, expect, it } from 'vitest';
import { layoutTags, placeTags, TAG_DRIFT, type TagBox, type TagItem, type TagMotion } from './overlay';

const tag = (x: number, y: number, w = 50, above = 0, alt?: number): TagBox => ({ x, y, w, h: 21, above, alt });
const area = { x0: 0, y0: 0, x1: 400, y1: 400 };
const overlap = (a: TagBox, b: TagBox) =>
  Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y - a.h - a.above < b.y && b.y - b.h - b.above < a.y;

describe('placeTags', () => {
  it('no tag covers another; the first ones keep their place', () => {
    const tags = [tag(200, 200, 60, 28), tag(205, 205), tag(210, 190), tag(100, 300)];
    placeTags(tags, area);
    expect(tags[0]).toMatchObject({ x: 200, y: 200 });
    expect(tags[3]).toMatchObject({ x: 100, y: 300 });
    const shown = tags.filter((t) => !t.hidden);
    for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) expect(overlap(shown[i], shown[j]), `${i} ${j}`).toBe(false);
  });

  it('every tag stays inside the free part of the stage', () => {
    const tags = [tag(-40, 10, 80, 28), tag(460, 500), tag(390, 2)];
    placeTags(tags, { x0: 10, y0: 50, x1: 340, y1: 380 });
    for (const t of tags) {
      expect(t.x - t.w / 2).toBeGreaterThanOrEqual(10);
      expect(t.x + t.w / 2).toBeLessThanOrEqual(340);
      expect(t.y - t.h - t.above).toBeGreaterThanOrEqual(50);
      expect(t.y).toBeLessThanOrEqual(380);
    }
  });

  it('a tag never ends up over somebody else: under its own feet, or not shown', () => {
    // the player's tag right beside a resident's: pushed up it would sit over the resident's head
    const tags = [tag(200, 200, 60, 28), tag(210, 204, 40, 0, 260), tag(190, 202, 40)];
    placeTags(tags, area);
    expect(tags[0]).toMatchObject({ x: 200, y: 200 });
    expect(tags[1]).toMatchObject({ y: 260, below: true });
    expect(tags[2].hidden).toBe(true);
    const shown = tags.filter((t) => !t.hidden);
    for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) expect(overlap(shown[i], shown[j]), `${i} ${j}`).toBe(false);
  });

  it('with no room over the head, the tag goes under the feet without its marker', () => {
    const [t] = placeTags([tag(200, 30, 50, 28, 120)], { x0: 0, y0: 60, x1: 400, y1: 400 });
    expect(t).toMatchObject({ y: 120, above: 0, below: true });
  });
});

describe('layoutTags', () => {
  const item = (key: string, rank: number, depth: number, box: TagBox): TagItem => ({ key, rank, depth, box });
  const big = { x0: 0, y0: 0, x1: 800, y1: 600 };
  // Leo speaking in front (his tag carries the talk bubble: 39 px over it), Sam a step behind him: Sam's head, and so
  // his tag, a little higher on the screen and almost at the same x (the owner's screenshot, 2026-12-07)
  const scene = () => [item('r:sam', 2, 9.4, tag(305, 228, 48, 0, 330)), item('r:leo', -1, 8.6, tag(300, 236, 46, 39, 300))];
  const frame = (motion: Map<string, TagMotion>, dt = 1 / 60) => {
    const items = scene();
    layoutTags(items, big, motion, dt, false);
    return Object.fromEntries(items.map((i) => [i.key, i]));
  };

  it('two tags that would overlap end up apart, the speaker kept in place', () => {
    const motion = new Map<string, TagMotion>();
    let f = frame(motion);
    for (let i = 0; i < 90; i++) f = frame(motion);
    expect(f['r:leo'].box).toMatchObject({ x: 300, y: 236 });
    expect(f['r:sam'].box.hidden).not.toBe(true);
    expect(overlap(f['r:leo'].box, f['r:sam'].box)).toBe(false);
  });

  it('the speaker wins even when somebody else is nearer the camera', () => {
    const motion = new Map<string, TagMotion>();
    const items = [item('r:near', 0, 3, tag(300, 236, 48, 28)), item('r:speaker', -1, 12, tag(304, 238, 46, 39, 320))];
    for (let i = 0; i < 60; i++) {
      items[0].box = tag(300, 236, 48, 28, 330);
      items[1].box = tag(304, 238, 46, 39, 320);
      layoutTags(items, big, motion, 1 / 60, false);
    }
    expect(items[1].box).toMatchObject({ x: 304, y: 238 });
    expect(items[1].box.below).toBeUndefined();
    expect(overlap(items[0].box, items[1].box)).toBe(false);
  });

  it('within a rank the nearer one keeps its place; the speaker is drawn last (on top)', () => {
    const motion = new Map<string, TagMotion>();
    const items = [item('far', 2, 14, tag(300, 230, 50, 0, 330)), item('near', 2, 6, tag(306, 236, 50))];
    const drawn = layoutTags(items, big, motion, 1, true);
    expect(items[1].box).toMatchObject({ x: 306, y: 236 });
    expect(drawn.map((i) => i.key)).toEqual(['far', 'near']);
  });

  it('tags far apart are left alone, fully shown', () => {
    const motion = new Map<string, TagMotion>();
    const items = [item('a', 1, 5, tag(100, 200, 50, 28)), item('b', 2, 9, tag(500, 210, 50))];
    for (let i = 0; i < 5; i++) {
      items[0].box = tag(100, 200, 50, 28);
      items[1].box = tag(500, 210, 50);
      layoutTags(items, big, motion, 1 / 60, true);
    }
    expect(items[0].box).toMatchObject({ x: 100, y: 200 });
    expect(items[1].box).toMatchObject({ x: 500, y: 210 });
    expect(items.map((i) => i.alpha)).toEqual([1, 1]);
  });

  it('glides to its new place instead of jumping, then holds still frame after frame', () => {
    const motion = new Map<string, TagMotion>();
    // first seen apart, then Sam steps up beside Leo, his tag just over the edge of Leo's: it is nudged up over a few
    // frames, never in one jump
    const pair = (samX: number) => [item('r:sam', 2, 9.4, tag(samX, 226, 48)), item('r:leo', 1, 8.6, tag(300, 240, 46))];
    layoutTags(pair(500), big, motion, 1 / 60, false);
    const ys: number[] = [];
    for (let i = 0; i < 120; i++) {
      const items = pair(340);
      layoutTags(items, big, motion, 1 / 60, false);
      expect(items[1].box.y).toBe(240);
      ys.push(items[0].box.y);
    }
    const target = ys[ys.length - 1];
    expect(target).toBeLessThan(226);
    expect(226 - target).toBeLessThanOrEqual(TAG_DRIFT);
    expect(Math.abs(ys[0] - 226)).toBeLessThan(Math.abs(target - 226));
    for (let i = 1; i < ys.length; i++) expect(Math.abs(ys[i] - ys[i - 1])).toBeLessThan((226 - target) / 3);
    // settled: the same place every frame (no jitter)
    expect(ys.slice(-30).every((y) => y === target)).toBe(true);
  });

  it('two people at almost the same distance never trade places from one frame to the next', () => {
    const motion = new Map<string, TagMotion>();
    const at = (da: number, db: number) => [item('a', 2, da, tag(300, 236, 50)), item('b', 2, db, tag(306, 232, 50))];
    let items = at(8, 8.2);
    layoutTags(items, big, motion, 1, true);
    const stay = items[0].box.y;
    // the distances wobble round each other (walking, the camera turning): `a` keeps its place
    for (const [da, db] of [[8.2, 8], [8.1, 8.05], [8.3, 7.9], [8, 8.2]]) {
      items = at(da, db);
      layoutTags(items, big, motion, 1, true);
      expect(items[0].box.y).toBe(stay);
    }
  });

  it('forgets tags no longer shown, and fades in one that comes back', () => {
    const motion = new Map<string, TagMotion>();
    layoutTags([item('a', 1, 5, tag(100, 200, 50))], big, motion, 1 / 60, false);
    layoutTags([], big, motion, 1 / 60, false);
    expect(motion.size).toBe(0);
    const back = [item('a', 1, 5, tag(100, 200, 50))];
    layoutTags(back, big, motion, 1 / 60, false);
    expect(back[0].alpha).toBeLessThan(1);
    expect(back[0].alpha).toBeGreaterThan(0);
  });
});
