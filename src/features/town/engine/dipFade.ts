// The dip to dark of the stage (docs/town.md §7 "Staging"): down, the work at the dark, held a moment, back up. Pure,
// tested (dipFade.test.ts). A dip asked for while one is on its way down keeps the earlier work too: every piece runs at
// the dark, in the order asked (until 2026-11-28 the last one replaced the others, and a staged talk whose piece was lost
// stayed in its 'cut' / 'enter' phase: QA BUG-08). Never stuck dark: past STUCK_SECONDS it comes back up by itself.

/** Down to dark this long (s), held dark this long, back up this long. */
export const DIP_OUT = 0.35;
export const DIP_HOLD = 0.14;
export const DIP_IN = 0.35;
/** Dark (or on the way) longer than this (s): something went wrong; the stage comes back up. */
export const STUCK_SECONDS = 4;

export class DipFade {
  /** How dark now (0…1). */
  k = 0;
  /** 1 while going down to dark, 0 otherwise. */
  to = 0;
  /** Held dark for this long still (s). */
  hold = 0;
  private queue: (() => void)[] = [];
  private darkFor = 0;
  /** Held dark, past `held`, while something made at the dark gets ready (waitFor), at most this long still (s). */
  private waitLeft = 0;
  private waits = 0;

  private readonly out: number;
  private readonly back: number;
  private readonly held: number;
  private readonly warn: (msg: string) => void;

  constructor(out = DIP_OUT, back = DIP_IN, held = DIP_HOLD, warn: (msg: string) => void = (m) => console.warn(m)) {
    this.out = out;
    this.back = back;
    this.held = held;
    this.warn = warn;
  }

  /** Down to dark; `atDark` runs there (with any work already waiting for this dip). */
  dip(atDark: () => void): void {
    this.queue.push(atDark);
    this.to = 1;
  }

  /**
   * Stay dark until `ready` settles (what the work at the dark made is being prepared: a room's shaders), at most
   * `max` seconds (kept well under STUCK_SECONDS). Asked outside a dip it does nothing.
   */
  waitFor(ready: PromiseLike<unknown>, max = 1.5): void {
    if (this.k <= 0 && this.to === 0) return;
    this.waits++;
    this.waitLeft = Math.max(this.waitLeft, Math.min(max, STUCK_SECONDS - 1));
    const done = () => {
      this.waits = Math.max(0, this.waits - 1);
      if (this.waits === 0) this.waitLeft = 0;
    };
    ready.then(done, done);
  }

  /** Work waiting for the dark. */
  get pending(): number {
    return this.queue.length;
  }

  step(dt: number): void {
    // (a long frame, the work at the dark, never skips the way back up)
    const s = Math.min(Math.max(0, dt), 1 / 30);
    if (this.k > 0 || this.to > 0) this.darkFor += s;
    else this.darkFor = 0;
    if (this.darkFor > STUCK_SECONDS) {
      this.warn(`[town] the dip to dark stayed ${this.darkFor.toFixed(1)} s: back up`);
      this.queue = [];
      this.to = 0;
      this.hold = 0;
      this.k = 0;
      this.darkFor = 0;
      this.waits = 0;
      this.waitLeft = 0;
      return;
    }
    if (this.to === 1) {
      this.k = Math.min(1, this.k + s / this.out);
      if (this.k >= 1) {
        const run = this.queue;
        this.queue = [];
        this.to = 0;
        this.hold = this.held;
        for (const fn of run) {
          try {
            fn();
          } catch (err) {
            this.warn(`[town] work at the dark failed: ${String(err)}`);
          }
        }
      }
    } else if (this.k > 0) {
      if (this.waits > 0 && this.waitLeft > 0) this.waitLeft = Math.max(0, this.waitLeft - s);
      else if (this.hold > 0) this.hold = Math.max(0, this.hold - s);
      else this.k = Math.max(0, this.k - s / this.back);
    }
  }
}
