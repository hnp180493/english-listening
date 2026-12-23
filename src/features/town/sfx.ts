// The town's sound effects: a few short, soft tones made with Web Audio (no files, no music). They never sound
// while English is being spoken (the learner is here to hear it): playSfx is refused while a playback is in flight,
// and stopSfx() cuts what is still ringing when a line starts.

import { currentUtteranceId } from '../../core/tts';

export type SfxName = 'coin' | 'right' | 'first' | 'wrong' | 'build' | 'pop' | 'level' | 'task' | 'punch' | 'hurt' | 'bump' | 'crunch';

/** One tone: when it starts (seconds from now), its pitch, how long it rings and how loud (0..1 of the master). */
export interface Tone {
  at: number;
  hz: number;
  dur: number;
  vol: number;
  wave?: OscillatorType;
  /** Slide to this pitch over the tone (a knock falls, a sparkle rises). */
  to?: number;
}

const C5 = 523.25;
const E5 = 659.25;
const G5 = 783.99;
const B5 = 987.77;
const C6 = 1046.5;
const E6 = 1318.5;
const G6 = 1568;

/** The scores. Everything is under a second except the level-up. */
export const SFX: Readonly<Record<SfxName, readonly Tone[]>> = {
  coin: [
    { at: 0, hz: B5, dur: 0.07, vol: 0.5 },
    { at: 0.07, hz: E6, dur: 0.24, vol: 0.5 },
  ],
  right: [
    { at: 0, hz: E5, dur: 0.12, vol: 0.5, wave: 'triangle' },
    { at: 0.1, hz: G5, dur: 0.22, vol: 0.5, wave: 'triangle' },
  ],
  first: [
    { at: 0, hz: C5, dur: 0.1, vol: 0.5, wave: 'triangle' },
    { at: 0.09, hz: E5, dur: 0.1, vol: 0.5, wave: 'triangle' },
    { at: 0.18, hz: G5, dur: 0.12, vol: 0.5, wave: 'triangle' },
    { at: 0.28, hz: C6, dur: 0.3, vol: 0.45 },
  ],
  wrong: [
    { at: 0, hz: 311, dur: 0.14, vol: 0.45 },
    { at: 0.13, hz: 247, dur: 0.26, vol: 0.45 },
  ],
  build: [
    { at: 0, hz: 190, to: 110, dur: 0.07, vol: 0.7, wave: 'triangle' },
    { at: 0.14, hz: 210, to: 120, dur: 0.07, vol: 0.7, wave: 'triangle' },
    { at: 0.28, hz: 170, to: 100, dur: 0.08, vol: 0.7, wave: 'triangle' },
  ],
  pop: [
    { at: 0, hz: 330, to: 660, dur: 0.09, vol: 0.5 },
    { at: 0.1, hz: G5, dur: 0.14, vol: 0.45, wave: 'triangle' },
    { at: 0.2, hz: C6, dur: 0.34, vol: 0.45 },
  ],
  level: [
    { at: 0, hz: C5, dur: 0.14, vol: 0.5, wave: 'triangle' },
    { at: 0.11, hz: E5, dur: 0.14, vol: 0.5, wave: 'triangle' },
    { at: 0.22, hz: G5, dur: 0.14, vol: 0.5, wave: 'triangle' },
    { at: 0.33, hz: C6, dur: 0.18, vol: 0.5, wave: 'triangle' },
    { at: 0.46, hz: E6, dur: 0.2, vol: 0.45 },
    { at: 0.6, hz: G6, dur: 0.5, vol: 0.4 },
  ],
  task: [
    { at: 0, hz: G5, dur: 0.12, vol: 0.5 },
    { at: 0.12, hz: C6, dur: 0.12, vol: 0.5 },
    { at: 0.24, hz: E6, dur: 0.3, vol: 0.45 },
  ],
  // a street fight (streets/fight.ts): the learner's punch landing, a thud; one landing on the learner, lower and longer
  punch: [
    { at: 0, hz: 220, to: 90, dur: 0.09, vol: 0.7, wave: 'triangle' },
    { at: 0.01, hz: 140, to: 85, dur: 0.12, vol: 0.6, wave: 'square' },
  ],
  hurt: [
    { at: 0, hz: 170, to: 82, dur: 0.16, vol: 0.7, wave: 'triangle' },
    { at: 0.02, hz: 120, to: 82, dur: 0.2, vol: 0.55, wave: 'square' },
    { at: 0.14, hz: 300, to: 180, dur: 0.16, vol: 0.35 },
  ],
  // a vehicle scraping something in Westbay (streets/streetsWorld.ts): a soft knock; a car hit hard, a lower crunch
  bump: [{ at: 0, hz: 150, to: 95, dur: 0.1, vol: 0.55, wave: 'triangle' }],
  crunch: [
    { at: 0, hz: 110, to: 60, dur: 0.22, vol: 0.7, wave: 'triangle' },
    { at: 0.01, hz: 190, to: 70, dur: 0.16, vol: 0.5, wave: 'square' },
    { at: 0.09, hz: 420, to: 250, dur: 0.12, vol: 0.25, wave: 'square' },
  ],
};

