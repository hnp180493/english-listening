// The wedding show's music (./cinemaBgm.ts): once closed it stays quiet, while the notes already scheduled run out.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { startCinemaBgm, stopCinemaBgm } from './cinemaBgm';

let nowMs = 0;
const oscs: { end: number; out: FakeGain | null }[] = [];

/** Just enough of an AudioParam: `value` set by hand wins from then on; a linear ramp is followed. */
class FakeParam {
  private v = 1;
  private ramp: { from: number; t0: number; to: number; t1: number } | null = null;
  get value(): number {
    if (!this.ramp) return this.v;
    const t = nowMs / 1000;
    const { from, t0, to, t1 } = this.ramp;
    return t >= t1 ? to : from + ((to - from) * (t - t0)) / (t1 - t0);
  }
  set value(x: number) {
    this.ramp = null;
    this.v = x;
  }
  cancelScheduledValues() {}
  setValueAtTime(x: number, t: number) {
    if (t <= nowMs / 1000) this.value = x;
  }
  exponentialRampToValueAtTime() {}
  linearRampToValueAtTime(to: number, t1: number) {
    this.ramp = { from: this.value, t0: nowMs / 1000, to, t1 };
  }
}
class FakeGain {
  gain = new FakeParam();
  out: unknown = null;
  connect(d: unknown) {
    this.out = d;
  }
  disconnect() {
    this.out = null;
  }
}
const speakers = { speakers: true };
class FakeCtx {
  state = 'suspended';
  async resume() {
    await new Promise((r) => setTimeout(r, 500));
    this.state = 'running';
  }
  destination = speakers;
  get currentTime() {
    return nowMs / 1000;
  }
  createGain() {
    return new FakeGain();
  }
  createOscillator() {
    const o = { type: '', frequency: { value: 0 }, end: 0, out: null as FakeGain | null, connect: (g: FakeGain) => void (o.out = g), disconnect: () => void (o.out = null), start: () => {}, stop: (t?: number) => void (o.end = t ?? nowMs / 1000) };
    oscs.push(o);
    return o;
  }
}
/** The master level of the notes still sounding that reach the speakers (0: silence). */
const heard = () => Math.max(0, ...oscs.filter((o) => o.end > nowMs / 1000 && o.out).map((o) => { const m = o.out!.out as FakeGain | null; return m && m.out === speakers ? m.gain.value : 0; }));
const pass = async (ms: number) => {
  for (let k = 0; k < ms; k += 50) {
    nowMs += 50;
    await vi.advanceTimersByTimeAsync(50);
  }
};

beforeEach(() => {
  vi.useFakeTimers();
  nowMs = 0;
  vi.stubGlobal('window', { AudioContext: FakeCtx, setTimeout: (f: () => void, ms: number) => setTimeout(f, ms), clearTimeout: (id: number) => clearTimeout(id) });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('a show closed before the sound could start stays silent', async () => {
  const starting = startCinemaBgm(true);
  stopCinemaBgm();
  await pass(1000);
  await starting;
  expect(heard()).toBe(0);
});

it('closed, it fades out and never comes back; the next show has its music', async () => {
  await startCinemaBgm(true);
  await pass(1000);
  expect(heard()).toBeCloseTo(0.045);
  stopCinemaBgm();
  await pass(350);
  expect(heard()).toBeLessThan(0.001);
  await pass(650);
  expect(heard()).toBeLessThan(0.001);
  await startCinemaBgm(true);
  await pass(1000);
  expect(heard()).toBeCloseTo(0.045);
  stopCinemaBgm();
});
