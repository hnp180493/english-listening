// "Xem từng người" on the admin page (`…?model` or `…?model=grace`), in the deployed app too: one person of the town or
// Westbay on a live stage. Drag to turn, wheel or two fingers to zoom; what they wear (everyday, the wedding's, a hat,
// something held), what they do (stand, walk, sit, talk…) and the face they make. The person is made and dressed by the
// game's own code (createPerson, avatarOf, wearVrm / wearQuat: the same files and the same lines), so what shows here is
// what the game shows. Their drawn portrait stands beside, showing the same face.

import { useEffect, useMemo, useRef, useState } from 'react';
import { AmbientLight, BoxGeometry, CircleGeometry, DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FACE_MOODS, type FaceMood } from '../../core/town/faceMood';
import { tl } from '../../i18n';
import { sheetCell } from '../town/portraitSheet';
import { avatarOf } from '../town/three/chars/vrmPeople';
import { createPerson, type Character3DPlus } from '../town/three/chars/person';
import { Umbrellas } from '../town/three/scene/umbrellas';
import { dressIn, VIEWER_CLOTHES, VIEWER_HATS, VIEWER_HELD, VIEWER_MOTIONS } from './viewerOutfits';
import { PERSON_GROUPS, personFromAddress, viewerPeople } from './viewerPeople';

/** What the viewer is asked for now (read by the frame loop, so a click never rebuilds the stage). */
interface Want {
  clothes: string;
  hat: string;
  held: string;
  motion: string;
  mood: FaceMood | null;
}

/** Which body the game gives this person, or the one built in code (the older look). */
type Body = 'game' | 'code';

const BODY_NOTE: Readonly<Record<string, string>> = { quat: 'Thân Quaternius', code: 'Thân dựng bằng code' };

