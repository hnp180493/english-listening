// Soft wedding-cinema bed: Web Audio only (no file), a looping pad + gentle arpeggio. Starts on a user gesture
// (the scene already had clicks). stopCinemaBgm() on close. Quiet under any speech; respects the caller's mute.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer: number | null = null;
let stopped = true;
/** How many times it was stopped: a start still waiting for the sound to wake up knows it was. */
let stops = 0;

const MASTER = 0.045;
const STEP = 0.55;
// C major soft progression: C – Am – F – G
const CHORDS: readonly (readonly number[])[] = [
  [130.81, 164.81, 196.0],
  [110.0, 164.81, 220.0],
  [174.61, 220.0, 261.63],
  [196.0, 246.94, 293.66],
];
const ARP = [0, 1, 2, 1];

function ac(): AudioContext | null {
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

function tone(acx: AudioContext, dest: AudioNode, hz: number, when: number, dur: number, vol: number, type: OscillatorType) {
  const o = acx.createOscillator();
  const g = acx.createGain();
  o.type = type;
  o.frequency.value = hz;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), when + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(g);
  g.connect(dest);
  o.start(when);
  o.stop(when + dur + 0.02);
}

function bar(acx: AudioContext, dest: GainNode, t0: number, chord: readonly number[]) {
  for (const hz of chord) tone(acx, dest, hz, t0, STEP * 3.6, 0.22, 'sine');
  ARP.forEach((idx, i) => {
    tone(acx, dest, chord[idx]! * 2, t0 + i * STEP, STEP * 0.9, 0.11, 'triangle');
  });
}

function schedule(from: number) {
  const acx = ac();
  if (!acx || !master || stopped) return;
  let t = Math.max(acx.currentTime + 0.05, from);
  for (let n = 0; n < 4; n++) {
    bar(acx, master, t, CHORDS[n]!);
    t += STEP * 4;
  }
  timer = window.setTimeout(() => schedule(t - 0.02), (t - acx.currentTime - 0.3) * 1000);
}

/** Start (or resume) the soft cinema bed. No-op when muted. */
export async function startCinemaBgm(soundOn = true): Promise<void> {
  if (!soundOn) return;
  const acx = ac();
  if (!acx) return;
  if (acx.state === 'suspended') {
    const run = stops;
    try {
      await acx.resume();
    } catch {
      return;
    }
    // (the show was closed meanwhile)
    if (run !== stops) return;
  }
  if (!master) {
    master = acx.createGain();
    master.gain.value = MASTER;
    master.connect(acx.destination);
  }
  if (!stopped) return;
  stopped = false;
  schedule(acx.currentTime + 0.05);
}

/** Cut the bed when the cinema closes. */
export function stopCinemaBgm(): void {
  stopped = true;
  stops++;
  if (timer != null) {
    window.clearTimeout(timer);
    timer = null;
  }
  if (master && ctx) {
    const g = master;
    const now = ctx.currentTime;
    try {
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    } catch {
      /* ignore */
    }
    // the notes are scheduled up to four bars ahead: this output never opens again, the next show makes its own
    master = null;
    window.setTimeout(() => g.disconnect(), 400);
  }
}
