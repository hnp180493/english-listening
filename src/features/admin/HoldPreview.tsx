// Two sheets on the admin page (dev server), for pictures (town-shot.mjs; the stage itself is too slow on the software
// renderer to look at a hand): `…?brolly`, the umbrella in the hand (chars/vrmBody.ts, chars/quatBody.ts,
// chars/person.ts: the fist round the shaft, the canopy over the head) on a young avatar, two old Quaternius bodies, a
// child and the code body, standing, walking and waving, with a close look at the hand; `…?kids`, a grown-up beside a
// schoolchild and a toddler (their proportions: data/townQuat.ts, chars/vrmBody.ts kidBuild) from the front and half
// turned, their faces, and a walk. Everybody is dressed as the town dresses them (vrmPeople.ts avatarOf).

import { useEffect, useRef, useState } from 'react';
import { Group, Vector3 } from 'three';
import { CITY_LOOKS } from '../town/city/cityLooks';
import { canvasOf, charStudio, paint } from '../town/three/offscreen';
import { castLook, passerLook, profileLook } from '../town/three/chars/looks';
import { createPerson, type Character3DPlus } from '../town/three/chars/person';
import { avatarOf } from '../town/three/chars/vrmPeople';
import { Umbrellas } from '../town/three/scene/umbrellas';
import type { CharAction, CharacterLook } from '../town/three/contracts';

const at = new Vector3();
const BROLLY = typeof window !== 'undefined' && window.location.hash.includes('brolly');

interface Fig {
  name: string;
  id: string;
  look: CharacterLook;
  classic?: boolean;
}

const kid = (toddler: boolean, n = 5): CharacterLook => {
  const base = passerLook(n, true);
  return { ...base, scale: (base.scale ?? 0.75) * (toddler ? 0.78 : 1) };
};

const BROLLY_WHO: readonly Fig[] = [
  { name: 'young f', id: 'player', look: profileLook({ gender: 'female', skin: '#efc29c', hair: 'long', hairColor: '#3b2a22' }) },
  { name: 'young m', id: 'player', look: profileLook({ gender: 'male', skin: '#f1cba9', hair: 'short', hairColor: '#3b2a22' }) },
  { name: 'Grace', id: 'home', look: castLook('home') },
  { name: 'Hal', id: 'hal', look: CITY_LOOKS.hal },
  { name: 'child', id: 'kid-a', look: kid(false) },
  { name: 'classic', id: 'player', look: castLook('player'), classic: true },
];
interface Shot {
  name: string;
  action: CharAction;
  speed: number;
  seconds: number;
  /** The camera: 'q' half turned from the front, 'hand' close on the right hand, 'side' from the right, 'back'. */
  view: 'q' | 'hand' | 'side' | 'back' | 'front';
  /** For 'hand': where from (radians round the body; π − 0.6 is its right front). */
  yaw?: number;
}
/** `…?brolly=hand`: only the hand, large, from four sides. */
const HAND_ONLY = typeof window !== 'undefined' && window.location.hash.includes('brolly=hand');
const BROLLY_SHOTS: readonly Shot[] = HAND_ONLY
  ? [
      { name: 'right front', action: 'idle', speed: 0, seconds: 1.6, view: 'hand' },
      { name: 'front', action: 'idle', speed: 0, seconds: 1.6, view: 'hand', yaw: Math.PI / 2 - 0.2 },
      { name: 'outside', action: 'idle', speed: 0, seconds: 1.6, view: 'hand', yaw: Math.PI + 0.5 },
      { name: 'walk', action: 'walk', speed: 1.6, seconds: 1.7, view: 'hand', yaw: Math.PI - 0.3 },
    ]
  : [
  { name: 'stand', action: 'idle', speed: 0, seconds: 1.6, view: 'q' },
  { name: 'hand', action: 'idle', speed: 0, seconds: 1.6, view: 'hand' },
  { name: 'side', action: 'idle', speed: 0, seconds: 1.6, view: 'side' },
  { name: 'walk', action: 'walk', speed: 1.6, seconds: 1.45, view: 'q' },
  { name: 'walk hand', action: 'walk', speed: 1.6, seconds: 1.7, view: 'hand' },
  { name: 'wave', action: 'wave', speed: 0, seconds: 0.85, view: 'front' },
  { name: 'back', action: 'idle', speed: 0, seconds: 1.6, view: 'back' },
    ];

async function dress(ch: Character3DPlus, classic: boolean): Promise<void> {
  if (classic) return;
  const { who, quat } = avatarOf(ch.id, ch.look);
  if (quat) {
    const { wearQuat } = await import('../town/three/chars/quatBody');
    await wearQuat(ch, quat);
  } else {
    const { wearVrm } = await import('../town/three/chars/vrmBody');
    await wearVrm(ch, who.url, who);
  }
}

const topOf = (ch: Character3DPlus) => Math.max(0.1, ch.headTop(at).y - ch.root.position.y);

