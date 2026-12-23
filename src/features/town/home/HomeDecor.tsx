// "Sắp xếp" and "Tường và sàn" in the learner's own house (docs/town.md §36 "Arranging the house"; owner, 2026-11-29:
// "tự trang trí"). Arranging: pick a thing (a click on it in the room, on the plan, or in the list), move it on the
// floor by half steps, turn it, put it away or bring it back; it is drawn where it would go over a green mark where it
// fits and a red one where it does not, and is set down only where it fits. A plan of the room drawn from above works
// everywhere (a phone, the list without 3D). Keys: the arrows move, R turns, Enter sets it down, Esc lets it go. The
// walls and the floors: the first of each is the house's own; each other one is bought once and then chosen freely.
// Kept as one value, the synced `town-home` (core/town/homeLook.ts). A game's place to live: nothing measured here.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, PackageOpen, RotateCw, Undo2, X } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { balance } from '../../../core/town/economy';
import { emptyTownHome, type TownHome } from '../../../core/town/homeLook';
import { saveTownHome, useTownHome } from '../../../core/town/homeLookStore';
import { buyHomeItem } from '../../../core/town/homeStore';
import { useTownProgress } from '../../../core/town/store';
import { FINISH_COST, HOME_FLOORS, HOME_WALLS, homeFloor, homeWall } from '../../../data/townHome';
import { tl, tr } from '../../../i18n';
import { Coin } from '../art';
import { playSfx } from '../sfx';
import { HOME_ROOM_SIZE } from '../three/interiors/recipes/homeLayout';
import { arrange, defaultPiece, fitsAmong, nearestFit, nudge, placed, roomOk, withDefaults, withPlace, type Piece, type Why } from './homeArrange';
import type { HomeHooks } from './HomePanel';
import { pieceName } from './homeNames';

const { W, D } = HOME_ROOM_SIZE;

/** How high a thing rises (for a click on it in the room). */
const RISE: Readonly<Record<string, number>> = { 'home-wardrobe': 1.25, 'home-shelf': 1.1, 'home-lamp': 0.9, 'home-plant': 0.9, 'home-rug': 0.05 };

function whyText(w: Why): string {
  switch (w) {
    case 'wall':
      return tr('Chỗ này ra ngoài phòng.');
    case 'overlap':
      return tr('Chỗ này chồng lên món khác.');
    case 'door':
      return tr('Chỗ này chắn cửa ra vào.');
    case 'window':
      return tr('Chỗ này che cửa sổ.');
    default:
      return tr('Đặt đây thì không còn lối đi tới một món đồ.');
  }
}

interface Props {
  hooks?: HomeHooks;
  owned: ReadonlySet<string>;
  married: boolean;
  kids: number;
  sound: boolean;
  back: React.ReactNode;
}

type Held = { id: string; x: number; z: number; r: number };