/** How long a score rings, in seconds. */
export function sfxSeconds(name: SfxName): number {
  return SFX[name].reduce((end, t) => Math.max(end, t.at + t.dur), 0);
}

/** Quiet on purpose: the effects sit well under the voice. */
const MASTER = 0.16;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function audio(): AudioContext | null {
  if (ctx) return ctx;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  } catch {
    ctx = null;
  }
  return ctx;
}

/**
 * Make the audio context ahead of the first effect (the page calls this when idle): making one takes the main thread
 * for tens of milliseconds, which would otherwise land on the first right answer. It may start suspended; the first
 * effect, inside a click or a key press, resumes it.
 */
export function warmSfx(): void {
  audio();
}

function bus(ac: AudioContext): GainNode {
  if (!master) {
    master = ac.createGain();
    master.gain.value = MASTER;
    master.connect(ac.destination);
  }
  return master;
}

/**
 * Play an effect now. Does nothing when `enabled` is false, while speech is in flight (never over a line), or
 * where the browser has no Web Audio or has not let the page make sound yet. Never throws.
 */
export function playSfx(name: SfxName, enabled: boolean): void {
  if (!enabled || currentUtteranceId() !== null) return;
  try {
    const ac = audio();
    if (!ac) return;
    if (ac.state === 'suspended') void ac.resume().catch(() => {});
    const out = bus(ac);
    const t0 = ac.currentTime + 0.01;
    for (const tone of SFX[name]) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = tone.wave ?? 'sine';
      const start = t0 + tone.at;
      osc.frequency.setValueAtTime(tone.hz, start);
      if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, start + tone.dur);
      // a soft attack and an even softer tail: no clicks
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(tone.vol, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + tone.dur + 0.03);
    }
  } catch {
    // sound effects are decoration: never break the game
  }
}

/** Cut whatever is still ringing (a line is about to be spoken). */
export function stopSfx(): void {
  try {
    if (ctx && master) {
      const old = master;
      master = null;
      old.gain.cancelScheduledValues(ctx.currentTime);
      old.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
      window.setTimeout(() => old.disconnect(), 200);
    }
    // rain + siren sit on their own bus: drop them now (do not re-apply — utterance id is often still null here)
    if (ctx) {
      if (sirenGain) sirenGain.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
      if (rainGain) rainGain.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
    }
  } catch {
    // nothing to stop
  }
}

// ───────────────────────── the weather (core/town/sky.ts) ─────────────────────────

let rainGain: GainNode | null = null;
let noise: AudioBuffer | null = null;
/** A conversation / listen panel is open: keep rain and thunder out the whole time (not only while a line sounds —
 *  the gap between turns was letting the hiss back in; owner 2026-12-03). */
