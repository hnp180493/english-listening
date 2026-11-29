// "Nhà riêng của người chơi" on the admin page (`…?myhome`; docs/town.md "Nhà riêng"): the lot for sale and the house
// as the town draws them (features/town/home/home3d.ts), by day and at night, then the room (interiors/recipes/myhome.ts)
// empty, with everything bought, and with a spouse and two children. Drawn once into pictures.

import { useEffect, useState } from 'react';
import { Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer, type BufferGeometry } from 'three';
import { HOME_ITEMS } from '../../data/townHome';
import { HOME_BUILT, HOME_FOR_SALE, type HomeFurnish } from '../../data/townHomeSite';
import { homePiece } from '../town/home/home3d';
import { buildInterior } from '../town/three/interiors/rooms';
import { castLook, passerLook } from '../town/three/chars/looks';
import { createPerson } from '../town/three/chars/person';
import type { RoomAnchor } from '../town/three/interiors/contracts';

interface Pic {
  name: string;
  src: string;
}

const ALL = new Set(HOME_ITEMS.map((i) => i.id));

export default function HomePreview() {
  const [pics, setPics] = useState<Pic[]>([]);
  useEffect(() => {
    const life = { gone: false };
    const W = 420;
    const H = 300;
    const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(W, H);
    renderer.outputColorSpace = SRGBColorSpace;
    const out: Pic[] = [];
    const snap = (name: string, scene: Scene, cam: PerspectiveCamera) => {
      renderer.render(scene, cam);
      out.push({ name, src: renderer.domElement.toDataURL('image/png') });
    };

    // the outside: a piece on a patch of grass, lit like the town by day or under a dark sky at night
    const outside = (name: string, id: string, night: boolean) => {
      const scene = new Scene();
      scene.background = new Color(night ? '#1f2440' : '#dfeef7');
      scene.add(new HemisphereLight(night ? 0x6b74b8 : 0xfff6ea, night ? 0x2a2d48 : 0x9fc98a, night ? 0.5 : 1.3));
      const sun = new DirectionalLight(night ? 0x9aa6e6 : 0xfff1dc, night ? 0.35 : 1.6);
      sun.position.set(3, 5, 4);
      scene.add(sun);
      const ground = new Mesh(new PlaneGeometry(6, 6), new MeshStandardMaterial({ color: night ? '#3c5a3e' : '#9ad46b' }));
      ground.rotation.x = -Math.PI / 2;
      scene.add(ground);
      const p = homePiece(id, { x: 0, y: 0 }, 0);
      const g = new Group();
      g.rotation.y = p.ry;
      const add = (geo: BufferGeometry | null | undefined, glow: boolean) => {
        if (!geo) return;
        g.add(new Mesh(geo, glow ? new MeshBasicMaterial({ color: night ? '#ffcf73' : '#a9d3ee', vertexColors: !night }) : new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })));
      };
      add(p.body, false);
      add(p.glass, true);
      add(p.bulbs, night);
      scene.add(g);
      // from the town's side: the +x (door) and +y faces towards the camera
      const cam = new PerspectiveCamera(30, W / H, 0.05, 40);
      cam.position.set(3.4, 2.6, 3.4);
      cam.lookAt(0, 0.55, 0);
      snap(name, scene, cam);
    };

    // the room, from its own conversation shot; people at their anchors in the code-built bodies
    const inside = (name: string, f: HomeFurnish, cast: { spouse?: string; kids?: number }) => {
      const room = buildInterior('myhome', f);
      const scene = new Scene();
      scene.background = room.background;
      scene.add(room.root);
      const put = (id: string, look: ReturnType<typeof castLook>, a: RoomAnchor) => {
        const ch = createPerson(id, look);
        ch.root.position.set(a.x, 0, a.z);
        ch.setHeading(a.heading, true);
        ch.setAction(a.pose === 'sit' ? 'sit' : 'idle');
        for (let i = 0; i < 10; i++) ch.update(1 / 20, 0);
        scene.add(ch.root);
      };
      put('player', castLook('player'), room.guest);
      if (cast.spouse) put(cast.spouse, castLook(cast.spouse), room.host);
      for (let i = 0; i < (cast.kids ?? 0); i++) put(`kid-${i}`, passerLook(31 + i * 7, true), room.extras[i]);
      // the whole room from the open corner (the game frames a talk closer: its own shot)
      const cam = new PerspectiveCamera(34, W / H, 0.05, 60);
      cam.position.set(3.6, 3.3, 5.0);
      cam.lookAt(-0.1, 0.35, -0.3);
      snap(name, scene, cam);
      room.dispose();
    };

    try {
      outside('Lô bán · ngày', HOME_FOR_SALE, false);
      outside('Nhà · ngày', HOME_BUILT, false);
      outside('Nhà · đêm', HOME_BUILT, true);
      inside('Phòng trống', { owned: new Set(), married: false, kids: 0 }, {});
      inside('Đủ đồ', { owned: ALL, married: false, kids: 0 }, {});
      inside('Đủ đồ, vợ và hai con', { owned: ALL, married: true, kids: 2 }, { spouse: 'cafe', kids: 2 });
      // arranged by the learner (home/homeArrange.ts): the bed turned along the left wall, the sofa by the table, the
      // plant put away, sage walls and a tiled floor; then a thing picked up where it does not fit (the red mark)
      const arranged = { version: 1 as const, changedAt: 1, wall: 'home-wall-sage', floor: 'home-floor-tiles', place: { 'home-bed': { x: -2.2, z: 0.25, r: 1 }, 'home-sofa': { x: 0.6, z: -1.4, r: 0 }, 'home-lamp': { x: -0.6, z: -1.6, r: 0 }, 'home-plant': { x: 0, z: 0, r: 0, away: true }, 'home-picture': { x: -1.2, z: 0, r: 0 } } };
      inside('Đã xếp lại', { owned: ALL, married: true, kids: 0, look: arranged }, { spouse: 'cafe' });
      inside('Đang dời: chỗ không hợp lệ', { owned: ALL, married: true, kids: 0, look: arranged, pick: { id: 'home-table', x: 0.6, z: -0.4, r: 1, ok: false } }, {});
    } catch (e) {
      out.push({ name: String(e), src: '' });
    }
    queueMicrotask(() => {
      if (!life.gone) setPics(out);
    });
    document.body.dataset.homeDone = '1';
    renderer.dispose();
    return () => {
      life.gone = true;
    };
  }, []);

  return (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
      {pics.map((p) => (
        <figure key={p.name} style={{ margin: 0 }}>
          {p.src && <img src={p.src} alt={p.name} style={{ width: '100%', borderRadius: 12 }} />}
          <figcaption className="adm-note">{p.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