export function HomeArrange({ hooks, owned, married, kids, sound, back }: Props) {
  const look = useTownHome();
  const plan = useMemo(() => arrange(owned, married, kids, look), [owned, married, kids, look]);
  const [pick, setPick] = useState<Held | null>(null);
  const others = useMemo(() => (pick ? plan.pieces.filter((p) => p.id !== pick.id) : plan.pieces), [plan, pick]);
  const cand = pick ? placed(pick.id, pick.x, pick.z, pick.r) : null;
  const why: Why | null = cand ? (fitsAmong(cand, others) ?? roomOk([...others, cand])) : null;

  // the room follows: the thing picked up drawn where it would go (and the room as kept when nothing is)
  useEffect(() => {
    hooks?.redraw?.(pick ? { ...pick, ok: why === null } : null);
  }, [hooks, pick, why, look]);
  useEffect(() => () => hooks?.redraw?.(null), [hooks]);

  const choose = useCallback(
    (id: string) => {
      const p = plan.pieces.find((q) => q.id === id);
      if (p) setPick({ id, x: p.x, z: p.z, r: p.r });
    },
    [plan],
  );

  // a click on a thing in the room picks it up
  const latest = useRef({ plan, choose });
  useEffect(() => {
    latest.current = { plan, choose };
  });
  useEffect(() => {
    if (!hooks?.onClick || !hooks.pickAt) return;
    hooks.onClick((x, y) => {
      const spots = latest.current.plan.pieces.filter((p) => p.kind === 'floor').map((p) => ({ id: p.id, x: p.x, z: p.z, h: RISE[p.id] ?? 0.55 }));
      const id = hooks.pickAt?.(x, y, spots);
      if (!id) return false;
      latest.current.choose(id);
      return true;
    });
    return () => hooks.onClick?.(null);
  }, [hooks]);

  const move = (dx: number, dz: number) => {
    if (!cand) return;
    const n = nudge(cand, dx, dz);
    setPick({ id: n.id, x: n.x, z: n.z, r: n.r });
  };
  const rotate = () => {
    if (!cand || cand.kind === 'wall') return;
    setPick({ ...pick!, r: (cand.r + 1) % 4 });
  };
  const put = () => {
    if (!pick || why) {
      if (pick) playSfx('wrong', sound);
      return;
    }
    saveTownHome(withPlace(look, pick.id, { x: pick.x, z: pick.z, r: pick.r }, Date.now()));
    playSfx('pop', sound);
    setPick(null);
  };
  const putAway = () => {
    if (!pick) return;
    saveTownHome(withPlace(look, pick.id, { x: pick.x, z: pick.z, r: pick.r, away: true }, Date.now()));
    setPick(null);
  };
  const bringBack = (id: string) => {
    const d = defaultPiece(id);
    if (!d) return;
    const spot = !fitsAmong(d, plan.pieces) && !roomOk([...plan.pieces, d]) ? d : nearestFit(d, plan.pieces);
    // (nowhere free: picked up at its first place, shown red, so the learner moves something)
    const at = spot ?? d;
    setPick({ id, x: at.x, z: at.z, r: at.r });
  };

  // the keys: arrows move, R turns, Enter sets it down, Esc lets it go
  const keys = useRef({ move, rotate, put, cancel: () => setPick(null), has: !!pick });
  useEffect(() => {
    keys.current = { move, rotate, put, cancel: () => setPick(null), has: !!pick };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = keys.current;
      if (!k.has || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      // Enter on a button that says something else (put away, cancel, back, ✕, another thing's row) presses it; the row
      // of the thing held and the arrows keep the keyboard after a press, and there Enter still sets the thing down
      if (e.key === 'Enter' && t?.closest('button') && !t.closest('[data-held], .home-move[role="group"]')) return;
      const dir: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (dir[e.key]) k.move(...dir[e.key]);
      else if (e.key === 'r' || e.key === 'R') k.rotate();
      else if (e.key === 'Enter') k.put();
      else if (e.key === 'Escape') k.cancel();
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  const arranged = Object.keys(look.place).length > 0;
  return (
    <div className="home">
      {back}
      <p className="home-note">{pick ? tl`Đang chọn: ${pieceName(pick.id)}. Dời bằng mũi tên, R để xoay, Enter để đặt.` : 'Bấm vào một món trong phòng, trên sơ đồ hay trong danh sách để dời nó.'}</p>
      <HomePlan pieces={plan.pieces} cand={cand} ok={why === null} onPick={choose} onMove={(x, z) => pick && cand && setPick({ ...pick, x: cand.kind === 'wall' ? (cand.wall === 'left' ? z : x) : x, z: cand.kind === 'wall' ? pick.z : z })} />
      {pick && (
        <>
          <div className="home-move" role="group" aria-label={tr('Dời món đồ')}>
            <button type="button" className="btn btn-sm" onClick={() => move(-1, 0)} aria-label={tr('Sang trái')}>
              <Icon icon={ArrowLeft} size={16} />
            </button>
            <button type="button" className="btn btn-sm" onClick={() => move(0, -1)} aria-label={tr('Vào trong')}>
              <Icon icon={ArrowUp} size={16} />
            </button>
            <button type="button" className="btn btn-sm" onClick={() => move(0, 1)} aria-label={tr('Ra phía trước')}>
              <Icon icon={ArrowDown} size={16} />
            </button>
            <button type="button" className="btn btn-sm" onClick={() => move(1, 0)} aria-label={tr('Sang phải')}>
              <Icon icon={ArrowRight} size={16} />
            </button>
            <button type="button" className="btn btn-sm" onClick={rotate} disabled={cand?.kind === 'wall'}>
              <Icon icon={RotateCw} size={16} />
              Xoay
            </button>
          </div>
          {why && <p className="home-bad">{whyText(why)}</p>}
          <div className="home-move">
            <button type="button" className="btn btn-primary" onClick={put} disabled={!!why}>
              <Icon icon={Check} size={16} />
              Đặt ở đây
            </button>
            <button type="button" className="btn" onClick={putAway}>
              <Icon icon={PackageOpen} size={16} />
              Cất vào kho
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setPick(null)}>
              <Icon icon={X} size={16} />
              Thôi
            </button>
          </div>
        </>
      )}
      <ul className="home-shop">
        {plan.pieces.map((p) => (
          <li key={p.id} className={'home-shop-row' + (pick?.id === p.id ? ' is-picked' : '')} data-held={pick?.id === p.id || undefined}>
            <span className="home-shop-name">{pieceName(p.id)}</span>
            <button type="button" className="btn btn-sm" onClick={() => choose(p.id)} aria-pressed={pick?.id === p.id}>
              Dời
            </button>
          </li>
        ))}
        {plan.away.map((id) => (
          <li key={id} className="home-shop-row" data-held={pick?.id === id || undefined}>
            <span className="home-shop-text">
              <span className="home-shop-name">{pieceName(id)}</span>
              <span className="home-note">Trong kho</span>
            </span>
            <button type="button" className="btn btn-sm" onClick={() => bringBack(id)}>
              Lấy ra
            </button>
          </li>
        ))}
      </ul>
      {arranged && !pick && (
        <button type="button" className="btn btn-ghost btn-sm home-back" onClick={() => saveTownHome(withDefaults(look, Date.now()))}>
          <Icon icon={Undo2} size={15} />
          Về mặc định
        </button>
      )}
    </div>
  );
}

/** The room seen from above: the door, the windows, every thing; the picked one where it would go. A click picks or moves. */
function HomePlan({ pieces, cand, ok, onPick, onMove }: { pieces: readonly Piece[]; cand: Piece | null; ok: boolean; onPick: (id: string) => void; onMove: (x: number, z: number) => void }) {
  const pad = 0.15;
  const rect = (p: Piece) =>
    p.kind === 'floor'
      ? { x: p.x - p.hx, y: p.z - p.hz, w: p.hx * 2, h: p.hz * 2 }
      : p.wall === 'left'
        ? { x: -W / 2 - 0.06, y: p.x - (p.w ?? 0.4) / 2, w: 0.12, h: p.w ?? 0.4 }
        : { x: p.x - (p.w ?? 0.4) / 2, y: -D / 2 - 0.06, w: p.w ?? 0.4, h: 0.12 };
  const svg = useRef<SVGSVGElement>(null);
  const toRoom = (e: React.MouseEvent) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return null;
    const x = ((e.clientX - r.left) / r.width) * (W + pad * 2) - W / 2 - pad;
    const z = ((e.clientY - r.top) / r.height) * (D + pad * 2) - D / 2 - pad;
    const step = 0.25;
    return { x: Math.round(x / step) * step, z: Math.round(z / step) * step };
  };
  return (
    <svg
      ref={svg}
      className="home-plan"
      viewBox={`${-W / 2 - pad} ${-D / 2 - pad} ${W + pad * 2} ${D + pad * 2}`}
      role="img"
      aria-label={tr('Sơ đồ phòng nhìn từ trên xuống')}
      onClick={(e) => {
        if (!cand) return;
        const at = toRoom(e);
        if (at) onMove(at.x, at.z);
      }}
    >
      <rect className="home-plan-floor" x={-W / 2} y={-D / 2} width={W} height={D} />
      {/* the door on the back wall's right, the windows */}
      <rect className="home-plan-door" x={2.02} y={-D / 2 - 0.06} width={0.6} height={0.12} />
      <rect className="home-plan-window" x={0.99} y={-D / 2 - 0.05} width={0.72} height={0.1} />
      <rect className="home-plan-window" x={-W / 2 - 0.05} y={1.14} width={0.1} height={0.62} />
      {pieces.map((p) => {
        if (cand && p.id === cand.id) return null;
        const r = rect(p);
        return (
          <rect
            key={p.id}
            className={'home-plan-thing' + (p.under ? ' is-under' : '')}
            x={r.x}
            y={r.y}
            width={r.w}
            height={r.h}
            rx={0.04}
            onClick={(e) => {
              if (cand) return;
              e.stopPropagation();
              onPick(p.id);
            }}
          >
            <title>{pieceName(p.id)}</title>
          </rect>
        );
      })}
      {cand && (() => {
        const r = rect(cand);
        return <rect className={'home-plan-pick' + (ok ? '' : ' is-bad')} x={r.x} y={r.y} width={r.w} height={r.h} rx={0.04} />;
      })()}
    </svg>
  );
}

/** "Tường và sàn": the six walls and four floors, the first of each the house's own; the others bought once. */
export function HomeFinish({ hooks, sound, back }: { hooks?: HomeHooks; sound: boolean; back: React.ReactNode }) {
  const progress = useTownProgress();
  const look = useTownHome();
  const have = balance(progress);
  useEffect(() => {
    hooks?.redraw?.(null);
  }, [hooks, look]);
  const use = (next: Partial<Pick<TownHome, 'wall' | 'floor'>>) => saveTownHome({ ...(look ?? emptyTownHome()), ...next, changedAt: Math.max(Date.now(), look.changedAt + 1) });
  const row = (id: string, name: string, swatch: string, free: boolean, inUse: boolean, set: () => void) => {
    const mine = free || progress.bought.includes(id);
    return (
      <li key={id} className="home-shop-row">
        <span className="home-swatch" style={{ background: swatch }} aria-hidden="true" />
        <span className="home-shop-name">{name}</span>
        {inUse ? (
          <span className="home-note">Đang dùng</span>
        ) : mine ? (
          <button type="button" className="btn btn-sm" onClick={set}>
            Dùng
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-sm"
            disabled={have < FINISH_COST}
            onClick={() => {
              const r = buyHomeItem(id);
              if (!r.ok) {
                playSfx('wrong', sound);
                return;
              }
              playSfx('build', sound);
              set();
            }}
          >
            <Coin size={14} /> {FINISH_COST}
          </button>
        )}
      </li>
    );
  };
  const wallNow = homeWall(look.wall).id;
  const floorNow = homeFloor(look.floor).id;
  return (
    <div className="home">
      {back}
      <p className="home-note">{tl`Bạn có ${have} xu. Màu đầu tiên là của căn nhà, các màu khác ${FINISH_COST} xu, mua một lần.`}</p>
      <h3 className="home-h">Tường</h3>
      <ul className="home-shop">{HOME_WALLS.map((w, i) => row(w.id, w.name, w.wall, i === 0, w.id === wallNow, () => use({ wall: w.id })))}</ul>
      <h3 className="home-h">Sàn</h3>
      <ul className="home-shop">{HOME_FLOORS.map((f, i) => row(f.id, f.name, f.a, i === 0, f.id === floorNow, () => use({ floor: f.id })))}</ul>
    </div>
  );
}
