// How something long is ridden (a horse: its rump, chest and head reach past the rider's circle), docs/town.md §51.
//
// Owner, 2026-12-24: "chạy ngựa trong thành phố tông vào cảnh vật này nọ nó cứ giật giật khó chịu quá". The way was found
// for the rider's circle alone (sim.ts wayAlong), and only then was the head found to be in the hedge: the ride was held,
// moved aside at once by up to a quarter of a tile, let go, held again (four stops and starts a ride, measured). Here the
// whole body goes as one: it looks ahead by its own length and bears off before it touches (`rideAhead`), and what it
// does touch pushes the whole of it aside by no more than it was moving (`settle`), so it slides along.
//
// Pure: the sim keeps the state (sim.ts TownSim.moveLong).

import { BODY_RADIUS, distanceTo, pushOut } from '../../../core/town/colliders';
import { onLand, shoreStop, solidsNear, WATER } from '../../../core/town/map';
import type { Collider, TownWorld } from '../../../data/townWorld';

/** One circle of the body: `along` tiles ahead of the rider's middle (behind: negative), of radius `r`. */
export interface RideCircle {
  along: number;
  r: number;
}
/** Somebody or a car about: its middle, and how near a body's middle may come (sim.ts Body). */
interface Near {
  x: number;
  y: number;
  gap: number;
}

/** Overlaps smaller than this are none (tiles). */
const TOUCH = 4e-7;
/** Steps are taken while no part is in anything deeper than this; what is left of it is pushed out at the end of a move. */
const BRUSH = 2e-3;
/** The way ahead is looked at for a body this much slimmer, so that lying against a wall does not shut the way along it. */
const SLIM = 1e-3;

interface Contact {
  depth: number;
  /** The way out (a unit vector). */
  x: number;
  y: number;
}

/** The headings tried either side of the one asked for (radians): this far apart, and this far off at most. */
const FAN_STEP = 0.12;
const FAN_MOST = 1.35;
/** Already going round something by that side, it keeps to it up to this far off. */
const FAN_KEEP = 1.55;
/** …and unless the other side is this much nearer to the way asked for. */
const SIDE_KEEP = 0.6;
/** Too tight for a clear look ahead, it goes on while there is this much before its head (tiles). */
const NEAR_LOOK = [0.5, 0.15] as const;
/**
 * There is a way on by a side when, that far to the side (tiles), the way asked for runs this much further per tile
 * aside: past a tree or a corner it does at once, along a wall met aslant too; a wall ridden straight at has none, and
 * the ride goes up to it and stands (and counts as hitting it: streets/pace.ts).
 */
const ASIDE = [0.25, 0.4, 0.6, 0.8, 1, 1.2] as const;
const ASIDE_GAIN = 0.35;
const ASIDE_KEEP = 0.25;
/** How far to the side it must see for that. */
const ASIDE_MOST = 1.2;
/** What is this near (tiles past its own length), or within its look ahead, can be touched within a frame. */
const REACH = 0.4;

/** A solid thing round the ride: a circle that holds it (for a quick no), and how near to it the way may lead. */
interface Seen {
  c: Collider;
  x: number;
  y: number;
  hold: number;
  r: number;
}

/** What is round a ride, gathered once a frame: what it may touch, and what it sees ahead of it. */
export class RideView {
  private readonly x: number;
  private readonly y: number;
  private readonly body: readonly RideCircle[];
  private readonly world: TownWorld;
  private readonly near: readonly Near[];
  private readonly touch: Collider[] = [];
  private readonly solids: Seen[] = [];
  /** Water about: only then is the shore asked for. */
  private water = false;
  private readonly wet: boolean;

  /**
   * At (x, y), its `body` (the rider first), seeing `look` tiles past its head. `near`: all it keeps out of besides the
   * world; `round`: those of them it goes round (people; a car ridden into is hit).
   */
  constructor(x: number, y: number, body: readonly RideCircle[], look: number, world: TownWorld, near: readonly Near[], round: readonly Near[]) {
    this.x = x;
    this.y = y;
    this.body = body;
    this.world = world;
    this.near = near;
    const nose = Math.max(...body.map((q) => q.along + q.r));
    const width = Math.max(...body.map((q) => q.r));
    const see = (c: Collider): void => {
      const d = distanceTo(c, x, y);
      if (c.kind === 'circle') this.solids.push({ c, x: c.x, y: c.y, hold: c.r, r: width - SLIM });
      else this.solids.push({ c, x: (c.x0 + c.x1) / 2, y: (c.y0 + c.y1) / 2, hold: Math.hypot(c.x1 - c.x0, c.y1 - c.y0) / 2, r: width - SLIM });
      // (what the rider is nearer to than the body is wide does not shut every way: only a way nearer still)
      if (d < width) this.solids[this.solids.length - 1].r = Math.min(width, d) - SLIM;
    };
    const far = nose + Math.max(look, REACH) + ASIDE_MOST;
    solidsNear(world, x - far, y - far, x + far, y + far, (c) => {
      // (the water stops a body at its drawn edge, not at its tiles)
      if (c.what === WATER) {
        this.water = true;
        return;
      }
      see(c);
      if (distanceTo(c, x, y) < nose + Math.max(look, REACH)) this.touch.push(c);
    });
    for (const o of round) see({ kind: 'circle', x: o.x, y: o.y, r: Math.max(0.01, o.gap - BODY_RADIUS), what: 'body' });
    this.wet = this.water && !onLand(world, x, y);
  }

