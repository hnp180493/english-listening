import { LoaderCircle } from 'lucide-react';
import { blockingOpen, isTypingTarget, sidePanelOpen, stageTakesKey } from '../stageKeys';
import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Icon } from '../../../components/Icon';
import { TOWN_WORLD, type PlaceId } from '../../../data/townWorld';
import type { MapResident, MapSnapshot, Marker, SafeInsets, TownStageHandle, TownStageProps, TravelTarget } from '../engine/stage';
import { warpSpot } from '../map/mapGeo';
import type { TalkSetting } from '../engine/staging';
import { talkIsFar, TownEngine3D } from './scene/engine3d';
import { SoftFpsCheck } from '../softStage';
import { StageResize } from '../StageResize';
import type { SoftPlace } from '../../../core/town/soft3d';
import { StageStick, type StageStickHandle } from './StageStick';
import { DRAG_PX, StageTouch } from './stageTouch';

/** What the map reads from the engine (engine/stage.ts MapSnapshot). */
function snapshotOf(e: TownEngine3D | null, marker: Readonly<Record<string, Marker>>): MapSnapshot | null {
  if (!e) return null;
  const p = e.sim.player;
  const residents: MapResident[] = [];
  for (const r of e.sim.residents.values()) residents.push({ id: r.place.id, x: r.x, y: r.y, marker: marker[r.place.id] ?? null, inside: r.hidden });
  const view = e.mapView();
  return { player: { x: p.x, y: p.y, heading: p.yaw ?? (p.oct * Math.PI) / 4 }, residents, goal: e.sim.goal, cameraYaw: view.yaw, away: view.away, guide: e.guideWayNow() };
}

