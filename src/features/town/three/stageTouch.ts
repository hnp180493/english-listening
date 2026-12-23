// The fingers on the stage (docs/town.md §7 "Moving about"), as plain logic over pointer events (tested in
// stageTouch.test.ts; TownStage3D wires it to the canvas): one finger held a moment, or dragged, brings up the walking
// stick under it, as a phone game has (owner, 2026-12-23: "thêm vòng di chuyển giống mấy game mobile … nhấn im thì nó
// hiện ra cho di chuyển hướng kéo max thì nhân vật chạy"); a quick tap walks to the place tapped; two fingers pinch.
//
// Until that day a held finger walked the player towards the ground under it. On the owner's phone that worked now and
// then ("lúc được lúc không"). A second finger ended it for good, a palm or a thumb resting on the edge of the glass
// too: with the stick up, other fingers change nothing, and a finger that only rests gives way to the next one.
//
// A phone's own long press must not get in the way either: where nothing has to scroll the page takes the touch whole
// (`preventDefault` on touchstart), and the tap is then told from here, since no click follows. The walk is asked for
// again and again while the finger is down, and fingers whose lift was never told are forgotten when the browser counts
// fewer.

/** A finger held this long (ms) brings up the stick (shorter is a tap). */
export const HOLD_MS = 220;
/** A finger moved this far (CSS px) before then is a drag: the stick is there at once. */
export const DRAG_PX = 12;
/** A finger lifted within this (ms, by the events' own times) without moving is a tap, whatever the frames did. */
export const TAP_MS = 500;
/** How far (CSS px) the knob goes from the middle of the ring. */
export const STICK_R = 52;
/** Nearer the middle than this (CSS px) the player stands. */
export const STICK_DEAD = 10;
/** Pulled this far (share of STICK_R) they run, and go on running until it is back under the second. */
export const STICK_RUN = 0.92;
export const STICK_WALK = 0.75;
/** A finger still for this long (ms) when the next one comes was only resting on the glass (two for a pinch come together). */
export const REST_MS = 400;

type Pt = { x: number; y: number };

/** The stick as it stands: its middle and its knob on the stage (CSS px), the way pulled (null = the middle), a run. */
export interface Stick {
  at: Pt;
  knob: Pt;
  /** The way on the screen, a unit vector (x right, y down). */
  way: Pt | null;
  run: boolean;
}

/** The stick for a finger at `p` that came down at `at`; `ran` = it was running. */
export function stickOf(at: Pt, p: Pt, ran = false): Stick {
  const dx = p.x - at.x;
  const dy = p.y - at.y;
  const d = Math.hypot(dx, dy);
  const k = d > STICK_R ? STICK_R / d : 1;
  return {
    at: { x: at.x, y: at.y },
    knob: { x: at.x + dx * k, y: at.y + dy * k },
    way: d < STICK_DEAD ? null : { x: dx / d, y: dy / d },
    run: d >= STICK_R * (ran ? STICK_WALK : STICK_RUN),
  };
}

/** What a lifted finger was: a tap, a still press longer than one, or anything else (a walk, a pinch, taken away). */
export type Lift = 'tap' | 'press' | 'other';

export interface StageTouchOptions {
  /** The stick is up, or moved; false = the town takes no walking now (a panel, a dip to dark). Asked again and again. */
  stick: (s: Stick, id: number) => boolean;
  stickEnd: () => void;
  pinch: (ratio: number) => void;
  /** The page can scroll under the finger: a quick drag up or down is its own, unless the finger was held first. */
  scrolls?: () => boolean;
}

export class StageTouch {
  private readonly fingers = new Map<number, Pt>();
  private press: { id: number; from: Pt; to: Pt; at: number; moved: boolean; up: boolean; run: boolean } | null = null;
  private span = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly o: StageTouchOptions;

  constructor(o: StageTouchOptions) {
    this.o = o;
  }

  /** The stick is up: the finger's moves are the town's, not the page's scroll. */
  get stickUp(): boolean {
    return !!this.press?.up;
  }

  down(id: number, p: Pt, at: number, primary = false): void {
    // the first finger of a new gesture: one whose lift never came would make every press after it a pinch
    if (primary) this.clear();
    const press = this.press;
    // a walk under way is one finger's: another put down changes nothing
    if (press?.moved) {
      this.fingers.set(id, p);
      return;
    }
    // one that only rests on the glass (the hand that holds the phone) gives way to this one
    const rested = !!press && at - press.at > REST_MS;
    if (rested) this.endPress();
    this.fingers.set(id, p);
    if (this.fingers.size === 1 || rested) {
      this.press = { id, from: p, to: p, at, moved: false, up: false, run: false };
      this.span = 0;
      this.ask();
      return;
    }
    // a second finger beside the first: a pinch, not a walk
    this.endPress();
    this.span = this.fingers.size === 2 ? this.spread() : 0;
  }

  /**
   * How many fingers the browser counts on the glass as one is put down (TouchEvent.touches): fewer than are known here
   * = the lift of some was never told (a phone's own gesture took them), and only the newest is sure.
   */
  count(n: number, at: number): void {
    if (n >= this.fingers.size || this.fingers.size < 2) return;
    const [id, p] = [...this.fingers].at(-1)!;
    this.clear();
    this.down(id, p, at);
  }

  move(id: number, p: Pt, at = 0): void {
    if (!this.fingers.has(id)) return;
    this.fingers.set(id, p);
    const press = this.press;
    if (press) {
      if (press.id !== id) return;
      press.to = p;
      const dx = Math.abs(p.x - press.from.x);
      const dy = Math.abs(p.y - press.from.y);
      if (!press.moved && Math.hypot(dx, dy) > DRAG_PX) {
        // (by the events' own times: a slow frame may have brought the stick up already)
        if (dy > dx && at - press.at < HOLD_MS && this.o.scrolls?.()) {
          this.endPress();
          return;
        }
        press.moved = true;
      }
      if (press.moved || press.up) this.walk();
      return;
    }
    if (this.fingers.size === 2 && this.span > 0) {
      const d = this.spread();
      if (d > 0) {
        this.o.pinch(d / this.span);
        this.span = d;
      }
    }
  }

  /** A finger is lifted, or taken by the browser (`cancelled`). */
  up(id: number, at: number, cancelled = false): Lift {
    const press = this.press;
    this.fingers.delete(id);
    if (this.fingers.size < 2) this.span = 0;
    if (!press || press.id !== id) return 'other';
    this.endPress();
    if (cancelled || press.moved) return 'other';
    // (a slow frame may bring the stick up before a quick tap is lifted: still a tap)
    return at - press.at < TAP_MS ? 'tap' : 'press';
  }

  /** Every finger is forgotten and the walk ends (the page is hidden, the stage goes). */
  clear(): void {
    this.endPress();
    this.fingers.clear();
    this.span = 0;
  }

  private spread(): number {
    const [a, b] = [...this.fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  private ask(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.walk(), HOLD_MS);
  }

  /** Ask for the walk, and go on asking while the finger is down: a panel closing, or anything that let go of the walk. */
  private walk(): void {
    const press = this.press;
    if (!press) return;
    const s = stickOf(press.from, press.to, press.run);
    press.run = s.run;
    press.up = this.o.stick(s, press.id);
    this.ask();
  }

  private endPress(): void {
    clearTimeout(this.timer);
    const up = this.press?.up;
    this.press = null;
    if (up) this.o.stickEnd();
  }
}
