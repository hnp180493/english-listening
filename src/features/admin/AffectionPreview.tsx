// "Thân mật" on the admin page (`…?hug`): every act of two (features/town/affection, three/chars/pairPose.ts) stopped at
// its key moment, for pictures (owner, 2026-12-05: "ôm hun hít gửi ảnh tao xem"): a man and a woman (avatars), two men
// (avatars), the round code bodies, and a grown-up with a child and a toddler (Quaternius bodies). Each act seen from
// the side and half turned. The two stand as the stage puts them (affection/pairStage.ts): the same gaps, lift, carry.

import { useEffect, useRef, useState } from 'react';
import { Vector3 } from 'three';
import { canvasOf, charStudio, paint } from '../town/three/offscreen';
import { createPerson, type Character3DPlus } from '../town/three/chars/person';
import { pairDrive, type PairAct } from '../town/three/chars/pairPose';
import { armSize } from '../town/three/chars/armSize';
import { passerLook, profileLook } from '../town/three/chars/looks';
import { avatarOf } from '../town/three/chars/vrmPeople';
import { carrySpot, DECLINE_BACK, DECLINE_SPEC, DECLINE_TURN, declineAway, declineStep, KID_SPECS, liftHeight, pairGap, PARTNER_SPECS, tossHeight, type ActSpec } from '../town/affection/pairStage';
import type { CharacterLook } from '../town/three/contracts';

const at = new Vector3();

interface Pair {
  name: string;
  a: { id: string; look?: CharacterLook };
  b: { id: string; look?: CharacterLook; toddler?: boolean };
  classic?: boolean;
  kid?: boolean;
}

const kidLook = (toddler: boolean): CharacterLook => {
  const base = passerLook(5, true);
  return { ...base, scale: (base.scale ?? 0.8) * (toddler ? 0.78 : 1) };
};

const PAIRS: readonly Pair[] = [
  { name: 'Nam + nữ', a: { id: 'player', look: profileLook({ gender: 'male', skin: '#f1cba9', hair: 'spiky', hairColor: '#3b2a22' }) }, b: { id: 'cafe' } },
  { name: 'Hai nam', a: { id: 'player', look: profileLook({ gender: 'male', skin: '#dba67f', hair: 'short', hairColor: '#1c1818' }) }, b: { id: 'square' } },
  { name: 'Kiểu cũ', a: { id: 'player', look: profileLook({ gender: 'female', skin: '#f6d3b8', hair: 'bob', hairColor: '#8a4f2f' }) }, b: { id: 'school' }, classic: true },
  { name: 'Người lớn + con', a: { id: 'player', look: profileLook({ gender: 'female', skin: '#efc29c', hair: 'long', hairColor: '#3b2a22' }) }, b: { id: 'kid-a', look: kidLook(false) }, kid: true },
  { name: 'Người lớn + bé', a: { id: 'player', look: profileLook({ gender: 'male', skin: '#efc29c', hair: 'short', hairColor: '#3b2a22' }) }, b: { id: 'kid-b', look: kidLook(true), toddler: true }, kid: true },
];