const LAYER = { position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' } as const;

/** A lost graphics context gets this long (ms) to come back before the page is told the 3D town is gone. */
const RESTORE_WAIT_MS = 3000;
/** A click this soon after a finger's lift is that finger's (for a browser whose clicks do not say what made them). */
const CLICK_AFTER_MS = 700;

export interface TownStage3DProps extends TownStageProps {
  /**
   * No world: this browser cannot draw the 3D town (no WebGL 2 on a real graphics card, or the context was lost and
   * did not come back). The same box, handle and children, without the canvases: nothing walks, so every "walk
   * there, then…" says there is no way and the page goes straight to the conversation or the panel. The page puts
   * its own calm card and the list of residents inside (TownPage `town-flat`). One component either way, so an
   * open panel (a child) stays mounted when the world goes away.
   */
  flat?: boolean;
  /**
   * Drawn by a software renderer, chosen on the list page ("Vẫn thử vẽ 3D", core/town/soft3d.ts): the frames a second
   * of the first seconds are written down for this place, with a notice suggesting the list when very low.
   */
  softCheck?: SoftPlace | null;
}

/**
 * The town in real 3D (three.js): the simulation of engine/sim.ts drawn as a soft pastel diorama with lights and
 * shadows (scene/engine3d.ts); props and handle in engine/stage.ts. Click or tap to walk, a resident to talk, a lot on offer to build;
 * arrows / W A S D steer the player directly (relative to the camera, Shift runs), Enter / E / Space acts; a pinch zooms, and the wheel too in full screen, with Ctrl / ⌘, or
 * once the town has the keyboard (else the wheel scrolls the page); a left-button drag turns the view (middle / right too).
 */
export default function TownStage3D({
  flat = false,
  softCheck = null,
  world = TOWN_WORLD,
  state,
  onTalk,
  onLot,
  onNear,
  onActFirst,
  onIdleAct,
  onActivity,
  onTalkCancel,
  onFarWalk,
  onReady,
  onFail,
  speaking = null,
  visitorIn = true,
  inset,
  paused = false,
  safe,
  hint = null,
  guide = null,
  full = false,
  overview = false,
  cinema = false,
  lotLabels,
  startAt,
  startSpot,
  label,
  loading,
  className,
  children,
  ref,
}: TownStage3DProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const stickRef = useRef<StageStickHandle>(null);
  const skyRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<TownEngine3D | null>(null);
  const flatRef = useRef(flat);
  /** While the learner arranges the house: a click on the stage goes here first (stage.ts onHomeClick). */
  const homeClick = useRef<((x: number, y: number) => boolean) | null>(null);
  const [ready, setReady] = useState(false);
  const getEngine = useCallback(() => engineRef.current, []);
  /** Made again after a lost graphics context came back. */
  const [generation, setGeneration] = useState(0);
  const cbRef = useRef({ onTalk, onLot, onNear, onActFirst, onIdleAct, onActivity, onTalkCancel, onFarWalk, onReady, onFail });
  const insetRight = inset?.right ?? 0;
  const insetBottom = inset?.bottom ?? 0;
  const safeTop = safe?.top ?? 0;
  const safeRight = safe?.right ?? 0;
  const safeBottom = safe?.bottom ?? 0;
  const safeLeft = safe?.left ?? 0;
  /** Everything the engine is told, kept so a re-made engine (strict mode, a lost context) starts where it was. */
  const latest = useRef({
    state,
    paused,
    overview,
    cinema,
    lotLabels,
    inset: { right: insetRight, bottom: insetBottom },
    speaking,
    visitorIn,
    safe: { top: safeTop, right: safeRight, bottom: safeBottom, left: safeLeft } as SafeInsets,
    hint,
    guide,
    full,
    /** The talk staged now (made again with the engine: there at once), and its ready not yet run. */
    talk: null as { placeId: PlaceId; setting: TalkSetting; visitor: PlaceId | null; alone: boolean; ready: (() => void) | null } | null,
    startAt,
    startSpot,
  });

  useEffect(() => {
    cbRef.current = { onTalk, onLot, onNear, onActFirst, onIdleAct, onActivity, onTalkCancel, onFarWalk, onReady, onFail };
  }, [onTalk, onLot, onNear, onActFirst, onIdleAct, onActivity, onTalkCancel, onFarWalk, onReady, onFail]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    const box = boxRef.current;
    if (flat || !canvas || !overlay || !box) return;
    const life: { gone: boolean; engine: TownEngine3D | null } = { gone: false, engine: null };

    const cleanups: (() => void)[] = [];
    const second = { id: 0 };
    // the loading card paints first; the town is built in the next frame
    const startId = requestAnimationFrame(() => {
      if (life.gone) return;
      try {
        life.engine = new TownEngine3D(
          canvas,
          overlay,
          skyRef.current,
          {
            onTalk: (id, inPerson) => cbRef.current.onTalk?.(id, inPerson),
            onLot: (id) => cbRef.current.onLot?.(id),
            onNear: (n) => cbRef.current.onNear?.(n),
            onActFirst: () => cbRef.current.onActFirst?.() ?? false,
            onIdleAct: () => cbRef.current.onIdleAct?.(),
            onActivity: (id) => cbRef.current.onActivity?.(id),
            onTalkCancel: () => {
              latest.current.talk = null;
              cbRef.current.onTalkCancel?.();
            },
            onFarWalk: (w) => cbRef.current.onFarWalk?.(w),
          },
          world,
          latest.current.startAt,
        );
      } catch {
        // no graphics context after all: the page shows the town without a world (flat)
        cbRef.current.onFail?.();
        return;
      }
      // the rest a frame later: making the town and laying out what is built are two slices, not one long task
      second.id = requestAnimationFrame(() => {
        if (life.gone || !life.engine) return;
        const e = life.engine;
        engineRef.current = e;
        const l = latest.current;
        e.setState(l.state);
        // a street spot remembered on this browser (features/town/townSpot.ts), once the town is laid out; a staged talk
        // wins, and a remade engine (a lost context) starts where it was this session instead
        if (l.startSpot && !l.talk) e.restoreSpot(l.startSpot);
        l.startSpot = null;
        // (so is the place the page starts at: the first engine took it)
        l.startAt = undefined;
        e.setPaused(l.paused);
        e.setOverview(l.overview);
        e.setCinema(l.cinema);
        e.setLotLabels(l.lotLabels ?? {});
        e.setInset(l.inset.right, l.inset.bottom);
        e.setSpeaking(l.speaking);
        e.setVisitorIn(l.visitorIn);
        e.setSafe(l.safe);
        e.setHint(l.hint);
        e.setGuide(l.guide);
        e.setFull(l.full);
        const fit = () => e.resize(box.clientWidth, box.clientHeight);
        fit();
        // a talk staged before the engine was there (a link), or by the one before it (a lost context): there at once
        const talk = l.talk;
        if (talk) {
          // (a private scene: framed in what the panel leaves free from the first frame)
          if (talk.alone) e.sceneBeat({ close: false, away: false });
          e.talkAt(talk.placeId, talk.setting, { visitor: talk.visitor, instant: true, ...(talk.alone ? { alone: true } : {}) }, () => talk.ready?.());
        }
        e.whenReady(() => {
          if (life.gone) return;
          setReady(true);
          cbRef.current.onReady?.();
        });
        e.start();

        const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
        ro?.observe(box);
        const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((entries) => e.setVisible(entries.some((x) => x.isIntersecting))) : null;
        io?.observe(box);

        const local = (ev: { clientX: number; clientY: number }) => {
          const r = canvas.getBoundingClientRect();
          return { x: ev.clientX - r.left, y: ev.clientY - r.top };
        };
        // pointers: a click walks; a left-button drag (past DRAG_PX) turns the view (middle / right too); fingers: ./stageTouch.ts
        const fingers = new StageTouch({
          stick: (s, id) => {
            const ok = e.stick(s.way, s.run);
            stickRef.current?.show(ok ? s : null);
            // (a finger that came down on a button of the town: from here on it is the stage's, even if the button goes)
            if (ok && !canvas.hasPointerCapture(id)) {
              try {
                canvas.setPointerCapture(id);
              } catch {
                // (the finger is gone already: its lift is on its way)
              }
            }
            return ok;
          },
          stickEnd: () => {
            e.stickEnd();
            stickRef.current?.show(null);
          },
          pinch: (k) => e.zoomBy({ pinch: k }),
          scrolls: () => !ours && document.documentElement.scrollHeight > document.documentElement.clientHeight + 1,
        });
        // the buttons low on the stage, where a thumb walks: a finger down on one is a press of it, or the stick
        const onButton = new Set<number>();
        const lowButton = (t: EventTarget | null) => t instanceof Element && !!t.closest('.town-prompt');
        // (cinema: a finger pans the view, two pinch; nothing walks)
        const touches = new Map<number, { x: number; y: number }>();
        let drag: { x: number; y: number; turned: number; button: number; turning: boolean } | null = null;
        let pinch = 0;
        let swallowClick = false;
        let swallowTimer = 0;
        // this touch is ours whole (onTouch): no click follows it, its tap is told by its lift
        let ours = false;
        // a pen sends touches too, but walks and picks by its click, as the mouse does (cinema has nothing to pick)
        let pen = false;
        // the click after a walk or a pinch, where the browser still makes one, is not a tap (nor a press of a button)
        let notTap = false;
        let notPress = false;
        let liftedAt = -Infinity;
        const onDown = (ev: PointerEvent) => {
          const p = local(ev);
          pen = ev.pointerType === 'pen';
          if (ev.pointerType === 'touch') {
            if (latest.current.cinema) {
              if (ev.isPrimary) touches.clear();
              touches.set(ev.pointerId, p);
              if (touches.size === 2) {
                const [a, b] = [...touches.values()];
                pinch = Math.hypot(a.x - b.x, a.y - b.y);
              }
              return;
            }
            fingers.down(ev.pointerId, p, ev.timeStamp, ev.isPrimary);
            return;
          }
          // left / middle / right: drag to turn (left only turns after DRAG_PX so a click still walks)
          if (ev.button === 0 || ev.button === 1 || ev.button === 2) {
            const ready = ev.button !== 0 || latest.current.cinema;
            drag = { x: p.x, y: p.y, turned: 0, button: ev.button, turning: ready };
            if (ready) {
              e.pointerLeave();
              canvas.setPointerCapture?.(ev.pointerId);
              ev.preventDefault();
            }
          }
        };
        const onMove = (ev: PointerEvent) => {
          const p = local(ev);
          if (ev.pointerType === 'touch') {
            if (!latest.current.cinema) {
              fingers.move(ev.pointerId, p, ev.timeStamp);
              return;
            }
            const was = touches.get(ev.pointerId);
            if (!was) return;
            touches.set(ev.pointerId, p);
            if (touches.size === 1) e.cinemaDrag(p.x - was.x, p.y - was.y, false);
            else if (touches.size === 2 && pinch > 0) {
              const [a, b] = [...touches.values()];
              const d = Math.hypot(a.x - b.x, a.y - b.y);
              if (d > 0) {
                e.zoomBy({ pinch: d / pinch });
                pinch = d;
              }
            }
            return;
          }
          if (drag) {
            const dx = p.x - drag.x;
            const dy = p.y - drag.y;
            drag.x = p.x;
            drag.y = p.y;
            drag.turned += Math.abs(dx);
            if (!drag.turning && drag.turned > DRAG_PX) {
              drag.turning = true;
              e.pointerLeave();
              canvas.setPointerCapture?.(ev.pointerId);
              swallowClick = true;
            }
            if (drag.turning) {
              if (latest.current.cinema) e.cinemaDrag(dx, dy, drag.button !== 0 || ev.shiftKey);
              else e.turnBy(dx);
            }
            return;
          }
          if (ev.pointerType === 'mouse') e.pointerMove(p.x, p.y);
        };
        const onUp = (ev: PointerEvent) => {
          if (ev.pointerType === 'touch') {
            touches.delete(ev.pointerId);
            if (touches.size < 2) pinch = 0;
            const lift = fingers.up(ev.pointerId, ev.timeStamp, ev.type === 'pointercancel');
            const tap = lift === 'tap';
            if (latest.current.cinema) {
              e.cinemaRelease();
              return;
            }
            liftedAt = ev.timeStamp;
            const button = onButton.delete(ev.pointerId);
            notTap = button || !tap;
            notPress = button && lift === 'other';
            if (tap && ours && !button) {
              // (as the click that no longer comes: the keyboard goes to the town, a field's own keyboard shuts)
              canvas.focus({ preventScroll: true });
              tapAt(local(ev));
            }
            return;
          }
          if (drag) {
            if (latest.current.cinema) e.cinemaRelease();
            if (drag.turning) {
              window.clearTimeout(swallowTimer);
              swallowClick = true;
              swallowTimer = window.setTimeout(() => {
                swallowClick = false;
              }, 0);
            }
            canvas.releasePointerCapture?.(ev.pointerId);
            drag = null;
          }
        };
        const onLeave = () => e.pointerLeave();
        const tapAt = (p: { x: number; y: number }) => {
          // arranging the learner's house: a thing of the room clicked (home/HomePanel.tsx)
          if (homeClick.current?.(p.x, p.y)) return;
          e.click(p.x, p.y);
        };
        const onClick = (ev: MouseEvent) => {
          if (swallowClick || latest.current.cinema) return;
          // (a finger's click: told already, or the end of a walk or a pinch)
          if ((ours || notTap) && fingerClick(ev)) return;
          tapAt(local(ev));
        };
        const fingerClick = (ev: MouseEvent) => {
          const kind = (ev as Partial<PointerEvent>).pointerType;
          return kind ? kind === 'touch' : ev.timeStamp - liftedAt < CLICK_AFTER_MS;
        };
        // a finger that comes down on one of the low buttons, until the stick is up (then its moves are the canvas's)
        const onBoxDown = (ev: PointerEvent) => {
          if (ev.pointerType !== 'touch' || latest.current.cinema || !lowButton(ev.target)) return;
          ours = false;
          onButton.add(ev.pointerId);
          onDown(ev);
        };
        const onBoxMove = (ev: PointerEvent) => {
          if (ev.target !== canvas && onButton.has(ev.pointerId)) onMove(ev);
        };
        const onBoxUp = (ev: PointerEvent) => {
          if (ev.target !== canvas && onButton.has(ev.pointerId)) onUp(ev);
        };
        const onBoxClick = (ev: MouseEvent) => {
          if (!notPress || !lowButton(ev.target) || !fingerClick(ev)) return;
          ev.preventDefault();
          ev.stopPropagation();
        };
        // where a finger has nothing to scroll (full screen, cinema) the touch is the town's whole: the browser's long
        // press (a menu, a selection) never cancels a finger held still. In the page it stays the browser's, or the page
        // could not be scrolled past the town.
        const onTouch = (ev: TouchEvent) => {
          ours = ev.cancelable && (latest.current.cinema || (latest.current.full && !pen));
          if (ours) ev.preventDefault();
          if (!latest.current.cinema) fingers.count(ev.touches.length, ev.timeStamp);
        };
        // in the page: with the stick up, the finger pulls it and does not scroll
        const onTouchMove = (ev: TouchEvent) => {
          if (fingers.stickUp && ev.cancelable) ev.preventDefault();
        };
        const onHidden = () => {
          if (document.hidden) fingers.clear();
        };
        const onWheel = (ev: WheelEvent) => {
          // the wheel scrolls the page past the town, unless the town is the page (full screen), Ctrl / ⌘ is held, or the
          // town has the keyboard (a click or Tab put it there)
          if (!latest.current.full && !latest.current.cinema && !ev.ctrlKey && !ev.metaKey && document.activeElement !== canvas) return;
          ev.preventDefault();
          const k = ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 400 : 1;
          e.zoomBy({ wheel: Math.max(-200, Math.min(200, ev.deltaY * k)) });
        };
        const onMenu = (ev: Event) => ev.preventDefault();
        const onKey = (ev: KeyboardEvent) => {
          const down = ev.type === 'keydown';
          // (features/town/stageKeys.ts: a greeting's bubble or an order's card is not a sheet and never stops a walk)
          const onControl = ev.target instanceof HTMLElement && ev.target !== document.body && ev.target !== canvas;
          if (!stageTakesKey({ code: ev.code, down, mod: ev.ctrlKey || ev.metaKey || ev.altKey, typing: down && isTypingTarget(ev.target), sheet: down && blockingOpen(), onControl, sidePanel: down && sidePanelOpen() })) return;
          if (e.key(ev.code, down, ev.repeat) && down) ev.preventDefault();
        };
        const onBlur = () => e.releaseKeys();
        // the graphics card was taken away (a driver reset, too many contexts): stop drawing and wait for it; when it
        // comes back the town is built again, when it does not the page goes on without the world
        let lostTimer = 0;
        const onLost = (ev: Event) => {
          ev.preventDefault();
          e.stop();
          window.clearTimeout(lostTimer);
          lostTimer = window.setTimeout(() => {
            if (!life.gone) cbRef.current.onFail?.();
          }, RESTORE_WAIT_MS);
        };
        const onRestored = () => {
          window.clearTimeout(lostTimer);
          if (!life.gone) setGeneration((g) => g + 1);
        };
        canvas.addEventListener('pointerdown', onDown);
        canvas.addEventListener('pointermove', onMove);
        canvas.addEventListener('pointerup', onUp);
        canvas.addEventListener('pointercancel', onUp);
        canvas.addEventListener('pointerleave', onLeave);
        canvas.addEventListener('touchstart', onTouch, { passive: false });
        box.addEventListener('touchmove', onTouchMove, { passive: false });
        box.addEventListener('pointerdown', onBoxDown);
        box.addEventListener('pointermove', onBoxMove);
        box.addEventListener('pointerup', onBoxUp);
        box.addEventListener('pointercancel', onBoxUp);
        box.addEventListener('click', onBoxClick, true);
        document.addEventListener('visibilitychange', onHidden);
        canvas.addEventListener('click', onClick);
        canvas.addEventListener('wheel', onWheel, { passive: false });
        canvas.addEventListener('contextmenu', onMenu);
        canvas.addEventListener('webglcontextlost', onLost);
        canvas.addEventListener('webglcontextrestored', onRestored);
        window.addEventListener('keydown', onKey);
        window.addEventListener('keyup', onKey);
        window.addEventListener('blur', onBlur);
        cleanups.push(() => {
          ro?.disconnect();
          io?.disconnect();
          canvas.removeEventListener('pointerdown', onDown);
          canvas.removeEventListener('pointermove', onMove);
          canvas.removeEventListener('pointerup', onUp);
          canvas.removeEventListener('pointercancel', onUp);
          canvas.removeEventListener('pointerleave', onLeave);
          canvas.removeEventListener('touchstart', onTouch);
          box.removeEventListener('touchmove', onTouchMove);
          box.removeEventListener('pointerdown', onBoxDown);
          box.removeEventListener('pointermove', onBoxMove);
          box.removeEventListener('pointerup', onBoxUp);
          box.removeEventListener('pointercancel', onBoxUp);
          box.removeEventListener('click', onBoxClick, true);
          document.removeEventListener('visibilitychange', onHidden);
          canvas.removeEventListener('click', onClick);
          canvas.removeEventListener('wheel', onWheel);
          canvas.removeEventListener('contextmenu', onMenu);
          canvas.removeEventListener('webglcontextlost', onLost);
          canvas.removeEventListener('webglcontextrestored', onRestored);
          window.clearTimeout(lostTimer);
          window.clearTimeout(swallowTimer);
          fingers.clear();
          window.removeEventListener('keydown', onKey);
          window.removeEventListener('keyup', onKey);
          window.removeEventListener('blur', onBlur);
        });
      });
    });
    return () => {
      life.gone = true;
      cancelAnimationFrame(startId);
      cancelAnimationFrame(second.id);
      for (const c of cleanups) c();
      life.engine?.destroy();
      engineRef.current = null;
      setReady(false);
    };
  }, [generation, flat, world]);

  useEffect(() => {
    flatRef.current = flat;
  }, [flat]);

  useEffect(() => {
    latest.current.state = state;
    engineRef.current?.setState(state);
  }, [state]);

  useEffect(() => {
    latest.current.paused = paused;
    engineRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    latest.current.overview = overview;
    engineRef.current?.setOverview(overview);
  }, [overview]);
  useEffect(() => {
    latest.current.cinema = cinema;
    engineRef.current?.setCinema(cinema);
  }, [cinema]);

  useEffect(() => {
    latest.current.lotLabels = lotLabels;
    engineRef.current?.setLotLabels(lotLabels ?? {});
  }, [lotLabels]);

  useEffect(() => {
    latest.current.inset = { right: insetRight, bottom: insetBottom };
    engineRef.current?.setInset(insetRight, insetBottom);
  }, [insetRight, insetBottom]);

  useEffect(() => {
    latest.current.speaking = speaking;
    engineRef.current?.setSpeaking(speaking);
  }, [speaking]);

  useEffect(() => {
    latest.current.visitorIn = visitorIn;
    engineRef.current?.setVisitorIn(visitorIn);
  }, [visitorIn]);

  useEffect(() => {
    latest.current.safe = { top: safeTop, right: safeRight, bottom: safeBottom, left: safeLeft };
    engineRef.current?.setSafe(latest.current.safe);
  }, [safeTop, safeRight, safeBottom, safeLeft]);

  useEffect(() => {
    latest.current.hint = hint;
    engineRef.current?.setHint(hint);
  }, [hint]);

  // (a target object made again each render is the same quest: compared by what it points at)
  const guideKey = guide ? JSON.stringify(guide) : '';
  useEffect(() => {
    const g = guideKey ? (JSON.parse(guideKey) as TravelTarget) : null;
    latest.current.guide = g;
    engineRef.current?.setGuide(g);
  }, [guideKey]);

  useEffect(() => {
    latest.current.full = full;
    engineRef.current?.setFull(full);
  }, [full]);

  useImperativeHandle(
    ref,
    (): TownStageHandle => ({
      streetSpot: () => (flatRef.current ? null : (engineRef.current?.streetSpot() ?? null)),
      talkAt: (placeId, setting, opts, ready) => {
        if (flatRef.current) return false;
        const e = engineRef.current;
        // (`ready` is kept until it has run, then dropped: an engine made again while the two still walk runs it itself)
        const talk = { placeId, setting, visitor: opts.visitor ?? null, alone: !!opts.alone, ready: null as (() => void) | null };
        talk.ready = () => {
          talk.ready = null;
          ready();
        };
        latest.current.talk = talk;
        if (!e) return true;
        const staged = e.talkAt(placeId, setting, opts, () => talk.ready?.());
        if (!staged) talk.ready = null;
        return staged;
      },
      endTalk: () => {
        latest.current.talk = null;
        engineRef.current?.endTalk();
      },
      enterOwnRoom: (room, door, out, ready, cast) => (flatRef.current ? false : (engineRef.current?.enterOwnRoom(room, door, out, ready, cast) ?? false)),
      standInRoom: (who, at) => (flatRef.current ? false : (engineRef.current?.standInRoom(who, at) ?? false)),
      refreshHome: (home, at) => (flatRef.current ? false : (engineRef.current?.refreshHome(home, at) ?? false)),
      pickInHome: (x, y, spots) => (flatRef.current ? null : (engineRef.current?.pickInHome(x, y, spots) ?? null)),
      onHomeClick: (fn) => void (homeClick.current = fn),
      setAway: (id, away) => engineRef.current?.sim.setAway(id, away),
      affection: (o) => (flatRef.current ? false : (engineRef.current?.affection(o) ?? false)),
      letGo: () => engineRef.current?.letGo(),
      distanceTo: (id) => (flatRef.current ? null : (engineRef.current?.distanceTo(id) ?? null)),
      affectionNow: () => engineRef.current?.affectionNow() ?? { hands: null, carrying: null, busy: false },
      dressFor: (who) => {
        if (!flatRef.current) engineRef.current?.wearScene(who);
      },
      meet: (placeId, ready) => (flatRef.current ? false : (engineRef.current?.meet(placeId, ready) ?? false)),
      listenFrom: (spot, who) => (flatRef.current ? false : (engineRef.current?.listenFrom(spot, who) ?? false)),
      joinTalk: (host, who, rivals) => {
        if (!flatRef.current) engineRef.current?.joinTalk(host, who, rivals);
      },
      leaveTalk: (id) => {
        if (!flatRef.current) engineRef.current?.sim.leaveAside(id);
      },
      sceneBeat: (b) => {
        if (!flatRef.current) engineRef.current?.sceneBeat(b);
      },
      endListen: () => {
        if (!flatRef.current) engineRef.current?.endListen();
      },
      addExtra: (make) => (flatRef.current ? null : (engineRef.current?.addExtra(make) ?? null)),
      gather: (at, who) => {
        if (!flatRef.current) engineRef.current?.gather(at, who);
      },
      passenger: (id, on) => {
        if (!flatRef.current) engineRef.current?.passenger(id, on);
      },
      stopWalk: () => {
        if (!flatRef.current) engineRef.current?.sim.stopDead();
      },
      crowd: (except) => {
        if (!flatRef.current) engineRef.current?.crowd(except);
      },
      emote: (target, kind) => engineRef.current?.emote(target, kind),
      act: (target, anim) => engineRef.current?.act(target, anim),
      burst: (kind, at, to) => engineRef.current?.burst(kind, at, to),
      walkTo: (id, then) => engineRef.current?.walkTo(id, then) ?? false,
      walkToActivity: (id, then) => {
        const e = flatRef.current ? null : engineRef.current;
        if (!e) return false;
        // far away (the map's WARP_FAR, as a far talk): a dip to dark and the player is there, not a walk of ten seconds
        const spot = world.activities?.[id];
        if (spot && talkIsFar(e.sim.player, { x: spot.stand.x + 0.5, y: spot.stand.y + 0.5 })) {
          const snap = snapshotOf(e, latest.current.state.marker);
          const at = snap ? warpSpot({ kind: 'activity', id }, snap.residents.filter((r) => !r.inside), snap.player.heading, world) : null;
          if (at && e.warpPlayer(at, at.heading, then)) return true;
        }
        return e.walkToActivity(id, then);
      },
      pointOf: (target) => engineRef.current?.screenPointOf(target) ?? null,
      speakerPointOf: (target) => (flatRef.current ? null : (engineRef.current?.speakerPoint(target) ?? null)),
      float: (target, text) => engineRef.current?.float(target, text),
      celebrate: (id) => engineRef.current?.celebrate(id) ?? 0,
      grow: (steps) => engineRef.current?.grow(steps) ?? 0,
      focus: () => {
        if (canvasRef.current) {
          canvasRef.current.focus({ preventScroll: true });
          return;
        }
        // no world: the first resident of the list, once the panel that was open has given its place back to it
        requestAnimationFrame(() => boxRef.current?.querySelector<HTMLElement>('.town-flat button')?.focus({ preventScroll: true }));
      },
      box: () => boxRef.current,
      rect: () => boxRef.current?.getBoundingClientRect() ?? null,
      mapSnapshot: () => snapshotOf(flatRef.current ? null : engineRef.current, latest.current.state.marker),
      fishing: (phase, tier) => {
        if (!flatRef.current) engineRef.current?.fishing(phase, tier);
      },
      guideDistance: () => (flatRef.current ? null : (engineRef.current?.guideDistance() ?? null)),
      rideState: () => (flatRef.current || !engineRef.current ? { near: null, riding: null, own: null } : engineRef.current.rideState()),
      toggleRide: (force) => (!flatRef.current && engineRef.current ? engineRef.current.toggleRide(force) : false),
      setRideGate: (gate) => engineRef.current?.setRideGate(gate),
      setRideLock: (why) => engineRef.current?.setRideLock(why),
      summonRide: (id, kind, v, speed) => (!flatRef.current && engineRef.current ? engineRef.current.summonRide(id, kind, v, speed) : false),
      travelTo: (target, mode, then) => {
        const e = flatRef.current ? null : engineRef.current;
        if (!e) return false;
        if (mode === 'walk') {
          if (target.kind === 'place') return e.sim.walkToDoor(target.id, then);
          if (target.kind === 'resident') return e.walkTo(target.id, then);
          if (target.kind === 'activity') return e.walkToActivity(target.id, then);
          return e.sim.walkToTile({ x: Math.floor(target.x), y: Math.floor(target.y) }, then);
        }
        const snap = snapshotOf(e, latest.current.state.marker);
        if (!snap) return false;
        const spot = warpSpot(target, snap.residents.filter((r) => !r.inside), snap.player.heading, world);
        return !!spot && e.warpPlayer(spot, spot.heading, then);
      },
      hurry: () => {
        const e = flatRef.current ? null : engineRef.current;
        return !!e && e.hurry();
      },
    }),
    [world],
  );

  return (
    <div
      ref={boxRef}
      className={'town-stage' + (flat ? ' is-flat' : '') + (cinema ? ' is-cinema' : '') + (className ? ' ' + className : '')}
      role={flat ? 'region' : undefined}
      aria-label={flat ? (label ?? 'Thị trấn') : undefined}
    >
      {!flat && (
        <>
          <canvas ref={skyRef} style={LAYER} aria-hidden="true" />
          <canvas key={generation} ref={canvasRef} className="town-stage-canvas" style={{ position: 'relative' }} role="img" aria-label={label ?? 'Thị trấn'} tabIndex={0} />
          <canvas ref={overlayRef} style={LAYER} aria-hidden="true" />
          {softCheck && <SoftFpsCheck place={softCheck} ready={ready} engine={getEngine} />}
          {!ready && (
            <div className="town-loading" role="status">
              <p className="town-loading-text">
                <Icon icon={LoaderCircle} size={18} className="icon-spin" />
                {loading ?? 'Đang dựng thị trấn…'}
              </p>
            </div>
          )}
        </>
      )}
      {children}
      {!flat && <StageStick ref={stickRef} />}
      <StageResize box={boxRef} />
    </div>
  );
}
