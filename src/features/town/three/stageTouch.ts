// The fingers on the stage (docs/town.md §7 "Moving about"), as plain logic over pointer events (tested in
// stageTouch.test.ts; TownStage3D wires it to the canvas): one finger held still a moment, or dragged, walks the player
// towards it until it is lifted (owner, 2026-11-25: "phải click từng chút từng chút"); a quick tap walks to the place
// tapped; two fingers pinch.
//
// A phone's own long press must not get in the way (owner, 2026-12-23: "bấm im chỗ khác nó không di chuyển, tao phải
// click từng cái"): a browser that takes a still finger for "open the menu" cancels its pointer, even with the menu
// itself prevented. So where nothing has to scroll the page takes the touch whole (`preventDefault` on touchstart), and
// the tap is then told from here, since no click follows. The hold is also asked for again and again while the finger is
// down, and fingers whose lift was never told are forgotten when the browser counts fewer.

/** A finger held this long (ms) without moving walks the player towards it (shorter is a tap). */
export const HOLD_MS = 220;
/** A finger moved this far (CSS px) before then is a drag: it walks at once. */
export const DRAG_PX = 12;
/** A finger lifted within this (ms, by the events' own times) without moving is a tap, whatever the frames did. */
export const TAP_MS = 500;

type Pt = { x: number; y: number };

export interface StageTouchOptions {
  /** Walk towards this point; false = the town takes no walking now (a panel, a dip to dark). Asked again and again. */
  hold: (x: number, y: number) => boolean;
  holdEnd: () => void;
  pinch: (ratio: number) => void;
}

export class StageTouch {
  private readonly fingers = new Map<number, Pt>();
  private press: { id: number; x: number; y: number; at: number; moved: boolean; holding: boolean } | null = null;
  private span = 0;
  /** Two fingers were down in this gesture: nothing of it is a tap. */
  private pinched = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly o: StageTouchOptions;

  constructor(o: StageTouchOptions) {
    this.o = o;
  }

  down(id: number, p: Pt, at: number, primary = false): void {
    // the first finger of a new gesture: one whose lift never came would make every press after it a pinch
    if (primary) this.clear();
    this.fingers.set(id, p);
    if (this.fingers.size === 1) {
      this.pinched = false;
      this.press = { id, x: p.x, y: p.y, at, moved: false, holding: false };
      this.ask(HOLD_MS);
      return;
    }
    // a second finger: a pinch, not a walk
    this.endPress();
    this.pinched = true;
    this.span = this.fingers.size === 2 ? this.spread() : 0;
  }

  /**
   * How many fingers the browser counts on the stage as one is put down (TouchEvent.targetTouches): fewer than are known
   * here = the lift of the others was never told (a phone's own gesture took them), and the newest is on its own.
   */
  count(n: number, at: number): void {
    if (n !== 1 || this.fingers.size < 2) return;
    const [id, p] = [...this.fingers].at(-1)!;
    this.clear();
    this.down(id, p, at);
  }

  move(id: number, p: Pt): void {
    if (!this.fingers.has(id)) return;
    this.fingers.set(id, p);
    const press = this.press;
    if (press && press.id === id) {
      if (press.holding || Math.hypot(p.x - press.x, p.y - press.y) > DRAG_PX) {
        // (a drag walks at once, towards where the finger is now)
        if (!press.holding) press.moved = true;
        press.x = p.x;
        press.y = p.y;
        this.walk();
      }
    }
    if (this.fingers.size === 2 && this.span > 0) {
      const d = this.spread();
      if (d > 0) {
        this.o.pinch(d / this.span);
        this.span = d;
      }
    }
  }

  /** A finger is lifted, or taken by the browser (`cancelled`). True = it was a tap. */
  up(id: number, at: number, cancelled = false): boolean {
    const press = this.press;
    this.fingers.delete(id);
    if (this.fingers.size < 2) this.span = 0;
    if (!press || press.id !== id) return false;
    // (a slow frame may let the hold begin before a quick tap is lifted: still a tap)
    const tap = !cancelled && !this.pinched && !press.moved && (!press.holding || at - press.at < TAP_MS);
    this.endPress();
    return tap;
  }

  /** Every finger is forgotten and the walk ends (the page is hidden, the stage goes). */
  clear(): void {
    this.endPress();
    this.fingers.clear();
    this.span = 0;
    this.pinched = false;
  }

  private spread(): number {
    const [a, b] = [...this.fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  private ask(ms: number): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.walk(), ms);
  }

  /** Ask for the walk, and go on asking while the finger is down: a panel closing, or anything that let go of the walk. */
  private walk(): void {
    const press = this.press;
    if (!press) return;
    if (this.o.hold(press.x, press.y)) press.holding = true;
    this.ask(HOLD_MS);
  }

  private endPress(): void {
    clearTimeout(this.timer);
    if (this.press?.holding) this.o.holdEnd();
    this.press = null;
  }
}
