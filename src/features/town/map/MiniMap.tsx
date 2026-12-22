import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { TOWN_WORLD, type TownWorld } from '../../../data/townWorld';
import { paletteFor, type TownPalette, type TownTheme } from '../engine/palette';
import type { MapSnapshot, StageState, TownStageHandle } from '../engine/stage';
import { drawMap, mapSceneFor, type MapScene } from './drawMap';
import { homeMarkColors, MAP_ART, markerColor } from './mapArtData';
import { HOME_BUILT, HOME_SITE } from '../../../data/townHomeSite';
import { PLACE_ART } from './mapGeo';
import { arrowRotation, MAP_YAW0, miniView, PATCH_TIMES, patchCut, toBox, type MapView } from './mapView';
import './map.css';

/** The minimap's size (CSS px; map.css .town-map-mini) and how many tile edges from the player to its rim. */
const MINI_PX = 132;
const MINI_RADIUS = 11;

/** Nothing moved enough since the last picture to draw it again. */
function same(a: MapSnapshot | null, b: MapSnapshot): boolean {
  if (!a) return false;
  const near = (x: number, y: number) => Math.abs(x - y) < 0.004;
  if (!near(a.player.x, b.player.x) || !near(a.player.y, b.player.y) || !near(a.player.heading, b.player.heading)) return false;
  if (a.residents.length !== b.residents.length) return false;
  // the quest's way: found again twice a second, a new one draws again
  if ((a.guide?.length ?? 0) !== (b.guide?.length ?? 0)) return false;
  const ga = a.guide?.[a.guide.length - 1];
  const gb = b.guide?.[b.guide.length - 1];
  if (ga && gb && (!near(ga.x, gb.x) || !near(ga.y, gb.y))) return false;
  for (let i = 0; i < a.residents.length; i++) {
    const p = a.residents[i];
    const q = b.residents[i];
    if (p.id !== q.id || !near(p.x, q.x) || !near(p.y, q.y) || p.inside !== q.inside || p.marker !== q.marker) return false;
  }
  return true;
}

/**
 * A small round map in a corner of the stage: the streets round the player, always turned the default way whatever
 * the camera's turn (it turned with the camera until 2026-11-22; once the camera could turn all the way round the
 * owner wanted it fixed; the full map does not turn either), the player's arrow the way they face, the residents as dots in their house's colour (a ring when something waits). A click opens the
 * full map. Hidden during talks and panels (map.css); on a phone a smaller one above the main button (the quest's way
 * is drawn here only).
 */
/** `world`: the map the stage shows (the town by default; Westbay). Without `onOpen` it is a picture, not a button (the city has no full map). */
/** The minimap is drawn at most this often (ms) while what it shows moves: about 15 times a second. */
const MINI_EVERY_MS = 66;

