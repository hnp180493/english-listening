// "Mượn xe của Sam" / "Thuê · 5 xu" beside a vehicle parked about, "Trả xe" while riding (three/scene/vehicles3d.ts;
// owner, 2026-11-26: "có xe ngựa cho chạy nhanh hơn chẳng hạn… xe/ngựa hoặc nhiều thứ khác"). E does the same on a
// keyboard. Each parked vehicle has a keeper (core/town/rideTerms.ts; owner, 2026-11-29: "mấy cái xe này vẫn cho trộm
// thoải mái hả?"): a friend's is lent, anybody else's is rented (the one main action), and "Lấy luôn", a small button
// beside it (never for a hire vehicle nobody keeps: locked to its dock, a rent only), takes it without asking: the keeper, if they see it, shouts one line (heard first, then shown decoded
// with its meaning in a bubble). With a vehicle of the learner's own (the garage, data/townGarage.ts) and nothing to
// borrow in reach: "Gọi …" brings it ("phải có mua đứt luôn chứ"); on it or beside it: "Lên …" / "Xuống xe". Read
// from the stage a few times a second; shown only when there is something to do.

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { Bike, Car, CarFront, CircleArrowDown, Hand, HeartPulse, Truck, X, type LucideIcon } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { DURABILITY_MAX, TOW_FEE, isDurable, isWrecked, wearStage } from '../../core/town/carWear';
import { carDurability, subscribeCarWear, towCar } from '../../core/town/carWearStore';
import { cityPerson } from '../../core/town/cityPeople';
import { useTownCity } from '../../core/town/cityStore';
import { rideTermsNow } from '../../core/town/rideStore';
import { RIDE_RENT_XU } from '../../core/town/rideTerms';
import { useTownProgress } from '../../core/town/store';
import { speak, stopSpeakingIfOwner } from '../../core/tts';
import { rideShout, type RideShout } from '../../data/rideShouts';
import { townPlace } from '../../data/town';
import { garageVehicle } from '../../data/townGarage';
import type { VehicleKind } from '../../data/townWorld';
import { dictationAudio, safeDecode } from '../dictation/decodeCache';
import type { RideState, TownStageHandle } from './engine/stage';
import { SoundBars } from './art';
import { useSaidLine } from './friends/useSaidLine';
import { pickedVehicle } from './garagePick';
import { rideGate, takeRide } from './rideDeal';
import { useTownUi } from './townUi';
import { RIDES } from './three/scene/vehicles3d';
import { tl, tr } from '../../i18n';
import { meaningUnder } from '../../i18n/meaning';
import './rideButton.css';

const ICONS: Readonly<Record<VehicleKind, LucideIcon>> = { bike: Bike, scooter: Bike, car: Car, horse: Bike, motorbike: Bike, sportscar: CarFront };
const NONE: RideState = { near: null, riding: null, own: null, parked: null, wear: null };
/** How long the shout's bubble stays once said (ms). */
const SHOUT_SHOWN_MS = 9000;

/** How the line is really said (the decoder's spoken form), when that is more than the written words in lower case. */
function spokenOf(text: string): string | null {
  const spoken = safeDecode(text).spokenText.trim();
  const plain = (t: string) => t.toLowerCase().replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim();
  return spoken && plain(spoken) !== plain(text) ? spoken : null;
}

/** Said over the learner, and the button's title, while hurt. */
const HURT_LOCK = 'Đang bị thương: khám ở bệnh viện xong mới đi xe được.';

const keeperName = (id: string | null): string => (id ? (townPlace(id)?.resident ?? cityPerson(id)?.name ?? '') : '');

/**
 * `hurt`: a visit to the hospital is owed after a tumble (Westbay, core/town/accident.ts): no vehicle at all until then
 * (owner, 2026-12-12: "vậy bị thương không được đi xe chứ?"). The stage refuses every way on; the button says why.
 */
