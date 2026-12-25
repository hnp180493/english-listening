// The first people's avatar files, fetched while the stage is being built: once each, two at a time, and not at all where
// it would only cost (saved already, opened from disk, the classic look, the stage gone).
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { avatarOf } from '../chars/vrmPeople';
import { passerLook } from '../chars/looks';
import type { Character3D } from '../contracts';
import { fetchAvatarsAhead } from './avatarsAhead';

const net = vi.hoisted(() => ({ asked: [] as string[], end: [] as ((ok: boolean) => void)[], people: 'anime' }));
vi.mock('../../townUi', async (orig) => ({ ...(await orig<object>()), getTownUi: () => ({ people: net.people }) }));
vi.mock('three', async (orig) => ({
  ...(await orig<object>()),
  FileLoader: class {
    type = '';
    setResponseType(t: string) {
      this.type = t;
    }
    loadAsync(url: string) {
      expect(this.type).toBe('arraybuffer');
      net.asked.push(url);
      return new Promise((ok, no) => net.end.push((good) => (good ? ok(null) : no(new Error('offline')))));
    }
  },
}));

const urlOf = (ch: Character3D) => avatarOf(ch.id, (ch as unknown as { look: ReturnType<typeof passerLook> }).look).who.url;
/** People with a file each of their own. */
const crowd = (n: number): Character3D[] => {
  const out = new Map<string, Character3D>();
  for (let i = 1; out.size < n && i < 500; i++) {
    const ch = { id: 'p-' + i, look: passerLook(i) } as unknown as Character3D;
    if (!out.has(urlOf(ch))) out.set(urlOf(ch), ch);
  }
  expect(out.size).toBe(n);
  return [...out.values()];
};
const tick = () => new Promise((r) => setTimeout(r, 5));

beforeEach(() => Object.assign(net, { asked: [], end: [], people: 'anime' }));
afterEach(() => void vi.unstubAllGlobals());

it('one file each, in order, two at a time; one that fails stops nothing', async () => {
  const [a, b, c] = crowd(3);
  const done = fetchAvatarsAhead([a, a, b, c, b], () => false);
  await tick();
  expect(net.asked).toEqual([urlOf(a), urlOf(b)]);
  net.end[0](false);
  await tick();
  expect(net.asked).toEqual([urlOf(a), urlOf(b), urlOf(c)]);
  net.end[1](true);
  net.end[2](true);
  await done;
});

it('asks for nothing more once the first frame is there or the stage is gone', async () => {
  let stop = false;
  const done = fetchAvatarsAhead(crowd(4), () => stop);
  await tick();
  stop = true;
  net.end.forEach((end) => end(true));
  await done;
  expect(net.asked).toHaveLength(2);
});

it('a file the service worker has saved is left alone', async () => {
  const [a, b] = crowd(2);
  vi.stubGlobal('caches', { match: async (url: string) => (url === urlOf(a) ? {} : undefined) });
  void fetchAvatarsAhead([a, b], () => false);
  await tick();
  expect(net.asked).toEqual([urlOf(b)]);
});

it('nothing from disk, nothing in the classic look', async () => {
  vi.stubGlobal('location', { protocol: 'file:' });
  await fetchAvatarsAhead(crowd(2), () => false);
  vi.unstubAllGlobals();
  net.people = 'classic';
  await fetchAvatarsAhead(crowd(2), () => false);
  expect(net.asked).toEqual([]);
});