function shoot(c: HTMLCanvasElement | null, group: Group, look: Vector3, dist: number, yaw: number, rise: number, w: number, h: number): void {
  if (!c) return;
  const st = charStudio();
  st.scene.add(group);
  group.updateMatrixWorld(true);
  const cam = st.camera;
  cam.aspect = w / h;
  cam.fov = 24;
  cam.position.set(look.x + Math.cos(yaw) * dist, look.y + rise, look.z + Math.sin(yaw) * dist);
  cam.near = 0.005;
  cam.far = 30;
  cam.lookAt(look);
  cam.updateProjectionMatrix();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const out = canvasOf(w * dpr, h * dpr);
  const ok = paint(st, out);
  st.scene.remove(group);
  const ctx = c.getContext('2d');
  if (!ok || !ctx) return;
  c.width = out.width;
  c.height = out.height;
  ctx.drawImage(out, 0, 0);
}

async function drawBrolly(c: HTMLCanvasElement | null, f: Fig, s: Shot, w: number, h: number): Promise<void> {
  const ch = createPerson(f.id, f.look) as Character3DPlus;
  await dress(ch, !!f.classic);
  // facing +z (the camera's side at yaw π/2)
  ch.setHeading(Math.PI / 2, true);
  ch.animator.umbrellaWant = true;
  ch.setAction(s.action);
  const dt = 1 / 60;
  for (let t = 0; t < s.seconds; t += dt) {
    ch.root.position.z += s.speed * dt;
    ch.update(dt, s.speed);
  }
  ch.root.position.set(0, 0, 0);
  const group = new Group();
  group.add(ch.root);
  group.updateMatrixWorld(true);
  const brolly = new Umbrellas();
  brolly.begin();
  const held = ch.umbrella();
  if (held) brolly.add(held, f.name);
  brolly.end();
  group.add(brolly.mesh);
  const top = topOf(ch);
  const tan = Math.tan((24 * Math.PI) / 360);
  if (s.view === 'hand') {
    const g = held ? held.getWorldPosition(new Vector3()) : new Vector3(0, top * 0.7, 0);
    // from the body's right front (its right is −x when it faces +z)
    shoot(c, group, g, (top * (HAND_ONLY ? 0.16 : 0.2)) / tan, s.yaw ?? Math.PI - 0.6, top * 0.05, w, h);
  } else {
    const span = top * 1.5;
    const mid = new Vector3(0, top * 0.62, 0);
    const yaw = s.view === 'q' ? Math.PI / 2 - 0.5 : s.view === 'side' ? Math.PI : s.view === 'back' ? -Math.PI / 2 + 0.3 : Math.PI / 2 - 0.1;
    shoot(c, group, mid, (span * 0.5) / tan, yaw, top * 0.12, w, h);
  }
  brolly.dispose();
  ch.dispose();
}

/** The children's sheet: who stands beside whom. */
const GROWN: Fig = { name: 'grown-up', id: 'player', look: profileLook({ gender: 'female', skin: '#efc29c', hair: 'long', hairColor: '#3b2a22' }) };
/** The first passer-by child with a boy's hair, from `from` on. */
const boy = (from: number): number => {
  for (let n = from; n < from + 60; n++) if (['short', 'spiky', 'curly', 'bald'].includes(passerLook(n, true).hair.style)) return n;
  return from;
};
const KIDS: readonly Fig[] = [
  { name: 'child girl', id: 'kid-a', look: kid(false, 5) },
  { name: 'child boy', id: 'kid-b', look: kid(false, boy(1)) },
  { name: 'toddler girl', id: 'kid-c', look: kid(true, 12) },
  { name: 'toddler boy', id: 'kid-d', look: kid(true, boy(20)) },
];

async function drawKids(cs: readonly (HTMLCanvasElement | null)[], classic: boolean, figs: readonly Fig[] = [GROWN, ...KIDS], w = 460, h = 280): Promise<void> {
  const people = figs.map((f) => createPerson(f.id, f.look) as Character3DPlus);
  for (const p of people) await dress(p, classic);
  const group = new Group();
  people.forEach((p, i) => {
    p.setHeading(Math.PI / 2, true);
    p.root.position.set((i - (figs.length - 1) / 2) * 0.3 * (classic ? 1.4 : 1), 0, 0);
    for (let t = 0; t < 0.6; t += 1 / 60) p.update(1 / 60, 0);
    group.add(p.root);
  });
  const top = topOf(people[0]);
  const tan = Math.tan((24 * Math.PI) / 360);
  shoot(cs[0], group, new Vector3(0, top * 0.5, 0), (top * 0.62) / tan, Math.PI / 2, top * 0.05, w, h);
  shoot(cs[1], group, new Vector3(0, top * 0.5, 0), (top * 0.62) / tan, Math.PI / 2 - 0.7, top * 0.2, w, h);
  // faces: each child close
  for (let i = 1; i < people.length; i++) {
    const t = topOf(people[i]);
    const pos = people[i].root.position;
    shoot(cs[1 + i], group, new Vector3(pos.x, t * 0.82, 0), (t * 0.24) / tan, Math.PI / 2 - 0.25, t * 0.02, 160, 160);
  }
  // the children alone, close, half turned (after the faces)
  const kids = people.slice(1);
  const kx = kids.reduce((a, p) => a + p.root.position.x, 0) / Math.max(1, kids.length);
  const kt = Math.max(...kids.map(topOf));
  shoot(cs[people.length + 1] ?? null, group, new Vector3(kx, kt * 0.5, 0), (kt * 0.62) / tan, Math.PI / 2 - 0.45, kt * 0.15, w, h);
  for (const p of people) p.dispose();
}