let weatherHeld = false;
let rainLevel = 0;
let rainEnabled = false;

function noiseOf(ac: AudioContext): AudioBuffer {
  if (noise) return noise;
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = buf.getChannelData(0);
  // (a fixed sequence: no Math.random, the same hiss every time)
  let s = 22222;
  for (let i = 0; i < d.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    d[i] = (s / 2147483648 - 1) * 0.6;
  }
  noise = buf;
  return buf;
}

/**
 * Hold the weather silent for a whole talk / listen (TownPage, CityPage). Cleared when the panel closes; the next
 * setRainSound brings the hiss back if it is still raining.
 */
export function holdWeatherSound(held: boolean): void {
  if (weatherHeld === held) return;
  weatherHeld = held;
  applyRainSound();
  applySirenSound();
}

/**
 * The rain's hiss, as loud as it rains (0 … 1; 0 = off). Silent while a line is being spoken (this is a listening
 * app: nothing sits over the voice), while a talk holds the weather, when effects are off, and until the browser lets
 * the page make sound (it is never the one to wake the audio context: that needs a click or a key). Call it now and
 * then; it eases.
 */
export function setRainSound(level: number, enabled: boolean): void {
  rainLevel = level;
  rainEnabled = enabled;
  applyRainSound();
}

function applyRainSound(): void {
  try {
    const want = rainEnabled && !weatherHeld && currentUtteranceId() === null ? Math.max(0, Math.min(1, rainLevel)) : 0;
    if (want <= 0 && !rainGain) return;
    const ac = audio();
    if (!ac || ac.state !== 'running') return;
    if (!rainGain) {
      const src = ac.createBufferSource();
      src.buffer = noiseOf(ac);
      src.loop = true;
      const band = ac.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 2400;
      band.Q.value = 0.45;
      const high = ac.createBiquadFilter();
      high.type = 'highpass';
      high.frequency.value = 500;
      rainGain = ac.createGain();
      rainGain.gain.value = 0;
      src.connect(band);
      band.connect(high);
      high.connect(rainGain);
      // (its own way out, under the effects' level: stopSfx does not cut the weather)
      rainGain.connect(ac.destination);
      src.start();
    }
    rainGain.gain.setTargetAtTime(want * 0.05, ac.currentTime, want > 0 ? 0.6 : 0.12);
  } catch {
    // decoration: never break the game
  }
}

// ───────────────────────── police siren (Westbay chase) ─────────────────────────

let sirenWant = false;
let sirenEnabled = false;
let sirenOsc: OscillatorNode | null = null;
let sirenGain: GainNode | null = null;
let sirenFilter: BiquadFilterNode | null = null;
/** police yelp, or the slower ambulance two-tone. */
let sirenKind: 'police' | 'ambulance' = 'police';
/** When the current sweep ends (audio clock). */
let sweepUntil = 0;

/**
 * Pure: a real Westbay search (not a job / Bayline guard car) wants the looping siren.
 * streetsWorld: `setSirenSound(patrolWantsSiren(!!search, !!jobAt), ui.sound)`.
 */
export function patrolWantsSiren(searchActive: boolean, jobPatrol: boolean): boolean {
  return searchActive && !jobPatrol;
}

/**
 * Pure: whether that siren should be sounding right now (effects on, no talk hold).
 * A spoken line ducks it (sirenLevel) and does not cut it: the scanner talks through a chase, and cutting the
 * siren for every line left the chase silent (owner 2026-12-12).
 */
export function sirenShouldPlay(chase: boolean, soundOn: boolean, talkHeld: boolean, speaking: boolean): boolean {
  void speaking;
  return chase && soundOn && !talkHeld;
}

/** Loud while nobody is speaking; under a line, so the English stays in front. */
export function sirenLevel(speaking: boolean): number {
  return speaking ? 0.028 : 0.11;
}