export default function RideButton({ stage, city = false, hurt = false, onHeal }: { stage: RefObject<TownStageHandle | null>; city?: boolean; hurt?: boolean; onHeal?: () => void }) {
  const [state, setState] = useState<RideState>(NONE);
  const progress = useTownProgress();
  // (the terms are read when drawn: a heart won, a scene heard in Westbay or xu earned draw it again)
  useTownCity();
  const ui = useTownUi();
  const mine = pickedVehicle(progress.bought, ui.ride);
  // the picked own car's durability (this browser: core/town/carWearStore.ts), drawn again when it changes
  const mineWear = useSyncExternalStore(subscribeCarWear, () => (mine && isDurable(mine.kind) ? carDurability(mine.id) : DURABILITY_MAX));
  // the gate the stage asks before every way onto a parked vehicle (this button, E, a tap that walked there)
  const gate = useMemo(() => rideGate(city, (xu) => stage.current?.float('player', tl`−${xu} xu`)), [city, stage]);
  useEffect(() => {
    const read = () => {
      const h = stage.current;
      // (set again each time: the stage's engine may come after this button)
      h?.setRideGate?.(gate);
      h?.setRideLock?.(hurt ? tr(HURT_LOCK) : null);
      const s = h?.rideState() ?? NONE;
      setState((o) => (o.near === s.near && o.riding === s.riding && o.own === s.own && o.parked?.keeper === s.parked?.keeper && o.parked?.sees === s.parked?.sees && o.wear === s.wear ? o : s));
    };
    read();
    const id = window.setInterval(read, 250);
    // (the gate is left in place when this button goes: it is hidden during a talk, a card at the bottom or the build
    // panel, and E must still go through the same terms then; it reads the terms when asked, never stale. A stage
    // given no gate at all gets nobody onto a parked vehicle: engine3d.ts mount)
    return () => window.clearInterval(id);
  }, [stage, gate, hurt]);

  // the keeper's shout: heard first (sound bars), then its words, decoded, and what it means
  const voice = useSaidLine();
  const [owner] = useState<object>(() => ({}));
  const [shout, setShout] = useState<{ line: RideShout; sounding: boolean } | null>(null);
  const hide = useRef(0);
  const say = useCallback(
    async (line: RideShout) => {
      window.clearTimeout(hide.current);
      setShout({ line, sounding: true });
      if (line.city) {
        // a Westbay person: the browser's voice of their sex, never a clip
        const gender = cityPerson(line.keeper)?.gender ?? 'male';
        await speak(dictationAudio({ text: line.text }).connected.trim(), { mode: 'connected', voice: { voice: `scene-${line.keeper}`, gender }, browserOnly: true, owner, auto: true, ambient: true });
      } else await voice.play({ text: line.text, who: 'them' }, line.keeper, { auto: true, ambient: true });
      setShout((s) => (s?.line === line ? { line, sounding: false } : s));
      hide.current = window.setTimeout(() => setShout((s) => (s?.line === line ? null : s)), SHOUT_SHOWN_MS);
    },
    [voice, owner],
  );
  useEffect(
    () => () => {
      window.clearTimeout(hide.current);
      stopSpeakingIfOwner(owner);
    },
    [owner],
  );
  const bubble = shout && (
    <div className="town-ride-shout" role="status" aria-live="polite">
      <div className="town-ride-shout-head">
        <span className="town-ride-shout-who">{keeperName(shout.line.keeper)}</span>
        <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => setShout(null)} aria-label="Đóng">
          <Icon icon={X} size={14} />
        </button>
      </div>
      {shout.sounding ? (
        <SoundBars on />
      ) : (
        <>
          <p className="town-said-plain" lang="en">
            {shout.line.text}
          </p>
          {spokenOf(shout.line.text) && (
            <p className="town-ride-shout-spoken" lang="en">
              {spokenOf(shout.line.text)}
            </p>
          )}
          {meaningUnder(shout.line.text, tr(shout.line.vi)) != null && <p className="town-ep-vi">{shout.line.vi}</p>}
        </>
      )}
    </div>
  );

  // G: call your own vehicle (or horse) to where you stand and get on; G again gets off (as E does: owner 2026-12-19,
  // "bấm G tiếp sao không xuống xe"). The button does the same
  useEffect(() => {
    if (!mine && !state.riding) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'g' && e.key !== 'G') return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (state.riding) {
        stage.current?.toggleRide();
        return;
      }
      if (!mine) return;
      if (isDurable(mine.kind) && isWrecked(carDurability(mine.id))) return;
      if (stage.current?.summonRide(mine.id, mine.kind, mine.v, mine.speed)) setState({ ...NONE, riding: mine.kind, own: mine.id });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mine, state.riding, stage]);

  const kind = state.riding ?? state.near;
  // admin (the sandbox): hurt, one tap heals at once, no hospital (owner, 2026-12-12)
  if (hurt && !state.riding && onHeal) {
    return (
      <>
        {bubble}
        <button type="button" className="town-pill town-hud-btn town-ride" onClick={onHeal} title="Chế độ admin: khỏi ngay, không cần tới bệnh viện">
          <Icon icon={HeartPulse} size={17} />
          <span>Chữa ngay (admin)</span>
        </button>
      </>
    );
  }
  // hurt: whatever is in reach, no getting on (getting off is still allowed: the tumble already put them off)
  if (hurt && !state.riding && (kind || mine)) {
    return (
      <>
        {bubble}
        <button type="button" className="town-pill town-hud-btn town-ride" disabled title={tr(HURT_LOCK)}>
          <Icon icon={HeartPulse} size={17} />
          <span>Đang bị thương</span>
        </button>
      </>
    );
  }
  // a wreck of the learner's own: the engine is dead; a tow brings it back running (core/town/carWear.ts)
  if (mine && !state.riding && isWrecked(mineWear) && (!kind || state.own === mine.id)) {
    const tow = () => {
      const { fee } = towCar(mine.id);
      stage.current?.float('player', fee > 0 ? tl`−${fee} xu · xe về gara` : 'Xe về gara');
    };
    return (
      <>
        {bubble}
        <button type="button" className="town-pill town-hud-btn town-ride" onClick={tow} title={tl`Xe chết máy: gọi xe cứu hộ kéo về gara, ${TOW_FEE} xu`}>
          <Icon icon={Truck} size={17} />
          <span>{tl`Gọi xe cứu hộ · ${TOW_FEE} xu`}</span>
        </button>
      </>
    );
  }
  if (!kind) {
    if (!mine) return bubble || null;
    const call = () => {
      if (stage.current?.summonRide(mine.id, mine.kind, mine.v, mine.speed)) setState({ ...NONE, riding: mine.kind, own: mine.id });
    };
    return (
      <>
        {bubble}
        <button type="button" className="town-pill town-hud-btn town-ride" onClick={call} aria-keyshortcuts="G" title={tl`Gọi ${tr(mine.name)} tới chỗ bạn (G)`}>
          <Icon icon={ICONS[mine.kind]} size={17} />
          <span>{mine.kind === 'horse' ? 'Gọi ngựa' : 'Gọi xe'}</span>
        </button>
      </>
    );
  }
  const riding = !!state.riding;
  const own = state.own ? garageVehicle(state.own) : undefined;
  const parked = !riding && !own ? state.parked : null;
  if (parked) {
    // a vehicle parked about: lent to a friend, else rented; "Lấy luôn" beside a rent
    const terms = rideTermsNow(parked.keeper, city);
    const name = keeperName(parked.keeper);
    const take = () => {
      // on first; what follows only once really on, for the vehicle the stage put the learner on
      const done = takeRide(stage.current, city, gate);
      if (done?.out.shout && done.parked.keeper) {
        const line = rideShout(done.parked.keeper);
        if (line) void say(line);
      }
    };
    if (terms.main === 'borrow') {
      const label = name ? tl`Mượn xe của ${name}` : tl`Mượn ${tr(RIDES[kind].name)}`;
      return (
        <>
          {bubble}
          <button type="button" className="town-pill town-hud-btn town-ride" onClick={() => stage.current?.toggleRide()} aria-keyshortcuts="E" title={tl`${label} (E)`}>
            <Icon icon={ICONS[kind]} size={17} />
            <span>{label}</span>
          </button>
        </>
      );
    }
    const why = terms.why === 'xu' ? tl`Cần ${RIDE_RENT_XU} xu` : terms.why === 'took' ? tl`Hôm nay ${name} không cho bạn mượn nữa` : name ? tl`Xe của ${name}` : kind === 'horse' ? 'Ngựa cho thuê' : 'Xe cho thuê';
    // (nobody keeps it: a hire vehicle, locked to its dock; only the rent)
    return (
      <>
        {bubble}
        <div className="town-ride town-ride-pair">
          {terms.take && (
            <button type="button" className="town-pill town-hud-btn town-ride-take" onClick={take} title={tl`Lấy luôn xe của ${name}, không trả tiền`}>
              <Icon icon={Hand} size={15} />
              <span>Lấy luôn</span>
            </button>
          )}
          <button type="button" className="town-pill town-hud-btn town-ride-rent" onClick={() => stage.current?.toggleRide()} disabled={!terms.can} aria-keyshortcuts="E" title={tl`${why} · thuê ${RIDE_RENT_XU} xu (E)`}>
            <Icon icon={ICONS[kind]} size={17} />
            <span>{tl`Thuê · ${RIDE_RENT_XU} xu`}</span>
          </button>
        </div>
      </>
    );
  }
  const off = own ? 'Xuống xe' : 'Trả xe';
  // the car's wear, a thin bar in the button while it is worn
  const wear = riding && state.wear != null && state.wear < DURABILITY_MAX ? state.wear : null;
  // (the learner's own: a short label, its name in the tooltip; the button sits beside the main one on a phone)
  const on = own ? (own.kind === 'horse' ? 'Lên ngựa' : 'Lên xe') : tl`Mượn ${tr(RIDES[kind].name)}`;
  const title = riding ? (own ? 'Xuống xe (E)' : 'Trả xe (E)') : own ? tl`Lên ${tr(own.name)} (E)` : tl`Mượn ${tr(RIDES[kind].name)} (E)`;
  return (
    <>
      {bubble}
      <button type="button" className={'town-pill town-hud-btn town-ride' + (riding ? ' is-on' : '')} onClick={() => stage.current?.toggleRide()} aria-keyshortcuts={riding ? 'E G' : 'E'} title={title}>
        <Icon icon={riding ? CircleArrowDown : ICONS[kind]} size={17} />
        <span>{riding ? off : on}</span>
        {wear !== null && (
          <span className={`town-ride-wear is-${wearStage(wear)}`} role="img" aria-label={tl`Xe còn ${wear}%`}>
            <i style={{ width: `${wear}%` }} />
          </span>
        )}
      </button>
    </>
  );
}
