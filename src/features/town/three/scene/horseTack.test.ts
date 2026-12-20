// The reins and the stirrups (horse3d.ts updateTack, docs/town.md §51): each rein from its bit ring along the side of
// the neck to the rider's hand, never through the neck or the head (owner 2026-12-19: "dây xuyên qua cổ con ngựa").
import { describe, expect, it } from 'vitest';
import { BufferAttribute, Matrix4, MeshBasicMaterial, Vector3, type Mesh } from 'three';
import { BIT, makeHorse, NECK_AT, REIN_VIA, REST_HANDS, reinPath, updateTack } from './horse3d';

/** The neck (neck units): a cylinder from (-0.012, -0.008) to (0.212, 0.248), radius 0.085 at the bottom to 0.055 at the top. */
const NECK_A = new Vector3(-0.012, -0.008, 0);
const NECK_B = new Vector3(0.212, 0.248, 0);

function inNeck(p: Vector3, pad: number): boolean {
  const ab = NECK_B.clone().sub(NECK_A);
  const t = p.clone().sub(NECK_A).dot(ab) / ab.lengthSq();
  if (t < 0 || t > 1) return false;
  const r = 0.085 + (0.055 - 0.085) * t;
  return p.distanceTo(NECK_A.clone().addScaledVector(ab, t)) < r + pad;
}

/** The head (neck units): a box 0.27 × 0.1 × 0.105 round (0.27, 0.22), turned -0.95 about z; the muzzle a ball at (0.35, 0.11). */
const HEAD_INV = new Matrix4().makeRotationZ(-0.95).setPosition(0.27, 0.22, 0).invert();

function inHead(p: Vector3, pad: number): boolean {
  const q = p.clone().applyMatrix4(HEAD_INV);
  if (Math.abs(q.x) < 0.135 + pad && Math.abs(q.y) < 0.05 + pad && Math.abs(q.z) < 0.0525 + pad) return true;
  const m = p.clone().sub(new Vector3(0.35, 0.11, 0));
  return Math.hypot(m.x / 0.058, m.y / (0.058 * 0.85), m.z / (0.058 * 0.9)) < 1 + pad / 0.05;
}

const pts = Array.from({ length: 21 }, () => new Vector3());

describe('the reins', () => {
  it('a rein starts at the bit, passes the side of the neck half way, and ends in the hand', () => {
    const bit = new Vector3(1, 0, 0);
    const via = new Vector3(0, 1, 0.5);
    const hand = new Vector3(-1, 0.5, 0.2);
    reinPath(bit, via, hand, pts);
    expect(pts[0].distanceTo(bit)).toBeLessThan(1e-9);
    expect(pts[10].distanceTo(via)).toBeLessThan(1e-9);
    expect(pts[20].distanceTo(hand)).toBeLessThan(1e-9);
  });

  it('wherever the hands are over the withers, neither rein goes through the neck or the head', () => {
    let tried = 0;
    for (const side of [1, -1]) {
      for (let hx = 0.02; hx <= 0.22; hx += 0.05) {
        for (let hy = 0.7; hy <= 0.9; hy += 0.05) {
          for (const hz of [0.02, 0.06, 0.1, 0.14]) {
            // the hand from the trunk's units into the neck's (the neck hangs at NECK_AT, unturned at rest)
            const hand = new Vector3(hx - NECK_AT.x, hy - NECK_AT.y, side * hz);
            const bit = new Vector3(BIT.x, BIT.y, side * BIT.z);
            const via = new Vector3(REIN_VIA.x, REIN_VIA.y, side * REIN_VIA.z);
            reinPath(bit, via, hand, pts);
            // (the first stretch leaves the ring at the mouth's corner: it touches the head by design)
            for (const p of pts.slice(3)) {
              expect(inNeck(p, 0.005), `neck at ${p.toArray()} hand ${hand.toArray()}`).toBe(false);
              expect(inHead(p, 0.003), `head at ${p.toArray()} hand ${hand.toArray()}`).toBe(false);
            }
            tried++;
          }
        }
      }
    }
    expect(tried).toBeGreaterThan(100);
    // and the resting hands are among the places tried
    expect(REST_HANDS.x).toBeGreaterThanOrEqual(0.02);
  });

  it('each rein keeps to its own side of the neck, close along it, never over the crest to the other side', () => {
    // (owner 2026-12-19: "sao cầm dây cương chéo vậy?": the far rein showed over the mane, as if crossed)
    for (const side of [1, -1]) {
      for (let hx = 0.02; hx <= 0.22; hx += 0.05) {
        for (let hy = 0.7; hy <= 0.9; hy += 0.05) {
          for (const hz of [0.02, 0.06, 0.1, 0.14]) {
            const hand = new Vector3(hx - NECK_AT.x, hy - NECK_AT.y, side * hz);
            const bit = new Vector3(BIT.x, BIT.y, side * BIT.z);
            const via = new Vector3(REIN_VIA.x, REIN_VIA.y, side * REIN_VIA.z);
            reinPath(bit, via, hand, pts);
            for (const p of pts) expect(side * p.z, `rein at ${p.toArray()} hand ${hand.toArray()}`).toBeGreaterThan(0.015);
            // half way back it lies by the neck's side (within a strap's width of it), not hanging out in the air
            const dz = side * pts[10].z;
            expect(dz).toBeLessThan(0.074 + 0.012);
          }
        }
      }
    }
  });

  it('drawn on a horse, a rein ends in the rider’s hand wherever the horse stands and faces', () => {
    const horse = makeHorse(3, new MeshBasicMaterial()) as Mesh;
    horse.position.set(12, 0, 7);
    horse.rotation.y = 0.8;
    horse.updateMatrixWorld(true);
    const handL = horse.localToWorld(new Vector3(0.12, 0.8, 0.07));
    const handR = horse.localToWorld(new Vector3(0.12, 0.8, -0.07));
    updateTack(horse, { handL, handR, footL: null, footR: null });
    const tack = horse.getObjectByName('horse-tack') as Mesh;
    const pos = tack.geometry.getAttribute('position') as BufferAttribute;
    // the left rein's last four vertices are round the hand (horse units)
    const end = new Vector3();
    for (let i = 0; i < 4; i++) end.add(new Vector3().fromBufferAttribute(pos, 11 * 4 - 4 + i));
    end.multiplyScalar(0.25);
    expect(end.distanceTo(new Vector3(0.12, 0.8, 0.07))).toBeLessThan(1e-4);
    for (let i = 0; i < pos.count; i++) expect(Number.isFinite(pos.getX(i) + pos.getY(i) + pos.getZ(i))).toBe(true);
  });
});