/**
 * Siren while a Westbay patrol is chasing, or while the ambulance is out (streetsWorld). Off when effects are off
 * or a talk holds the weather. Under a spoken line it ducks. Procedural Web Audio only (no files).
 * Police: a yelp, the pitch sliding up and back down about twice a second. The old sound snapped between two
 * pitches, which is the hi-lo of an ambulance, not a police car (owner 2026-12-12).
 * Ambulance: that slower hi-lo, so the two are not the same sound.
 */
export function setSirenSound(on: boolean, enabled: boolean, kind: 'police' | 'ambulance' = 'police'): void {
  sirenWant = on;
  sirenEnabled = enabled;
  if (on) sirenKind = kind;
  applySirenSound();
}

/** One sweep. Police yelp: ~0.38 s, 680 → 1550 → 680. Ambulance hi-lo: hold 520, then 980, about 1.1 s. */
function sweep(ac: AudioContext, kind: 'police' | 'ambulance'): void {
  const osc = sirenOsc;
  const filter = sirenFilter;
  if (!osc || !filter) return;
  const now = ac.currentTime;
  osc.frequency.cancelScheduledValues(now);
  if (kind === 'police') {
    osc.type = 'sawtooth';
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(1550, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.38);
    sweepUntil = now + 0.38;
  } else {
    osc.type = 'square';
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(780, now);
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.setValueAtTime(540, now + 0.48);
    osc.frequency.setValueAtTime(980, now + 0.5);
    osc.frequency.setValueAtTime(980, now + 1.05);
    sweepUntil = now + 1.08;
  }
}

function applySirenSound(): void {
  try {
    const speaking = currentUtteranceId() !== null;
    // (a hidden tab draws no frame: no new sweep would come, and the last note would sound on and on)
    const hidden = typeof document !== 'undefined' && document.hidden;
    const want = !hidden && sirenShouldPlay(sirenWant, sirenEnabled, weatherHeld, speaking);
    if (!want) {
      if (sirenGain) {
        const ac = audio();
        if (ac) sirenGain.gain.setTargetAtTime(0, ac.currentTime, 0.08);
      }
      sweepUntil = 0;
      return;
    }
    const ac = audio();
    if (!ac) return;
    // resume is async, and a chase starts from the frame loop, not from a click: try again once it is running
    if (ac.state === 'suspended') {
      void ac.resume().then(() => applySirenSound()).catch(() => {});
      return;
    }
    if (ac.state !== 'running') return;
    if (!sirenOsc) {
      sirenOsc = ac.createOscillator();
      sirenGain = ac.createGain();
      sirenGain.gain.value = 0;
      sirenFilter = ac.createBiquadFilter();
      sirenFilter.Q.value = 0.7;
      sirenOsc.connect(sirenFilter);
      sirenFilter.connect(sirenGain);
      // own bus: stopSfx ducks it, the next frame brings it back
      sirenGain.connect(ac.destination);
      sirenOsc.start();
      sweepUntil = 0;
      // off as the tab is hidden, on again when it is back
      document.addEventListener('visibilitychange', applySirenSound);
    }
    if (ac.currentTime >= sweepUntil - 0.02) sweep(ac, sirenKind);
    sirenGain!.gain.setTargetAtTime(sirenLevel(speaking), ac.currentTime, 0.08);
  } catch {
    // decoration
  }
}

/** A roll of thunder (a low rumble that dies away). Not over a spoken line; not before the page may make sound. */
export function playThunder(enabled: boolean): void {
  if (!enabled || weatherHeld || currentUtteranceId() !== null) return;
  try {
    const ac = audio();
    if (!ac || ac.state !== 'running') return;
    const src = ac.createBufferSource();
    src.buffer = noiseOf(ac);
    const low = ac.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 140;
    const gain = ac.createGain();
    const t0 = ac.currentTime + 0.02;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.5, t0 + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.16, t0 + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.9);
    src.connect(low);
    low.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
    src.stop(t0 + 2);
  } catch {
    // decoration: never break the game
  }
}