  /** What the body is deepest in with the rider at (x, y) facing `yaw`, and the way out of it; null = nothing. */
  deepest(x: number, y: number, yaw: number): Contact | null {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    let depth = TOUCH;
    let wx = 0;
    let wy = 0;
    const take = (dx: number, dy: number): void => {
      const d = Math.hypot(dx, dy);
      if (d <= depth) return;
      depth = d;
      wx = dx / d;
      wy = dy / d;
    };
    for (const q of this.body) {
      const px = x + c * q.along;
      const py = y + s * q.along;
      for (const k of this.touch) {
        const to = pushOut(k, px, py, q.r);
        if (to) take(to.x - px, to.y - py);
      }
      if (this.water) {
        const dry = shoreStop(this.world, px, py);
        if (dry) take(dry.x - px, dry.y - py);
        // past the end of a jetty's planks the water is deep, with no shore near to be put back on: no way out of it
        else if (!this.wet && !onLand(this.world, px, py)) return { depth: 1, x: 0, y: 0 };
      }
      for (const o of this.near) {
        // (a gap is between two middles of people: from a part, its own radius instead of a body's)
        const need = o.gap - BODY_RADIUS + q.r;
        const dx = px - o.x;
        const dy = py - o.y;
        const d = Math.hypot(dx, dy);
        if (d < need && d > 1e-6) take((dx / d) * (need - d), (dy / d) * (need - d));
      }
    }
    return depth > TOUCH ? { depth, x: wx, y: wy } : null;
  }

  /** The rider would be off the land (or a jetty's planks) there, and is not now. */
  sinks(x: number, y: number): boolean {
    return this.water && !this.wet && !onLand(this.world, x, y);
  }

  /** How far (tiles, at most `far`) the body goes along `yaw` before it meets something, from `aside` tiles to its left. */
  free(yaw: number, far: number, aside = 0): number {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const x0 = this.x - s * aside;
    const y0 = this.y + c * aside;
    // only what lies by the way
    const by = this.solids.filter((k) => {
      const dx = k.x - x0;
      const dy = k.y - y0;
      const along = dx * c + dy * s;
      const m = k.hold + WIDEST;
      return along > -m && along < far + m && Math.abs(dy * c - dx * s) < m;
    });
    if (by.length === 0 && !this.water) return far;
    let t = 0;
    while (t < far) {
      const px = x0 + c * t;
      const py = y0 + s * t;
      let room = this.water ? 0.2 : far;
      for (const k of by) {
        const d = distanceTo(k.c, px, py) - k.r;
        if (d < 0) return t;
        if (d < room) room = d;
      }
      if (this.water && !this.wet && !onLand(this.world, px, py)) return t;
      t += Math.max(0.03, room);
    }
    return far;
  }
}
/** No part of a body is wider than this (its radius, tiles). */
const WIDEST = 0.3;

/** How deep the body is in anything at (x, y) facing `yaw` (tiles; 0 = it fits). */
const depthAt = (view: RideView, x: number, y: number, yaw: number): number => view.deepest(x, y, yaw)?.depth ?? 0;

/** The whole body pushed out of what it is in, the deepest first, by at most `most` tiles in all. */
function settle(view: RideView, x: number, y: number, yaw: number, most: number): { x: number; y: number; depth: number } {
  let px = x;
  let py = y;
  let left: Contact | null = null;
  for (let i = 0; i < 8; i++) {
    left = view.deepest(px, py, yaw);
    if (!left || (left.x === 0 && left.y === 0)) break;
    px += left.x * left.depth;
    py += left.y * left.depth;
    const d = Math.hypot(px - x, py - y);
    if (d > most) {
      px = x + ((px - x) / d) * most;
      py = y + ((py - y) / d) * most;
      left = view.deepest(px, py, yaw);
      break;
    }
  }
  return { x: px, y: py, depth: left?.depth ?? 0 };
}

/**
 * Turn the body by `turn` where it stands, moved off what its head and rump sweep into by at most `give` tiles. As much
 * of the turn as can be had without going deeper into anything than it is.
 */
