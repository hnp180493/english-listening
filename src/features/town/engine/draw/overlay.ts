// What is drawn in SCREEN pixels, around and over the world: the sky behind the island, name tags and the marker
// over a resident's head, emotes, particles. Text here is never smaller than 13 CSS px, whatever the zoom.

import type { Pt } from '../particles';
import type { TownPalette } from '../palette';
import { particleAlpha, type Particle } from '../particles';
import type { MoodSign } from '../../../../core/town/moodEffects';
import type { Marker } from '../sim';
import { hash, heartPath, oval, roundRect, sparkPath } from './util';

/** 'smile' / 'meh' / 'frown': a face, how a resident takes a gift (docs/town.md §12). */
export type EmoteKind = 'heart' | 'sparkle' | 'question' | 'coins' | 'smile' | 'meh' | 'frown';

/** How long an emote stays, in seconds. */
export const EMOTE_SECONDS = 1.5;

/**
 * The sky, drawn BEHIND what is already on the canvas (the engine sets 'destination-over' first: the island keeps
 * its own outline). So the nearest layer comes first: clouds, then stars, then the gradient at the very back.
 */
export function drawSky(ctx: CanvasRenderingContext2D, w: number, h: number, pal: TownPalette, t: number, still: boolean): void {
  // soft shapes drifting by: clouds by day, a faint haze at night
  for (let i = 0; i < 5; i++) {
    const speed = still ? 0 : 3 + hash(i, 6) * 4;
    const span = w + 320;
    const x = ((hash(i, 7) * span + t * speed) % span) - 160;
    const y = (0.08 + hash(i, 8) * 0.84) * h;
    const s = 0.7 + hash(i, 9) * 0.8;
    ctx.fillStyle = pal.cloud;
    ctx.beginPath();
    for (const [dx, dy, rx, ry] of [[0, 0, 60, 16], [-34, 6, 36, 12], [38, 5, 42, 13], [6, -10, 34, 14]] as const) {
      ctx.moveTo(x + dx * s + rx * s, y + dy * s);
      ctx.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, Math.PI * 2);
    }
    ctx.fill('nonzero');
  }
  if (pal.night) {
    // AFK evening skyline: a readable moon (owner 2026-12-11) — painted before stars so it sits in the vault
    const mx = w * 0.78;
    const my = h * 0.16;
    const mr = Math.min(w, h) * 0.055;
    const halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.2);
    halo.addColorStop(0, 'rgba(255,236,210,0.55)');
    halo.addColorStop(0.35, 'rgba(255,210,180,0.18)');
    halo.addColorStop(1, 'rgba(255,200,170,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 3.2, 0, Math.PI * 2);
    ctx.fill();
    const disc = ctx.createRadialGradient(mx - mr * 0.2, my - mr * 0.25, mr * 0.1, mx, my, mr);
    disc.addColorStop(0, '#fff8ec');
    disc.addColorStop(0.7, '#f0e0c8');
    disc.addColorStop(1, '#e8d0b0');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 70; i++) {
      const x = hash(i, 1) * w;
      const y = hash(i, 2) * h;
      const tw = still ? 0.7 : 0.55 + 0.45 * Math.sin(t * (0.6 + hash(i, 3)) + i);
      ctx.globalAlpha = tw * (0.35 + hash(i, 4) * 0.5);
      oval(ctx, x, y, 0.7 + hash(i, 5) * 0.9, 0.7 + hash(i, 5) * 0.9, pal.star);
    }
    ctx.globalAlpha = 1;
  }
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, pal.skyTop);
  // warm band near the horizon (AFK dusk/night city glow under the vault)
  if (pal.night) {
    grad.addColorStop(0.55, pal.skyTop);
    grad.addColorStop(0.82, pal.skyBottom);
    grad.addColorStop(1, mixWarmHorizon(pal.skyBottom));
  } else {
    grad.addColorStop(1, pal.skyBottom);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

/** Push the night horizon toward warm city amber without rewriting the palette. */
function mixWarmHorizon(hex: string): string {
  const p = parseInt(hex.slice(1), 16);
  if (!Number.isFinite(p)) return hex;
  const r = Math.min(255, ((p >> 16) & 255) + 40);
  const g = Math.min(255, ((p >> 8) & 255) + 12);
  const b = Math.max(0, (p & 255) - 10);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

/** Darker corners at night, so the lit middle of the town draws the eye. */
export function drawVignette(ctx: CanvasRenderingContext2D, w: number, h: number, pal: TownPalette): void {
  if (!pal.night) return;
  const r = Math.hypot(w, h) / 2;
  const grad = ctx.createRadialGradient(w / 2, h / 2, r * 0.55, w / 2, h / 2, r);
  grad.addColorStop(0, 'rgba(10,12,36,0)');
  grad.addColorStop(1, 'rgba(10,12,36,0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

export interface TagOptions {
  /** What floats over the tag. */
  marker?: Marker | MoodSign;
  hover?: boolean;
  /** The player's own tag: quieter. */
  self?: boolean;
  t: number;
  still: boolean;
  font: string;
}

/**
 * What floats over a resident: cross or sad is seen before anything waiting with them (they turn the learner away);
 * in love or missing the learner only where nothing waits.
 */
export function tagSign(marker: Marker | undefined, mood: MoodSign | undefined): Marker | MoodSign | undefined {
  if (!mood || marker === 'delivery') return marker;
  return mood === 'cross' || mood === 'sad' || !marker || marker === 'heart' || marker === 'repeat' ? mood : marker;
}

const SIGN_FILL: Readonly<Record<MoodSign, string>> = { cross: '#d9483b', sad: '#4f7fd0', love: '#ff6f91', miss: '#8a78d6' };

/** A mood over a name tag: a round badge with slanted brows over a flat mouth, a tear, a heart, an hourglass. */
function drawSign(ctx: CanvasRenderingContext2D, x: number, my: number, sign: MoodSign): void {
  oval(ctx, x, my, 10.5, 10.5, SIGN_FILL[sign], '#ffffff', 1.5);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (sign === 'cross') {
    ctx.moveTo(x - 5.5, my - 4);
    ctx.lineTo(x - 1.8, my - 1.6);
    ctx.moveTo(x + 5.5, my - 4);
    ctx.lineTo(x + 1.8, my - 1.6);
    ctx.moveTo(x - 3.2, my + 4.4);
    ctx.quadraticCurveTo(x, my + 2, x + 3.2, my + 4.4);
    ctx.stroke();
  } else if (sign === 'sad') {
    ctx.moveTo(x, my - 6);
    ctx.bezierCurveTo(x + 2, my - 2.4, x + 4.4, my - 0.4, x + 4.4, my + 2);
    ctx.arc(x, my + 2, 4.4, 0, Math.PI);
    ctx.bezierCurveTo(x - 4.4, my - 0.4, x - 2, my - 2.4, x, my - 6);
    ctx.fill();
  } else if (sign === 'love') {
    heartPath(ctx, x, my + 0.5, 5.5);
    ctx.fill();
  } else {
    ctx.moveTo(x - 4, my - 5.5);
    ctx.lineTo(x + 4, my - 5.5);
    ctx.lineTo(x - 4, my + 5.5);
    ctx.lineTo(x + 4, my + 5.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.lineCap = 'butt';
}

/**
 * A name tag centred on `x`, its bottom edge at `y` (screen pixels), with the marker above it: "!" = lines not yet
 * understood, "…" = only repeats left, a heart = all understood on the first listen.
 */
export function drawTag(ctx: CanvasRenderingContext2D, pal: TownPalette, x: number, y: number, text: string, o: TagOptions): void {
  ctx.font = `600 13px ${o.font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = Math.ceil(ctx.measureText(text).width) + 16;
  const h = 21;
  const left = Math.round(x - w / 2);
  const top = Math.round(y - h);
  ctx.shadowColor = 'rgba(0,0,0,0.22)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  roundRect(ctx, left, top, w, h, h / 2);
  ctx.fillStyle = o.hover ? (pal.night ? 'rgba(52,58,104,0.96)' : '#ffffff') : pal.tagBg;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if (o.hover) {
    roundRect(ctx, left, top, w, h, h / 2);
    ctx.strokeStyle = pal.night ? '#ffe9a8' : '#6d6af0';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.fillStyle = o.self ? pal.tagMuted : pal.tagText;
  ctx.fillText(text, x, top + h / 2 + 0.5);
  if (!o.marker) return;
  const bob = o.still ? 0 : Math.sin(o.t * 3 + x * 0.05) * 2;
  const my = top - 15 + bob;
  if (o.marker === 'cross' || o.marker === 'sad' || o.marker === 'love' || o.marker === 'miss') {
    drawSign(ctx, x, my, o.marker);
    return;
  }
  if (o.marker === 'heart') {
    heartPath(ctx, x, my, 7);
    ctx.fillStyle = '#ff6f91';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    return;
  }
  if (o.marker === 'gold') {
    // the golden key (docs/town.md §45): a small round gold badge with a key in it, nothing loud
    oval(ctx, x, my, 10.5, 10.5, '#e0a800', '#ffffff', 1.5);
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x - 3.2, my - 2.2, 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 1.1, my - 0.1);
    ctx.lineTo(x + 5, my + 6);
    ctx.moveTo(x + 2.2, my + 3.2);
    ctx.lineTo(x + 4.4, my + 1);
    ctx.stroke();
    return;
  }
  if (o.marker === 'story' || o.marker === 'relisten') {
    // "Chuyện ở thị trấn": a violet bubble with a talk in it (an episode to hear), a green one with a round arrow
    // (an episode due for its re-listen)
    const story = o.marker === 'story';
    ctx.beginPath();
    ctx.arc(x, my, 11, 0, Math.PI * 2);
    ctx.moveTo(x - 4, my + 9);
    ctx.lineTo(x, my + 15);
    ctx.lineTo(x + 4, my + 9);
    ctx.closePath();
    ctx.fillStyle = story ? '#6d6af0' : '#1f9d6b';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (story) {
      for (const dx of [-4.4, 0, 4.4]) oval(ctx, x + dx, my, 1.7, 1.7, '#ffffff');
    } else {
      ctx.beginPath();
      ctx.arc(x, my, 5, -Math.PI * 0.35, Math.PI * 1.25);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      // the arrow head at the open end of the circle
      const ax = x + 5 * Math.cos(-Math.PI * 0.35);
      const ay = my + 5 * Math.sin(-Math.PI * 0.35);
      ctx.beginPath();
      ctx.moveTo(ax - 3.4, ay - 2.2);
      ctx.lineTo(ax + 1.2, ay - 3.4);
      ctx.lineTo(ax + 1.4, ay + 1.4);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    return;
  }
  // a speech bubble with "!" (new lines) or "…" (repeats only)
  const fresh = o.marker === 'new';
  ctx.beginPath();
  ctx.arc(x, my, 10, 0, Math.PI * 2);
  ctx.moveTo(x - 4, my + 8);
  ctx.lineTo(x, my + 14);
  ctx.lineTo(x + 4, my + 8);
  ctx.closePath();
  ctx.fillStyle = fresh ? '#ffb020' : pal.night ? '#4a5080' : '#ffffff';
  ctx.fill();
  if (!fresh) {
    ctx.strokeStyle = pal.night ? '#7a82b8' : '#c9cde0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, my, 10, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (fresh) {
    ctx.fillStyle = '#3a2500';
    roundRect(ctx, x - 1.6, my - 6, 3.2, 8, 1.4);
    ctx.fill();
    oval(ctx, x, my + 4.6, 1.8, 1.8, '#3a2500');
  } else {
    for (const dx of [-4.2, 0, 4.2]) oval(ctx, x + dx, my, 1.5, 1.5, pal.night ? '#d8dcf4' : '#7a8098');
  }
}

/** An emote rising over a head. `age` in seconds since it started, `at` = the top of the head on the screen. */
export function drawEmote(ctx: CanvasRenderingContext2D, kind: EmoteKind, at: Pt, age: number, still: boolean): void {
  const k = Math.min(1, age / EMOTE_SECONDS);
  // pop in, drift up, fade out
  const pop = still ? 1 : Math.min(1, age / 0.16);
  const scale = pop * (1 + (still ? 0 : 0.12 * Math.sin(age * 9) * (1 - k)));
  const rise = still ? 30 : 26 + k * 22;
  const fade = k < 0.7 ? 1 : Math.max(0, (1 - k) / 0.3);
  const x = at.x;
  const y = at.y - rise;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (kind === 'heart') {
    heartPath(ctx, 0, 0, 10);
    ctx.fillStyle = '#ff6f91';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    oval(ctx, -4, -4, 2.2, 1.6, 'rgba(255,255,255,0.8)');
  } else if (kind === 'sparkle') {
    for (const [dx, dy, s] of [[0, 0, 10], [-13, 7, 5], [12, 9, 6]] as const) {
      sparkPath(ctx, dx, dy, s);
      ctx.fillStyle = '#ffe07a';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  } else if (kind === 'question') {
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#c9cde0';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -2.5, 4.2, Math.PI * 1.05, Math.PI * 0.42);
    ctx.lineTo(0.4, 3.2);
    ctx.strokeStyle = '#6d6af0';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    oval(ctx, 0.4, 7, 1.7, 1.7, '#6d6af0');
  } else if (kind === 'smile' || kind === 'meh' || kind === 'frown') {
    // a round face: a smile, a flat mouth, or a frown
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fillStyle = kind === 'frown' ? '#b9c3dd' : '#ffd866';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    oval(ctx, -4.2, -3, 1.6, 2, '#3b3550');
    oval(ctx, 4.2, -3, 1.6, 2, '#3b3550');
    ctx.beginPath();
    if (kind === 'smile') ctx.arc(0, 1.5, 5.2, Math.PI * 0.15, Math.PI * 0.85);
    else if (kind === 'frown') ctx.arc(0, 8.5, 5, Math.PI * 1.2, Math.PI * 1.8);
    else {
      ctx.moveTo(-4.5, 5);
      ctx.lineTo(4.5, 5);
    }
    ctx.strokeStyle = '#3b3550';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();
  } else {
    for (const [dx, dy] of [[-10, 4], [0, -4], [10, 4]] as const) drawCoin(ctx, dx, dy + (still ? 0 : Math.sin(age * 10 + dx) * 2), 6.5, 0);
  }
  ctx.restore();
}

function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number): void {
  // a coin turning on its axis: its width breathes
  const w = Math.max(0.25, Math.abs(Math.cos(rot)));
  oval(ctx, x, y, r * w, r, '#e8a11a');
  oval(ctx, x, y - 0.6, r * w * 0.82, r * 0.82, '#ffd24a');
  oval(ctx, x - r * w * 0.25, y - r * 0.3, r * w * 0.22, r * 0.3, 'rgba(255,255,255,0.75)');
}

/** How long a floating text stays, in seconds. */
export const FLOAT_SECONDS = 1.3;

/** A short text ("+3") with a coin, rising over a head and fading. `at` = the top of the head on the screen. */
export function drawFloat(ctx: CanvasRenderingContext2D, text: string, at: Pt, age: number, still: boolean, font: string): void {
  const k = Math.min(1, age / FLOAT_SECONDS);
  const pop = still ? 1 : Math.min(1, age / 0.14);
  const fade = k < 0.65 ? 1 : Math.max(0, (1 - k) / 0.35);
  const y = at.y - 44 - (still ? 0 : k * 30);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(at.x, y);
  ctx.scale(0.6 + 0.4 * pop, 0.6 + 0.4 * pop);
  ctx.font = `700 17px ${font}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width;
  const total = w + 20;
  const left = -total / 2;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(40,26,0,0.85)';
  ctx.strokeText(text, left, 0.5);
  ctx.fillStyle = '#ffd24a';
  ctx.fillText(text, left, 0.5);
  oval(ctx, left + w + 12, 0, 8, 8, 'rgba(40,26,0,0.85)');
  drawCoin(ctx, left + w + 12, 0, 6.5, 0);
  ctx.restore();
}

/** The talk bubble's width, CSS px (its height over the tail: speechBubble.ts TALK_BUBBLE_ABOVE). */
export const TALK_BUBBLE_W = 46;

/**
 * The bubble over the head of whoever is speaking: no words (the learner has to HEAR them), only bars moving like
 * a voice. Centred on `x`, its tail ending at `y`.
 */
export function drawTalkBubble(ctx: CanvasRenderingContext2D, pal: TownPalette, x: number, y: number, t: number, still: boolean): void {
  const w = TALK_BUBBLE_W;
  const h = 30;
  const left = Math.round(x - w / 2);
  const top = Math.round(y - h - 7);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.25)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = pal.night ? '#f4f5ff' : '#ffffff';
  roundRect(ctx, left, top, w, h, 12);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  ctx.moveTo(x - 6, top + h - 1);
  ctx.lineTo(x, top + h + 7);
  ctx.lineTo(x + 6, top + h - 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6d6af0';
  const bars = 5;
  for (let i = 0; i < bars; i++) {
    const wave = still ? 0.55 + 0.25 * Math.sin(i * 1.9) : 0.5 + 0.5 * Math.sin(t * (7.5 + i * 1.3) + i * 1.7);
    const bh = 5 + wave * 13;
    roundRect(ctx, x - 14 + i * 6.2, top + h / 2 - bh / 2, 3.4, bh, 1.7);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * A small "…" bubble over somebody chatting with a neighbour (no words: their talk is not for the learner).
 * `age` seconds since it came (it pops in, then fades), centred on `x`, its tail at `y`.
 */
export function drawChatDots(ctx: CanvasRenderingContext2D, pal: TownPalette, x: number, y: number, age: number, life: number, still: boolean): void {
  const w = 26;
  const h = 16;
  const k = still ? 1 : Math.min(1, age / 0.15);
  const fade = Math.min(1, (life - age) / 0.3);
  if (fade <= 0) return;
  ctx.save();
  ctx.globalAlpha *= Math.max(0, fade) * 0.95;
  ctx.translate(x, y);
  ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
  const left = -w / 2;
  const top = -h - 5;
  ctx.fillStyle = pal.night ? '#eef0ff' : '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.18)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1;
  roundRect(ctx, left, top, w, h, 8);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  ctx.moveTo(-4, top + h - 1);
  ctx.lineTo(-1, top + h + 4);
  ctx.lineTo(3, top + h - 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a86c8';
  for (let i = 0; i < 3; i++) {
    const lift = still ? 0 : Math.max(0, Math.sin(age * 9 - i * 0.9)) * 1.6;
    oval(ctx, -6 + i * 6, top + h / 2 - lift, 1.7, 1.7, '#8a86c8');
  }
  ctx.restore();
}

const DUST = ['rgba(236,226,204,1)', 'rgba(214,202,181,1)'];
const CONFETTI = ['#ff8fab', '#ffd76b', '#7ad1c2', '#8fb8ff', '#c9b1ff', '#ff9f6b'];
const SPARKS = ['#ffe07a', '#ffffff', '#ffc2d4'];
const PETALS = ['#ffd3e2', '#f7a8c6'];

export function drawParticles(ctx: CanvasRenderingContext2D, list: readonly Particle[]): void {
  for (const p of list) {
    const a = particleAlpha(p);
    if (a <= 0) continue;
    ctx.globalAlpha = a;
    if (p.kind === 'coin') {
      drawCoin(ctx, p.x, p.y, p.size, p.rot);
    } else if (p.kind === 'confetti') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(p.rot * 1.7));
      ctx.fillStyle = CONFETTI[p.tint % CONFETTI.length];
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size / 1.5);
      ctx.restore();
    } else if (p.kind === 'dust') {
      oval(ctx, p.x, p.y, p.size, p.size * 0.8, DUST[p.tint % DUST.length]);
    } else if (p.kind === 'spark') {
      sparkPath(ctx, p.x, p.y, p.size);
      ctx.fillStyle = SPARKS[p.tint % SPARKS.length];
      ctx.fill();
    } else {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      oval(ctx, 0, 0, p.size, p.size * 0.55, PETALS[p.tint % PETALS.length]);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

/** The size of a name tag for `text` (the marker over it not included), CSS px. */
export function tagSize(ctx: CanvasRenderingContext2D, text: string, font: string): { w: number; h: number } {
  ctx.font = `600 13px ${font}`;
  return { w: Math.ceil(ctx.measureText(text).width) + 16, h: 21 };
}

/** A tag to place: centred on `x`, bottom edge at `y`; `above` = room it needs over itself (its marker). */
export interface TagBox {
  x: number;
  y: number;
  w: number;
  h: number;
  above: number;
  /**
   * Where the tag may go instead when there is no room above (a person near the top of the stage): the bottom edge
   * of a tag under their feet. It then goes without its marker (`below` is set).
   */
  alt?: number;
  below?: boolean;
  /** No room for it next to its owner (placeTags): not drawn. */
  hidden?: boolean;
}

/** How far a tag may be moved off its owner to make room (CSS px): further, it would seem to name somebody else. */
export const TAG_DRIFT = 12;

/**
 * Move tags so that none covers another and all stay inside the free part of the stage. Tags are taken in the order
 * given (the most important first) and keep their place; a later one that would cover them moves a little up (or,
 * with no room above, down). A tag that would have to move more than TAG_DRIFT off its owner (over a neighbour's
 * head, where it seems to name the neighbour) goes under its owner's feet when it has room there (`alt`), else it is
 * not shown (`hidden`). Mutates and returns the list.
 */
export function placeTags(tags: TagBox[], area: { x0: number; y0: number; x1: number; y1: number }): TagBox[] {
  const placed: TagBox[] = [];
  const hits = (a: TagBox, b: TagBox) =>
    Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 4 && a.y - a.h - a.above < b.y + 2 && b.y - b.h - b.above < a.y + 2;
  for (const t of tags) {
    t.x = Math.min(area.x1 - t.w / 2, Math.max(area.x0 + t.w / 2, t.x));
    if (t.alt !== undefined && t.y < area.y0 + t.h + t.above - 8) {
      // no room over the head: under the feet, without the marker (it would sit on the face)
      t.y = t.alt;
      t.above = 0;
      t.below = true;
    }
    t.y = Math.min(area.y1, Math.max(area.y0 + t.h + t.above, t.y));
    const home = t.y;
    for (let i = 0; i < 6; i++) {
      const other = placed.find((p) => hits(t, p));
      if (!other) break;
      const up = other.y - other.h - other.above - 3;
      t.y = up - t.h - t.above >= area.y0 ? up : other.y + t.h + t.above + 3;
    }
    if (Math.abs(t.y - home) > TAG_DRIFT || placed.some((p) => hits(t, p))) {
      t.y = home;
      const feet = t.alt !== undefined && !t.below ? { ...t, y: Math.min(area.y1, t.alt), above: 0 } : null;
      if (feet && !placed.some((p) => hits(feet, p))) {
        t.y = feet.y;
        t.above = 0;
        t.below = true;
      } else {
        t.hidden = true;
        continue;
      }
    }
    placed.push(t);
  }
  return tags;
}

/** How a tag moved last frame (layoutTags keeps one per tag, keyed): its eased offset off its owner, and its fade. */
export interface TagMotion {
  dy: number;
  below: boolean;
  alpha: number;
}

/** How fast a tag glides to its new place (1/s: about a fifth of a second to settle). */
export const TAG_EASE = 14;
/** How fast a tag that (re)appears fades in (1/s). */
export const TAG_FADE = 6;
/** Where that fade starts: never invisible, even in a frame drawn without time passing. */
export const TAG_FADE_FROM = 0.3;
/**
 * A tag that kept its place last frame stays ahead of a rival less than this much nearer the camera (world units):
 * two people at almost the same distance never trade places every frame.
 */
export const TAG_STICK = 0.6;

/** A tag to lay out: `rank` lower = more important (the speaker first), `depth` = distance from the camera. */
export interface TagItem {
  key: string;
  rank: number;
  depth: number;
  box: TagBox;
  /** Set by layoutTags: how opaque to draw it (0..1). */
  alpha?: number;
}

/**
 * Lay the tags out for this frame (owner, 2026-12-07: "bong bóng chat và tên nhân vật bị overlap"): the most
 * important first (lower rank: the one speaking, then the suggested one, the hovered one…; within a rank the nearer
 * the camera), each keeping its place while a later one that would cover it moves a little (placeTags, never more than
 * TAG_DRIFT off its owner). Then each tag glides to that place instead of jumping (eased offset off its owner, so it
 * still follows a walking owner exactly), and a tag that just appeared or flipped under the feet fades in. With
 * `still` (reduced motion) it snaps. Mutates the boxes (y = where to draw) and sets `alpha`; forgets tags not seen.
 * Returns the items in drawing order: the least important first, so the most important is drawn on top.
 */
export function layoutTags(items: TagItem[], area: { x0: number; y0: number; x1: number; y1: number }, motion: Map<string, TagMotion>, dt: number, still: boolean): TagItem[] {
  const key = (it: TagItem) => {
    const m = motion.get(it.key);
    // kept its place last frame: a little ahead of a rival at almost the same distance
    return it.depth - (m && !m.below && Math.abs(m.dy) < 0.5 ? TAG_STICK : 0);
  };
  const order = items
    .map((it, i) => ({ it, i, k: key(it) }))
    .sort((a, b) => a.it.rank - b.it.rank || a.k - b.k || a.i - b.i)
    .map((x) => x.it);
  const homes = order.map((it) => it.box.y);
  placeTags(
    order.map((it) => it.box),
    area,
  );
  const ease = still ? 1 : 1 - Math.exp(-Math.max(0, dt) * TAG_EASE);
  const fade = still ? 1 : Math.max(0, dt) * TAG_FADE;
  const seen = new Set<string>();
  order.forEach((it, i) => {
    const b = it.box;
    if (b.hidden) return;
    seen.add(it.key);
    const target = b.y - homes[i];
    const below = !!b.below;
    const m = motion.get(it.key);
    if (!m || m.below !== below) {
      // new, or moved under the feet / back over the head: put there at once, faded in
      motion.set(it.key, { dy: target, below, alpha: still ? 1 : TAG_FADE_FROM });
      b.y = homes[i] + target;
    } else {
      m.dy += (target - m.dy) * ease;
      if (Math.abs(target - m.dy) < 0.05) m.dy = target;
      m.alpha = Math.min(1, m.alpha + fade);
      b.y = homes[i] + m.dy;
    }
    it.alpha = motion.get(it.key)!.alpha;
  });
  for (const k of [...motion.keys()]) if (!seen.has(k)) motion.delete(k);
  return order.reverse();
}