/** A child walking, from the side: a few moments of a step. */
async function drawKidWalk(cs: readonly (HTMLCanvasElement | null)[], f: Fig): Promise<void> {
  const ch = createPerson(f.id, f.look) as Character3DPlus;
  await dress(ch, false);
  ch.setHeading(Math.PI / 2, true);
  ch.setAction('walk');
  const pace = 1.2;
  let z = 0;
  const step = (dt: number) => {
    z += pace * dt;
    ch.root.position.set(0, 0, z);
    ch.update(dt, pace);
  };
  for (let t = 0; t < 1.5; t += 1 / 60) step(1 / 60);
  const group = new Group();
  group.add(ch.root);
  const tan = Math.tan((24 * Math.PI) / 360);
  for (const c of cs) {
    for (let k = 0; k < 5; k++) step(1 / 60);
    const top = topOf(ch);
    shoot(c, group, new Vector3(0, top * 0.5, z), (top * 0.65) / tan, 0, top * 0.05, 130, 200);
  }
  ch.dispose();
}

/** `…?kids=big`: a grown-up with a child and a toddler, large. */
const BIG = typeof window !== 'undefined' && window.location.hash.includes('kids=big');
const CW = HAND_ONLY ? 240 : 140;
const CH = HAND_ONLY ? 240 : 200;

export default function HoldPreview() {
  const cells = useRef<(HTMLCanvasElement | null)[]>([]);
  const [note, setNote] = useState('');
  useEffect(() => {
    const live = { gone: false };
    void (async () => {
      try {
        if (BROLLY) {
          for (let i = 0; i < BROLLY_WHO.length && !live.gone; i++)
            for (let k = 0; k < BROLLY_SHOTS.length && !live.gone; k++) await drawBrolly(cells.current[i * BROLLY_SHOTS.length + k], BROLLY_WHO[i], BROLLY_SHOTS[k], CW, CH);
        } else if (BIG) {
          await drawKids([...cells.current.slice(0, 4), cells.current[8]], false, [GROWN, KIDS[0], KIDS[3]], 560, 420);
          await drawKids([...cells.current.slice(4, 8), cells.current[9]], false, [GROWN, KIDS[1], KIDS[2]], 560, 420);
        } else {
          await drawKids(cells.current.slice(0, 6), false);
          await drawKids(cells.current.slice(6, 12), true);
          await drawKidWalk(cells.current.slice(12, 18), KIDS[0]);
          await drawKidWalk(cells.current.slice(18, 24), KIDS[2]);
        }
        if (!live.gone) {
          setNote('xong');
          document.body.dataset.holdDone = '1';
        }
      } catch (e) {
        if (!live.gone) setNote(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      live.gone = true;
    };
  }, []);
  const cv = (i: number, w: number, h: number) => <canvas key={i} ref={(el) => void (cells.current[i] = el)} className="adm-pic" style={{ width: w, height: h }} />;
  if (BROLLY)
    return (
      <div className="stack-md" data-hold={note}>
        {BROLLY_WHO.map((f, i) => (
          <section key={f.name} className="stack-sm">
            <h3 className="adm-sub">{f.name}</h3>
            <div className="adm-look-pair">{BROLLY_SHOTS.map((_, k) => cv(i * BROLLY_SHOTS.length + k, CW, CH))}</div>
          </section>
        ))}
      </div>
    );
  if (BIG)
    return (
      <div className="stack-md" data-hold={note}>
        <div className="adm-look-pair">{[0, 1].map((i) => cv(i, 560, 420))}</div>
        <div className="adm-look-pair">{[4, 5].map((i) => cv(i, 560, 420))}</div>
        <div className="adm-look-pair">{[2, 3, 6, 7].map((i) => cv(i, 200, 200))}</div>
        <div className="adm-look-pair">{[8, 9].map((i) => cv(i, 560, 420))}</div>
      </div>
    );
  return (
    <div className="stack-md" data-hold={note}>
      <div className="adm-look-pair">{[0, 1].map((i) => cv(i, 460, 280))}</div>
      <div className="adm-look-pair">{[2, 3, 4, 5].map((i) => cv(i, 160, 160))}</div>
      <div className="adm-look-pair">{[6, 7].map((i) => cv(i, 460, 280))}</div>
      <div className="adm-look-pair">{[12, 13, 14, 15, 16, 17].map((i) => cv(i, 130, 200))}</div>
      <div className="adm-look-pair">{[18, 19, 20, 21, 22, 23].map((i) => cv(i, 130, 200))}</div>
    </div>
  );
}