export function rideTurn(view: RideView, x: number, y: number, yaw: number, turn: number, give: number): { x: number; y: number; yaw: number } {
  if (Math.abs(turn) < 1e-9) return { x, y, yaw };
  const was = depthAt(view, x, y, yaw);
  for (const part of [1, 0.5, 0.25, 0.1]) {
    const to = yaw + turn * part;
    const at = settle(view, x, y, to, give);
    if (at.depth > Math.max(was, BRUSH) || view.sinks(at.x, at.y)) continue;
    const end = settle(view, at.x, at.y, to, BRUSH);
    return { x: end.x, y: end.y, yaw: to };
  }
  return { x, y, yaw };
}

/** Wedged at a corner, a step is tried this far off its way too (radians, nearest first). */
const STEP_ASIDE = [0, 0.45, -0.45, 0.9, -0.9] as const;

/** Move the body by `len` tiles along the angle `way` (it faces `yaw`): along what it meets, never further than asked. */
export function rideGo(view: RideView, x: number, y: number, yaw: number, way: number, len: number): { x: number; y: number } {
  const n = Math.max(1, Math.ceil(len / 0.08));
  const h = len / n;
  let depth = depthAt(view, x, y, yaw);
  /** One step along `to`; null = nothing gained by it. */
  const step = (to: number): { x: number; y: number; depth: number } | null => {
    const dx = Math.cos(to) * h;
    const dy = Math.sin(to) * h;
    const at = settle(view, x + dx, y + dy, yaw, h * 1.5);
    if (at.depth > Math.max(depth, BRUSH)) return null;
    const d = Math.hypot(at.x - x, at.y - y);
    // (a push adds no pace, and never sends it back the way it came)
    if (d < h * 0.1 || (at.x - x) * Math.cos(way) + (at.y - y) * Math.sin(way) < 0) return null;
    const k = Math.min(1, h / d);
    if (k === 1) return view.sinks(at.x, at.y) ? null : at;
    const nx = x + (at.x - x) * k;
    const ny = y + (at.y - y) * k;
    const cut = depthAt(view, nx, ny, yaw);
    return cut > Math.max(depth, BRUSH) || view.sinks(nx, ny) ? null : { x: nx, y: ny, depth: cut };
  };
  for (let i = 0; i < n; i++) {
    let at: { x: number; y: number; depth: number } | null = null;
    for (const off of STEP_ASIDE) {
      at = step(way + off);
      if (at) break;
    }
    if (!at) break;
    x = at.x;
    y = at.y;
    depth = at.depth;
  }
  const end = settle(view, x, y, yaw, BRUSH);
  return { x: end.x, y: end.y };
}

/** What a ride is doing about what is ahead of it, from one frame to the next. */
export interface RideAim {
  /** Going round something by this side (±1; 0 = straight on). */
  side: number;
  /** How far off the way asked for it is to go (radians). */
  off: number;
  /** Nothing within reach leads on: ridden straight at a wall. */
  shut: boolean;
}

/**
 * The heading nearest to `asked` along which a body `nose` tiles long before the rider has `look` tiles clear ahead of
 * it, on the side it is already going round by when there is one. Nothing in the half circle ahead: `shut`, and it is
 * up to the caller to ride up to what is there and stand.
 */
export function rideAhead(view: RideView, asked: number, nose: number, look: number, was: RideAim): RideAim {
  const ahead = view.free(asked, nose + look);
  if (ahead >= nose + look) return { side: was.side, off: 0, shut: false };
  const opens = (side: number): boolean => {
    const gain = side === was.side ? ASIDE_KEEP : ASIDE_GAIN;
    return ASIDE.some((s) => view.free(asked, ahead + gain * s, side * s) >= ahead + gain * s);
  };
  const open = { 1: opens(1), [-1]: opens(-1) } as Record<number, boolean>;
  for (const far of [nose + look, ...NEAR_LOOK.map((l) => nose + l)]) {
    const ok = (off: number): boolean => view.free(asked + off, far) >= far;
    if (ok(0)) return { side: was.side, off: 0, shut: false };
    const least = (side: number): number => {
      if (!open[side]) return Infinity;
      const most = side === was.side ? FAN_KEEP : FAN_MOST;
      for (let a = FAN_STEP; a <= most; a += FAN_STEP) {
        if (!ok(side * a)) continue;
        let lo = a - FAN_STEP;
        let hi = a;
        for (let i = 0; i < 4; i++) {
          const mid = (lo + hi) / 2;
          if (ok(side * mid)) hi = mid;
          else lo = mid;
        }
        return hi;
      }
      return Infinity;
    };
    const l = least(1);
    const r = least(-1);
    if (l === Infinity && r === Infinity) continue;
    const side = was.side > 0 && l <= r + SIDE_KEEP ? 1 : was.side < 0 && r <= l + SIDE_KEEP ? -1 : l <= r ? 1 : -1;
    return { side, off: side * (side > 0 ? l : r), shut: false };
  }
  return { side: was.side, off: was.off, shut: true };
}