const PARTNER: readonly { name: string; spec: ActSpec }[] = [
  { name: 'Ôm', spec: PARTNER_SPECS.hug },
  { name: 'Hôn má', spec: PARTNER_SPECS.cheek },
  { name: 'Hôn', spec: PARTNER_SPECS.kiss },
  { name: 'Nắm tay', spec: PARTNER_SPECS.hands },
  { name: 'Tựa vai', spec: PARTNER_SPECS.lean },
  { name: 'Bế bổng', spec: PARTNER_SPECS.lift },
  { name: 'Đập tay', spec: PARTNER_SPECS.five },
  { name: 'Từ chối: giơ tay chặn', spec: { ...DECLINE_SPEC, key: 0.28 } },
  { name: 'Từ chối: quay đi', spec: DECLINE_SPEC },
];
const KIDS: readonly { name: string; spec: ActSpec }[] = [
  { name: 'Ôm', spec: KID_SPECS.hug },
  { name: 'Bế lên', spec: KID_SPECS.carry },
  { name: 'Xoa đầu', spec: KID_SPECS.pat },
  { name: 'Đập tay', spec: KID_SPECS.five },
  { name: 'Tung lên', spec: KID_SPECS.toss },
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

const tallOf = (ch: Character3DPlus) => Math.max(0.1, ch.headTop(at).y - ch.root.position.y);

/** One act of a pair, posed as the stage poses it, drawn from `view` (0 side on, 1 half turned). */
async function drawAct(cs: readonly (HTMLCanvasElement | null)[], pair: Pair, act: { spec: ActSpec }, w: number, h: number): Promise<void> {
  const A = createPerson(pair.a.id, pair.a.look) as Character3DPlus;
  const B = createPerson(pair.b.id, pair.b.look) as Character3DPlus;
  await dress(A, !!pair.classic);
  await dress(B, !!pair.classic);
  const spec = act.spec;
  const pose: PairAct = spec.pose;
  // stand them and let the bodies settle a moment before measuring
  for (const ch of [A, B]) {
    ch.setHeading(0, true);
    for (let t = 0; t < 0.3; t += 1 / 60) ch.update(1 / 60, 0);
  }
  const tall = tallOf(A);
  const tallB = tallOf(B);
  const gap = pairGap(spec, pair.kid ? tall * 0.7 : tall, !!pair.classic);
  let ha = 0;
  let hb = Math.PI;
  let ax = -gap / 2;
  let az = 0;
  let bx = gap / 2;
  let bz = 0;
  let bUp = 0;
  let sideA: 1 | -1 = 1;
  let sideB: 1 | -1 = -1;
  let bAction: 'idle' | 'sit' = 'idle';
  if (spec.side) {
    // side by side, facing +z (the camera): the other one on the learner's right (−x)
    ha = hb = Math.PI / 2;
    ax = gap / 2;
    bx = -gap / 2;
    sideA = -1;
    sideB = 1;
  } else if (pose === 'carry') {
    const spot = carrySpot(tall);
    // the learner facing +x: their left is −z (a body's left on the ground is (sin h, −cos h))
    ax = 0;
    bx = spot.ahead;
    bz = -spot.side;
    // turned to the grown-up (whose left is −z): as the stage turns them
    hb = 0.95;
    const seat = tallB * 0.22;
    B.setSeatHeight(seat);
    bUp = spot.up - seat;
    bAction = 'sit';
  } else if (pose === 'lift') {
    bUp = liftHeight(spec.key, tallB);
  } else if (pose === 'toss') {
    bUp = tall * 0.3 + tossHeight(spec.key, tall);
  }
  const pitch = pair.kid ? Math.atan2(tallB * 0.95 - tall * 0.78, Math.max(0.1, gap)) : Math.atan2(tallB - tall, Math.max(0.08, gap) * 1.6);
  const kiss = pose === 'kiss';
  const hold = pose === 'hands' && !pair.classic;
  A.animator.pair = pairDrive({ act: pose, role: 'a', k: spec.key, w: 1, side: spec.side ? sideA : kiss ? 1 : sideA, pitch, reach: hold ? { gap, me: armSize(A.root, tall), other: armSize(B.root, tallB) } : undefined });
  B.animator.pair = pairDrive({ act: pose, role: 'b', k: spec.key, w: 1, side: spec.side ? sideB : kiss ? -1 : sideB, pitch: -pitch, reach: hold ? { gap, me: armSize(B.root, tallB), other: armSize(A.root, tall) } : undefined });
  // lean: the other one leans on the learner (the learner a man: she leans on him)
  if (pose === 'lean') {
    A.animator.pair = pairDrive({ act: pose, role: 'b', k: spec.key, w: 1, side: sideA });
    B.animator.pair = pairDrive({ act: pose, role: 'a', k: spec.key, w: 1, side: sideB });
  }
  if (pose === 'decline') {
    // (turned to the camera's side: from facing −x to +z)
    sideB = 1;
    hb -= DECLINE_TURN * declineAway(spec.key);
    bx += DECLINE_BACK * declineStep(spec.key);
  }
  A.root.position.set(ax, 0, az);
  B.root.position.set(bx, bUp, bz);
  A.setHeading(ha, true);
  B.setHeading(hb, true);
  B.setAction(bAction);
  for (let t = 0; t < 1.2; t += 1 / 60) {
    A.root.position.set(ax, 0, az);
    B.root.position.set(bx, bUp, bz);
    A.update(1 / 60, 0);
    B.update(1 / 60, 0);
  }
  const st = charStudio();
  st.scene.add(A.root, B.root);
  A.root.updateMatrixWorld(true);
  B.root.updateMatrixWorld(true);
  const cam = st.camera;
  cam.aspect = w / h;
  cam.fov = 24;
  const top = Math.max(tall, tallB + bUp) * 1.15;
  // `…&face`: the heads only, to see a kiss meet (2026-12-14)
  const mid = FACE ? top * 0.8 : top * 0.5;
  const dist = ((FACE ? top * 0.13 : top * 0.62) / Math.tan((cam.fov * Math.PI) / 360));
  // side on to a face-to-face pair (+z), a little turned; then from the learner's front-left (a child carried there).
  // A side-by-side pair: from the front, then from higher and to the side
  const yaws = FACE ? [Math.PI / 2, -Math.PI / 2] : spec.side ? [Math.PI / 2 - 0.35, Math.PI / 2 + 0.7] : [Math.PI / 2 - 0.12, -0.65];
  const cx = (ax + bx) / 2;
  const cz = (az + bz) / 2;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  for (let v = 0; v < cs.length; v++) {
    const c = cs[v];
    if (!c) continue;
    const yaw = yaws[v] ?? yaws[0];
    cam.position.set(cx + Math.cos(yaw) * dist, mid + dist * (FACE ? 0 : v ? 0.3 : 0.12), cz + Math.sin(yaw) * dist);
    cam.near = 0.02;
    cam.far = 30;
    cam.lookAt(cx, mid, cz);
    cam.updateProjectionMatrix();
    const out = canvasOf(w * dpr, h * dpr);
    const ok = paint(st, out);
    const ctx = c.getContext('2d');
    if (!ok || !ctx) continue;
    c.width = out.width;
    c.height = out.height;
    ctx.drawImage(out, 0, 0);
  }
  st.scene.remove(A.root, B.root);
  A.dispose();
  B.dispose();
}

/** `…?hug=2`: only that pair (0-based), drawn larger. */
const ONLY = typeof window !== 'undefined' ? /[?&]hug=(\d)/.exec(window.location.hash)?.[1] : undefined;
const SHOWN = ONLY !== undefined ? PAIRS.filter((_, i) => i === Number(ONLY)) : PAIRS;
/** `…?hug=0&face`: framed on the heads. */
const FACE = typeof window !== 'undefined' && /[?&]face/.test(window.location.hash);
const W = ONLY !== undefined ? 220 : 150;
const H = ONLY !== undefined ? 300 : 210;

export default function AffectionPreview() {
  const cells = useRef<(HTMLCanvasElement | null)[][]>(SHOWN.map(() => []));
  const [note, setNote] = useState('');
  useEffect(() => {
    const live = { gone: false };
    void (async () => {
      try {
        for (let i = 0; i < SHOWN.length && !live.gone; i++) {
          const acts = SHOWN[i].kid ? KIDS : PARTNER;
          for (let k = 0; k < acts.length && !live.gone; k++) {
            await drawAct([cells.current[i][k * 2], cells.current[i][k * 2 + 1]], SHOWN[i], acts[k], W, H);
          }
        }
        if (!live.gone) {
          setNote('xong');
          document.body.dataset.hugDone = '1';
        }
      } catch (e) {
        if (!live.gone) setNote(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      live.gone = true;
    };
  }, []);
  return (
    <div className="stack-md" data-hug={note}>
      <p className="adm-scene">Mỗi động tác dừng ở khoảnh khắc chính, đứng đúng khoảng cách như trong thị trấn.</p>
      {SHOWN.map((pair, i) => (
        <section key={pair.name} className="stack-sm">
          <h3 className="adm-sub">{pair.name}</h3>
          <ul className="adm-faces">
            {(pair.kid ? KIDS : PARTNER).map((act, k) => (
              <li key={act.name} className="adm-model">
                <div className="adm-look-pair">
                  <canvas ref={(el) => void (cells.current[i][k * 2] = el)} className="adm-pic" style={{ width: W, height: H }} />
                  <canvas ref={(el) => void (cells.current[i][k * 2 + 1] = el)} className="adm-pic" style={{ width: W, height: H }} />
                </div>
                <span className="adm-scene">{act.name}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