export default function ModelViewer() {
  const people = useMemo(() => viewerPeople(), []);
  const [who, setWho] = useState(() => personFromAddress(window.location.hash, people) ?? 'home');
  const [body, setBody] = useState<Body>('game');
  const [want, setWant] = useState<Want>({ clothes: 'everyday', hat: '', held: '', motion: 'idle', mood: null });
  const [note, setNote] = useState('');
  /** The body worn: 'quat', 'code', or the VRoid file's name. */
  const [bodyOf, setBodyOf] = useState('');
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const stage = useRef<HTMLCanvasElement>(null);
  const wantRef = useRef(want);
  wantRef.current = want;
  // the live stage's hands: the frame loop reads the character, the view's reset is called by its button
  const live = useRef<{ resetView: () => void; setChar: (ch: Character3DPlus | null) => void } | null>(null);

  const person = people.find((p) => p.id === who) ?? people[0];
  const fitting = VIEWER_CLOTHES.filter((c) => !c.fits || c.fits(person.id));
  const set = (patch: Partial<Want>): void => setWant((w) => ({ ...w, ...patch }));

  // The stage: one renderer, a camera the learner turns, a light like a portrait photo's. Made once, freed on leaving.
  useEffect(() => {
    const canvas = stage.current;
    if (!canvas) return;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      setStatus('failed');
      return;
    }
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    const scene = new Scene();
    scene.add(new HemisphereLight(0xfff6ea, 0xc9b8d8, 1.15), new AmbientLight(0xffffff, 0.2));
    const key = new DirectionalLight(0xfff1dc, 1.7);
    key.position.set(2, 3, 3);
    const rim = new DirectionalLight(0xd7e6ff, 1.0);
    rim.position.set(-2.5, 1.5, -2);
    scene.add(key, rim);
    // the ground (a disc to tell which way is down) and a seat that is there only while they sit
    const ground = new Mesh(new CircleGeometry(0.6, 48).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: 0x808aa8, transparent: true, opacity: 0.22 }));
    ground.position.y = -0.002;
    scene.add(ground);
    const seat = new Mesh(new BoxGeometry(0.34, 0.17, 0.22), new MeshBasicMaterial({ color: 0x8b6b4e }));
    seat.position.set(0, 0.085, -0.07);
    seat.visible = false;
    scene.add(seat);
    const brolly = new Umbrellas();
    scene.add(brolly.mesh);

    const camera = new PerspectiveCamera(30, 1, 0.02, 60);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.enablePan = false;
    const frame = { top: 0.8 };
    const resetView = (): void => {
      const z = ch?.root.position.z ?? 0;
      const mid = frame.top * 0.52;
      controls.target.set(0, mid, z);
      camera.position.set(Math.sin(0.5) * frame.top * 2.5, mid + frame.top * 0.12, z + Math.cos(0.5) * frame.top * 2.5);
      controls.minDistance = frame.top * 0.5;
      controls.maxDistance = frame.top * 8;
      controls.update();
    };
    let ch: Character3DPlus | null = null;
    const applied: { clothes: string | null; hat: string | null; motion: string | null; mood: FaceMood | null | undefined; sat: boolean } = { clothes: null, hat: null, motion: null, mood: undefined, sat: false };
    live.current = {
      resetView,
      setChar(next) {
        ch = next;
        applied.clothes = applied.hat = applied.motion = null;
        applied.mood = undefined;
        if (ch) {
          scene.add(ch.root);
          ch.root.updateMatrixWorld(true);
          frame.top = Math.max(0.2, ch.headTop(camera.position.clone().set(0, 0, 0)).y);
          resetView();
        }
      },
    };

    const size = (): void => {
      const w = Math.max(160, canvas.clientWidth);
      const h = Math.max(200, canvas.clientHeight);
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    size();
    const watch = new ResizeObserver(size);
    watch.observe(canvas);

    let raf = 0;
    let last = performance.now();
    let again = 0;
    const loop = (now: number): void => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (ch) {
        const w = wantRef.current;
        const held = VIEWER_HELD.find((x) => x.id === w.held);
        const motion = VIEWER_MOTIONS.find((m) => m.id === w.motion) ?? VIEWER_MOTIONS[0];
        // what they do: a held thing's action over the motion (a one-shot is asked again when it has run its course)
        const action = held?.action ?? motion.action;
        const speed = held?.action ? 0 : motion.speed;
        if (applied.clothes !== w.clothes) {
          dressIn(ch, w.clothes);
          applied.clothes = w.clothes;
        }
        if (applied.hat !== w.hat) {
          ch.setHat(w.hat || null);
          applied.hat = w.hat;
        }
        if (applied.mood !== w.mood) {
          ch.animator.feel = w.mood;
          applied.mood = w.mood;
        }
        const key = `${action}|${held?.id ?? ''}|${w.motion}`;
        if (applied.motion !== key) {
          applied.motion = key;
          again = 0;
          ch.setAction(action);
          const sits = action === 'sit';
          seat.visible = sits;
          applied.sat = sits;
        } else if (!ch.animator.busy() && action !== 'idle' && action !== 'walk' && action !== 'run' && action !== 'sit') {
          // the one-shots (wave, cheer, drink…) end by themselves: ask again after a breath
          again += dt;
          if (again > 0.6) {
            again = 0;
            ch.setAction(action);
          }
        }
        ch.animator.umbrellaWant = !!held?.umbrella;
        // a walk shows only when the body really moves: it goes forward and the camera goes with it
        if (speed > 0) {
          const step = speed * dt;
          ch.root.position.z += step;
          controls.target.z += step;
          camera.position.z += step;
          if (ch.root.position.z > 30) {
            const back = ch.root.position.z;
            ch.root.position.z = 0;
            controls.target.z -= back;
            camera.position.z -= back;
          }
        }
        ch.update(dt, speed);
        brolly.begin();
        const up = ch.umbrella();
        if (up) brolly.add(up, person.id);
        brolly.end();
      }
      controls.update();
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);
    // (the person of the moment is put on the stage by the next effect; this one only keeps the stage)
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      controls.dispose();
      live.current = null;
      brolly.dispose();
      ch?.dispose();
      renderer.dispose();
    };
    // the stage lives as long as the viewer; `person` is only the umbrella's colour seed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Who stands on it: made and dressed as the game does (vrmPeople.ts: their VRoid, or for the old a Quaternius body).
  useEffect(() => {
    let gone = false;
    let made: Character3DPlus | null = null;
    setStatus('loading');
    setNote('');
    void (async () => {
      try {
        const ch = createPerson(person.id, person.look, { studio: true });
        made = ch;
        const { who: avatar, quat } = avatarOf(person.id, ch.look);
        let kind = 'code';
        if (body === 'game') {
          if (quat) {
            const { wearQuat } = await import('../town/three/chars/quatBody');
            await wearQuat(ch, quat, 1, () => gone);
            kind = 'quat';
          } else {
            const { wearVrm } = await import('../town/three/chars/vrmBody');
            await wearVrm(ch, avatar.url, avatar, () => gone);
            kind = 'vrm';
          }
        }
        if (gone) return void ch.dispose();
        ch.setHeading(Math.PI / 2, true);
        live.current?.setChar(ch);
        setBodyOf(kind === 'vrm' ? avatar.url.replace(/^.*\/vrm\//, '').replace(/\?.*$/, '') : kind);
        setStatus('ready');
      } catch (e) {
        if (!gone) {
          setNote(String(e instanceof Error ? e.message : e));
          setStatus('failed');
        }
      }
    })();
    return () => {
      gone = true;
      live.current?.setChar(null);
      made?.root.parent?.remove(made.root);
      made?.dispose();
    };
  }, [person, body]);

  // keep what the learner chose that suits the new person
  useEffect(() => {
    if (!fitting.some((c) => c.id === want.clothes)) set({ clothes: 'everyday' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person.id]);

  const cell = sheetCell(person.id, want.mood ?? 'neutral');
  const portrait = cell ? { src: import.meta.env.BASE_URL + cell.src, pos: `${(cell.cell % 3) * 50}% ${(Math.floor(cell.cell / 3) / Math.max(1, cell.rows - 1)) * 100}%`, rows: cell.rows } : null;

  return (
    <div className="adm-mv">
      <div className="adm-mv-stage">
        <canvas ref={stage} className="adm-mv-canvas" aria-label="Người trên sân khấu 3D: kéo để xoay, lăn chuột hoặc véo để phóng to" />
        {status === 'loading' && <p className="adm-mv-badge">Đang dựng người…</p>}
        {status === 'failed' && <p className="adm-mv-badge adm-mv-bad">{note || 'Không dựng được người này (máy không vẽ được 3D?).'}</p>}
        <button type="button" className="btn btn-ghost btn-sm adm-mv-reset" onClick={() => live.current?.resetView()}>
          Về góc nhìn đầu
        </button>
      </div>

      <div className="adm-mv-side">
        <div className="adm-mv-who">
          {portrait ? (
            <div role="img" aria-label="Chân dung vẽ" className="adm-mv-portrait" style={{ backgroundImage: `url(${portrait.src})`, backgroundSize: `300% ${portrait.rows * 100}%`, backgroundPosition: portrait.pos }} />
          ) : (
            <p className="adm-mv-portrait adm-mv-noport">Chưa có chân dung vẽ</p>
          )}
          <div className="adm-mv-who-text">
            <strong>{person.name}</strong>
            <span className="adm-scene">{status === 'ready' ? (BODY_NOTE[bodyOf] ?? tl`Thân VRoid: ${bodyOf}`) : ''}</span>
          </div>
        </div>

        <label className="adm-field">
          <span className="adm-label">Người</span>
          <select className="select" value={person.id} onChange={(e) => setWho(e.target.value)}>
            {PERSON_GROUPS.map((g) => (
              <optgroup key={g.id} label={g.label}>
                {people
                  .filter((p) => p.group === g.id)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>

        <div className="adm-mv-row">
          <label className="adm-field">
            <span className="adm-label">Thân</span>
            <select className="select" value={body} onChange={(e) => setBody(e.target.value === 'code' ? 'code' : 'game')}>
              <option value="game">Như trong game</option>
              <option value="code">Dựng bằng code (kiểu cũ)</option>
            </select>
          </label>
          <label className="adm-field">
            <span className="adm-label">Đồ mặc</span>
            <select className="select" value={want.clothes} onChange={(e) => set({ clothes: e.target.value })}>
              {fitting.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="adm-mv-row">
          <label className="adm-field">
            <span className="adm-label">Mũ</span>
            <select className="select" value={want.hat} onChange={(e) => set({ hat: e.target.value })}>
              <option value="">Không đội</option>
              {VIEWER_HATS.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.label}
                </option>
              ))}
            </select>
          </label>
          <label className="adm-field">
            <span className="adm-label">Cầm</span>
            <select className="select" value={want.held} onChange={(e) => set({ held: e.target.value })}>
              <option value="">Không cầm gì</option>
              {VIEWER_HELD.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="adm-field">
          <span className="adm-label" id="adm-mv-motion">
            Động tác
          </span>
          <div className="adm-mv-chips" role="group" aria-labelledby="adm-mv-motion">
            {VIEWER_MOTIONS.map((m) => (
              <button key={m.id} type="button" className={'adm-mv-chip' + (want.motion === m.id ? ' is-on' : '')} aria-pressed={want.motion === m.id} onClick={() => set({ motion: m.id, held: '' })}>
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="adm-field">
          <span className="adm-label" id="adm-mv-face">
            Nét mặt
          </span>
          <div className="adm-mv-chips" role="group" aria-labelledby="adm-mv-face">
            <button type="button" className={'adm-mv-chip' + (want.mood === null ? ' is-on' : '')} aria-pressed={want.mood === null} onClick={() => set({ mood: null })}>
              Mặc định
            </button>
            {FACE_MOODS.map((m) => (
              <button key={m} type="button" className={'adm-mv-chip' + (want.mood === m ? ' is-on' : '')} aria-pressed={want.mood === m} onClick={() => set({ mood: m })}>
                {m}
              </button>
            ))}
          </div>
        </div>
        <p className="adm-scene">Kéo để xoay, lăn chuột hoặc véo hai ngón để phóng to. Mặt vẽ bên cạnh đổi theo nét mặt đang chọn.</p>
      </div>
    </div>
  );
}