export default function MiniMap({ stage, state, hint, theme, onOpen, world = TOWN_WORLD }: { stage: RefObject<TownStageHandle | null>; state: StageState; hint: string | null; theme: TownTheme; onOpen?: () => void; world?: TownWorld }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const built = state.built;
  const sites = state.sites;
  const decorations = state.decorations;
  const scene = useMemo(
    () => mapSceneFor({ built, sites, decorations }, world),
    [built, sites, decorations, world],
  );
  const sceneRef = useRef(scene);
  const pal = paletteFor(theme);
  const palRef = useRef(pal);
  const dirty = useRef(true);
  const hintRef = useRef(hint);
  // the learner's house (docs/town.md §36): only on the town's map; bought, or its lot for sale
  const home = world === TOWN_WORLD ? (state.extraDecor?.includes(HOME_BUILT) ? 'owned' : 'sale') : null;
  const homeRef = useRef(home);
  useEffect(() => {
    sceneRef.current = scene;
    palRef.current = pal;
    hintRef.current = hint;
    homeRef.current = home;
    dirty.current = true;
  }, [scene, pal, hint, home]);

  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    // the streets and houses round the player, drawn once and cut from as they walk (mapView.ts patchCut)
    const patch = document.createElement('canvas').getContext('2d');
    const side = Math.round(MINI_PX * PATCH_TIMES);
    let drawn: { view: MapView; side: number; scene: MapScene; pal: TownPalette; dpr: number } | null = null;
    const loop = { id: 0, last: null as MapSnapshot | null, at: -Infinity };
    const tick = (now: number) => {
      loop.id = requestAnimationFrame(tick);
      // not on the screen (a phone, a talk, a panel: display none): nothing to draw
      if (c.offsetParent === null) return;
      // while the player walks, MINI_EVERY_MS apart (a walk changes it every frame: docs/town.md §38)
      if (!dirty.current && now - loop.at < MINI_EVERY_MS) return;
      const s = stage.current?.mapSnapshot();
      if (!s || s.away) return;
      if (!dirty.current && same(loop.last, s)) return;
      loop.last = s;
      loop.at = now;
      dirty.current = false;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const px = Math.round(MINI_PX * dpr);
      if (c.width !== px) c.width = c.height = px;
      const box = { w: MINI_PX, h: MINI_PX };
      const rim = MINI_PX / 2;
      const v = miniView(s.player, MAP_YAW0, rim, MINI_RADIUS);
      const p = palRef.current;
      const scene = sceneRef.current;
      let cut = drawn && drawn.scene === scene && drawn.pal === p && drawn.dpr === dpr ? patchCut(drawn, s.player, v.scale, MINI_PX, dpr) : null;
      if (patch && !cut) {
        const view = { ...v };
        const wide = Math.round(side * dpr);
        if (patch.canvas.width !== wide) patch.canvas.width = patch.canvas.height = wide;
        // (to the patch's corners)
        drawMap(patch, scene, view, { w: side, h: side }, dpr, p, { mini: { rim: side * Math.SQRT1_2 } });
        drawn = { view, side, scene, pal: p, dpr };
        cut = patchCut(drawn, s.player, v.scale, MINI_PX, dpr);
      }
      if (patch && cut) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(patch.canvas, cut.x, cut.y, px, px, 0, 0, px, px);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      } else drawMap(ctx, scene, v, box, dpr, p, { mini: { rim } });
      // the way to the quest followed, like a satnav's (owner, 2026-11-26: "minimap cũng cần highlight đoạn đường đi"),
      // inside the round; its end on the rim when it is further than the map shows
      if (s.guide && s.guide.length > 1) {
        const pts = s.guide.map((q) => toBox(v, box, q.x, q.y));
        ctx.save();
        ctx.beginPath();
        ctx.arc(rim, rim, rim - 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.lineJoin = ctx.lineCap = 'round';
        for (const [width, color] of [
          [6, MAP_ART.guideRim],
          [3.4, MAP_ART.guide],
        ] as const) {
          ctx.beginPath();
          pts.forEach((q, i) => (i === 0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y)));
          ctx.lineWidth = width;
          ctx.strokeStyle = color;
          ctx.stroke();
        }
        ctx.restore();
        const end = pts[pts.length - 1];
        const d = Math.hypot(end.x - rim, end.y - rim);
        const at = d > rim - 9 ? { x: rim + ((end.x - rim) * (rim - 9)) / d, y: rim + ((end.y - rim) * (rim - 9)) / d } : end;
        ctx.beginPath();
        ctx.arc(at.x, at.y, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = MAP_ART.guide;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = MAP_ART.guideRim;
        ctx.stroke();
      }
      // the learner's house: a little house (never a dot), at its lot; once bought it stays on the rim when further away
      if (homeRef.current) {
        const owned = homeRef.current === 'owned';
        let at = toBox(v, box, HOME_SITE.x + HOME_SITE.w / 2, HOME_SITE.y + HOME_SITE.h / 2);
        const d = Math.hypot(at.x - rim, at.y - rim);
        const edge = rim - 9;
        if (d > edge && owned) at = { x: rim + ((at.x - rim) * edge) / d, y: rim + ((at.y - rim) * edge) / d };
        if (d <= edge || owned) drawHouse(ctx, at.x, at.y, homeMarkColors(owned));
      }
      // the residents: dots in their house's colour, a ring in their marker's for the suggested one and a re-listen
      // that is due (mapCard.ts mapBadges), nobody else
      for (const r of s.residents) {
        if (r.inside) continue;
        const at = toBox(v, box, r.x, r.y);
        if (Math.hypot(at.x - rim, at.y - rim) > rim - 4) continue;
        const ring = r.marker === 'relisten' || r.id === hintRef.current ? markerColor(r.marker) : null;
        if (ring) {
          ctx.beginPath();
          ctx.arc(at.x, at.y, 6.2, 0, Math.PI * 2);
          ctx.fillStyle = ring;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(at.x, at.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = p.ink(PLACE_ART[r.id]?.roof ?? '#ffffff');
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = MAP_ART.dotRim;
        ctx.stroke();
      }
      // the player in the middle, the arrow the way they face
      const turn = arrowRotation(s.player.heading, MAP_YAW0, 1);
      ctx.save();
      ctx.translate(rim, rim);
      ctx.rotate(turn);
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = MAP_ART.me;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = MAP_ART.meRim;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(3.8, 3.4);
      ctx.lineTo(0, 1.6);
      ctx.lineTo(-3.8, 3.4);
      ctx.closePath();
      ctx.fillStyle = MAP_ART.meRim;
      ctx.fill();
      ctx.restore();
    };
    loop.id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(loop.id);
  }, [stage]);

  return (
    onOpen ? (
      <button type="button" className="town-map-mini" onClick={onOpen} aria-label="Mở bản đồ" aria-keyshortcuts="M" title="Bản đồ (M)">
        <canvas ref={canvasRef} className="town-map-mini-canvas" aria-hidden="true" />
        <span className="town-map-mini-name" aria-hidden="true">
          Bản đồ
        </span>
      </button>
    ) : (
      <div className="town-map-mini" role="img" aria-label="Bản đồ nhỏ">
        <canvas ref={canvasRef} className="town-map-mini-canvas" aria-hidden="true" />
      </div>
    )
  );
}

/** A little house (a roof over a square, about 13 px), always upright: the minimap never turns. */
function drawHouse(ctx: CanvasRenderingContext2D, x: number, y: number, c: { fill: string; line: string }): void {
  ctx.beginPath();
  ctx.moveTo(x, y - 7);
  ctx.lineTo(x + 6.5, y - 1.2);
  ctx.lineTo(x + 4.6, y - 1.2);
  ctx.lineTo(x + 4.6, y + 5.5);
  ctx.lineTo(x - 4.6, y + 5.5);
  ctx.lineTo(x - 4.6, y - 1.2);
  ctx.lineTo(x - 6.5, y - 1.2);
  ctx.closePath();
  ctx.fillStyle = c.fill;
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = c.line;
  ctx.stroke();
}
