// Westbay, the city (docs/town.md §20, docs/city.md): the second map of the town's 3D stage, reached by bus no. 9.
// One job, as in the town: walk up to somebody, listen, understand. The city's people have STORIES in episodes
// (a scene of 12–18 lines between two or three people, three questions, then the words), each tied to somebody the
// learner already knows from the town; the people known have short talks; a town resident may be up here for the
// day; the benches, Gianna's radio and the bus are things to use, as in the town.
//
// The page is small on purpose: the stage, one button for what is beside the player, a sheet for what is heard, and
// "Người quen" (who has been met, who waits). No build panel, no map. "Chơi" holds the town's panels that need no place
// in the town (owner 2026-12-15: "ở thành phố là mất hết game à?", "tao muốn chat với người yêu tao cũng không cho?"):
// Sổ tay, Nhắn tin, Hẹn hò, Kỷ niệm, Tiệm quà, Tủ đồ, Sưu tầm, Nhân vật, each opened HERE as a sheet, never a jump to the
// town; the games tied to a place (café, fishing, farm…) stay in the town. The partner's own texts are written here too.

import TownToast from '../TownToast';
import { blockingOpen, isTypingTarget } from '../stageKeys';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Briefcase, BusFront, CircleHelp, Ear, FileText, Footprints, Gift, Heart, Maximize2, MessageCircle, MessagesSquare, Minimize2, Video, X } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import PageHeader from '../../../components/PageHeader';
import ShortcutsHelp from '../../../components/ShortcutsHelp';
import { ADMIN } from '../../../core/admin';
import { navigate, parseHash } from '../../../core/nav';
import { chaptersToday, CITY_INVITE_HEARTS, cityEventsOn, nextToMeet, outingToday, sceneNow, sceneOwner, scenesWith, visitorsNow, seasonsOpen, type SceneNow } from '../../../core/town/city';
import { CITY_PEOPLE, cityPerson } from '../../../core/town/cityPeople';
import { arriveInCity, loadTownCity, useTownCity } from '../../../core/town/cityStore';
import type { CityEvent, CityScene } from '../../../core/town/cityTypes';
import { balance } from '../../../core/town/economy';
import { earnedTotal } from '../../../core/town/progress';
import { friendHearts } from '../../../core/town/friendship';
import { kidsOf, partnerOf, relationsOf } from '../../../core/town/life';
import { suitorOf } from '../../../data/romance';
import type { SceneSpot } from '../../../data/romance/places';
import { ACTIVITIES, type ActivityId } from '../activities/types';
import { PANELS } from '../activities/registry';
import Popover from '../../../components/Popover';
import { markSeenToday, noteJealousy, useTownLife } from '../../../core/town/lifeStore';
import { useTownProgress } from '../../../core/town/store';
import { CAST_VOICES } from '../../../core/town/voices';
import { scenesHeard, townToday } from '../../../core/town/worldStore';
import { CITY_EVENTS, CITY_OUTINGS, CITY_OVERHEARD, CITY_SCENES, CITY_SEASONS } from '../../../data/city';
import { CITY_SHIFTS } from '../../../data/city/shifts';
import { CITY_DECOR_ON, CITY_PLACE_IDS, CITY_PLACES, cityWorldWith } from '../../../data/cityWorld';
import type { PlaceView } from '../../../core/town/overview';
import type { MapSnapshot, TravelMode, TravelTarget } from '../engine/stage';
import { prefersReducedMotion } from '../../../core/motion';
import { TOWN_PLACES, townPlace } from '../../../data/town';
import { thingKind, type ActivitySpotId, type PlaceId } from '../../../data/townWorld';
import { getLang, tl, tr } from '../../../i18n';
import { Coin, Portrait } from '../art';
import type { Marker, Near, StageState, TownStageHandle } from '../engine/stage';
import { usePanelKeys } from '../panelKeys';
import { usePlayerOnStage } from '../playerStage';
import MiniMap from '../map/MiniMap';
import ListenPanel from '../scenes/ListenPanel';
import Celebrations from '../activities/album/Celebrations';
import type { TownCelebration } from '../../../core/town/store';
import { PIRATE_CHANNEL, pirateOn } from './pirateChannel';
import { CAR_RADIO, listenTitle, PIRATE_RADIO, thingPrompt } from '../scenes/things';
import CarRadio from '../scenes/CarRadio';
import { listensOnTheMove, stageHeld, useRadioOffWhenParked } from '../scenes/rideRadio';
import { holdWeatherSound, playSfx } from '../sfx';
import { setListeningScene } from '../../../core/ambientSpeech';
import { useWakeLock } from '../useWakeLock';
import { narrowStage, useFullStage, useStageInsets, useTownTheme } from '../stageShell';
import { holdTownGraphics } from '../townGraphics';
import { chooseCityKit } from '../three/scene/cityKitStore';
import TownStage3D from '../three/TownStage3D';
import { SoftOffer } from '../softStage';
import { softCheckFor, useStageMode } from '../softMode';
import { useTownUi } from '../townUi';
import { useTownGrow } from '../growUi';
import { useAiStatus } from '../../../core/ai';
import { anyPing, useChatPings, usePartnerTextRunner } from '../../chat/pings';
import { faceTalk } from '../../chat/partnerTexts';
import { chatName } from '../../chat/context';
import { canTalkWith, chatPeople, TALKERS } from '../../chat/access';
import type { TalkPanelHandle } from '../../chat/TalkPanel';
import SkyChip from '../SkyChip';
import { eventToday } from './cityEvents';
import QuestTracker from '../QuestTracker';
import RideButton from '../RideButton';
import { cityQuests, followed, HOSPITAL_QUEST_ID, hospitalQuest, taxiQuest, type Quest } from '../quests';
import { arriveTaxi, closeTaxi, dropTaxi, useTaxiRide } from '../../../core/town/taxiStore';
import { TAXI_ARRIVE } from '../../../core/town/taxi';
import { taxiPlaceName } from './taxiPlace';
import { DISPATCH_SHIFTS_A_DAY } from '../../../core/town/dispatch';
import { dispatchOpen, shiftsPaidToday } from '../../../core/town/dispatchStore';
import { DISPATCH_QUEST_ID, dispatchQuest } from '../dispatch/dispatchQuest';
import { OFFICE_AT } from '../../../data/city/dispatch/places';
import { PhoneCall } from 'lucide-react';
import { useCityJob } from '../jobs/useCityJob';
import { useStreetsLayer } from '../streets/useStreetsLayer';
import { useStreets } from '../streets/streetsStore';
import Scanner from '../streets/Scanner';
import StopPanel from '../streets/StopPanel';
import TumblePanel from '../streets/TumblePanel';
import LaneShout from '../streets/LaneShout';
import FightPanel from '../streets/FightPanel';
import { SheetWideButton } from '../SheetWide';
import { SKIP_AFTER_ANSWER, townPlayKeyOf, useShortcutPrefs } from '../../../core/shortcuts';
import { clearTumble, setTumbleFree, useTumble } from '../streets/tumble';
import { boardAmbulance, clearAmbulanceAsk, useAmbulanceAsk } from '../streets/ambulanceRide';
import { healNow, visitOwed } from '../../../core/town/accidentStore';
import { hospitalVisit } from '../../../data/city/hospital';
import { withJobCast } from '../jobs/jobCast';
import { spotToRestore, useSpotSaver } from '../townSpot';
import { sceneRun } from '../romance/sceneRun';
import { ambushFocus, rightHere, useAmbush } from '../romance/useAmbush';
import type { JobDoc } from '../../../core/town/jobDoc';
import { jobDone, jobScenesOpen } from '../../../core/town/jobProgress';
import { loadTownJobs, useTownJobs } from '../../../core/town/jobsStore';
import { CITY_JOBS } from '../../../data/city/jobs';
import './cityLooks';
import './cityPlaces3d';
// the learner's hideout behind Gus's hut (../hideout, docs/town.md §29): its two looks, the panel, the quest card
import '../hideout/hideout3d';
import '../garageShop/garageShop3d';
import { GARAGE_DECOR, GARAGE_THING } from '../../../data/city/garageShop';
import { HIDEOUT_DOOR, HIDEOUT_HOME, HIDEOUT_LET, HIDEOUT_THING } from '../../../data/city/hideout';
import { ownsHideout } from '../../../core/town/hideout';
import { useTownHideout } from '../../../core/town/hideoutStore';
import { useHeat } from '../jobs/heatStore';
import { HIDEOUT_QUEST_ID, hideoutQuest } from '../hideout/hideoutQuest';
import { KeyRound, Store, Wrench } from 'lucide-react';
// the learner's assets after the office (../assets, docs/town.md §34): the panel, the quest card, the managers
import { ASSET_MANAGERS, ASSETS_QUEST_PREFIX, assetsQuest } from '../assets/assetsQuest';
import { ASSETS, type AssetId } from '../../../core/town/assets';
// the clock as a rule: opening hours (docs/town.md §33)
import { hourLabel, opensAt } from '../../../data/city/hours';
import { makeHoursLayer } from './hours3d';
import { skyNow } from '../../../core/town/skyNow';
import { useGameHour, withHours } from './hoursQuest';
import TownSettingsButton from '../TownSettingsButton';
import { GameIcon } from '../skin/GameIcon';
import PlayMenu from '../skin/PlayMenu';
import { hasFace } from '../skin/person';
import '../town.css';
import SceneFrame from '../skin/SceneFrame';
import '../skin/skin.css';
import '../skin/chatNight.css';
import './city.css';

const CityScenePanel = lazy(() => import('./CityScenePanel'));
const CityPeople = lazy(() => import('./CityPeople'));
const CityToday = lazy(() => import('./CityToday'));
/** Talking freely with somebody of Westbay (docs/chat.md §16). */
const TalkDoor = lazy(() => import('../../chat/TalkDoor'));
const CityEventPanel = lazy(() => import('./CityEventPanel'));
const ShiftPanel = lazy(() => import('./ShiftPanel'));
const TaxiPanel = lazy(() => import('./TaxiPanel'));
const GaragePanel = lazy(() => import('../activities/GaragePanel'));
const HideoutPanel = lazy(() => import('../hideout/HideoutPanel'));
const RegistryPanel = lazy(() => import('../romance/RegistryPanel'));
// courting and married life with somebody of Westbay (docs/marriage-plan.md §7): the town's panels, here beside them
const LovePanel = lazy(() => import('../romance/LovePanel'));
const GiftGive = lazy(() => import('../friends/GiftGive'));
const GiftShopPanel = lazy(() => import('../activities/GiftShopPanel'));
/** Rico's dispatch office in the old gatehouse (../dispatch, docs/town.md §27). */
const DispatchOffice = lazy(() => import('../dispatch/DispatchOffice'));
/** The learner's assets: the stall, the workshop, the Bay FM sponsorship (../assets, docs/town.md §34). */
const AssetsPanel = lazy(() => import('../assets/AssetsPanel'));
/** The full map (M, or the minimap): the town's, on Westbay's world. */
const TownMap = lazy(() => import('../map/TownMap'));
const HospitalPanel = lazy(() => import('./HospitalPanel'));

const TOWN_IDS: ReadonlySet<string> = new Set(TOWN_PLACES.map((p) => p.id));

/** Somebody's name: of the city, or a town resident up here. */
const nameOf = (id: string): string => cityPerson(id)?.name ?? townPlace(id)?.resident ?? '';

type Sheet =
  | { kind: 'scene'; key: number; at: string; scene: CityScene; again: boolean; outing?: boolean; kicker?: string; hospital?: string }
  | { kind: 'talk'; key: number; id: string }
  | { kind: 'thing'; key: number; id: ActivitySpotId }
  | { kind: 'people'; key: number }
  | { kind: 'act'; key: number; id: CityPlayId; focus: string | null }
  | { kind: 'today'; key: number }
  | { kind: 'shift'; key: number; id: string }
  | { kind: 'taxi'; key: number }
  | { kind: 'dispatch'; key: number }
  | { kind: 'registry'; key: number }
  | { kind: 'love'; key: number; focus: string | null }
  | { kind: 'gift'; key: number; id: string }
  | { kind: 'shop'; key: number; back: string | null }
  | { kind: 'hideout'; key: number }
  | { kind: 'garage'; key: number }
  | { kind: 'assets'; key: number; focus: AssetId | null }
  | { kind: 'event'; key: number; event: CityEvent };

/**
 * What a job under way keeps shut: people who speak as it opens (the two would cut each other's lines short), or work of its
 * own. Not what is only read or bought, the garage and the hideout (the job's car, its heat), the hospital, or the vehicle's
 * radio, which gives way to the job by itself.
 */
const overJob = (s: Sheet): boolean =>
  s.kind === 'scene' ? !s.hospital : s.kind === 'thing' ? !listensOnTheMove(s.id) : ['event', 'talk', 'love', 'taxi', 'shift', 'dispatch', 'assets'].includes(s.kind);

/** The town's panels that work in the city (Chơi here): none needs a place in the town. */
const CITY_PLAY = ['journal', 'chat', 'love', 'memories', 'gifts', 'wardrobe', 'album', 'character'] as const satisfies readonly ActivityId[];
type CityPlayId = (typeof CITY_PLAY)[number];
const isCityPlay = (id: string): id is CityPlayId => (CITY_PLAY as readonly string[]).includes(id);

/** What the one button offers beside somebody. */
function talkPrompt(id: string, now: SceneNow): string {
  const name = nameOf(id);
  if (now.kind === 'new') return now.scene.kind === 'episode' ? tl`Nghe chuyện của ${name}` : tl`Nói chuyện với ${name}`;
  if (now.kind === 'again') return tl`Nghe lại với ${name}`;
  if (now.kind === 'locked') return tl`Gặp ${nameOf(sceneOwner(now.needs))} trước đã`;
  return tl`Nghe lại chuyện của ${name}`;
}

/** The story seasons to show: a shared city event only once the jobs it follows are done (city.ts seasonsOpen). */
const shownSeasons = () => seasonsOpen(CITY_SEASONS, (id) => jobDone(loadTownJobs(), id));

export default function CityPage() {
  // (once, before the stage below builds the city: its blocks from the model kit or its own)
  useState(chooseCityKit);
  const theme = useTownTheme();
  const ui = useTownUi();
  const city = useTownCity();
  const progress = useTownProgress();
  const hideoutRecord = useTownHideout();
  const hideoutOwned = ownsHideout(progress.bought, hideoutRecord);
  const heat = useHeat();
  const life = useTownLife();
  const player = usePlayerOnStage();
  const stage = useRef<TownStageHandle>(null);
  const stageMode = useStageMode();
  const [failed, setFailed] = useState(false);
  const flat = failed || stageMode !== 'stage';
  const [ready, setReady] = useState(false);
  /** How many times the stage was made: again after a lost graphics context came back, `ready` true all along. */
  const [made, setMade] = useState(0);
  useEffect(() => holdTownGraphics(), []);
  // the street spot remembered on this browser (townSpot.ts): a reload in Westbay comes back to it; ?with= (a friend on
  // the bus) arrives at the terminal
  const [startSpot, setStartSpot] = useState(() => spotToRestore(parseHash(window.location.hash).params, 'city'));
  useSpotSaver(stage, 'city', !flat);
  const [near, setNear] = useState<Near>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  /** The scene whose people are in place (its key): the panel opens then. */
  const [arrived, setArrived] = useState<number | null>(null);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const clearToast = useCallback(() => setToast(null), []);
  // Nhắn tin (docs/chat.md): open once somebody is close enough to text (or it was opened before), with an AI key
  const aiReady = useAiStatus().configured;
  // the tile shows as in the town (its panel says when a key is needed); the signs and the partner's texts need the key
  const chatOpen = ADMIN || !!ui.menu.known?.includes('chat') || chatPeople(progress, life, Date.now()).length > 0;
  const chatOn = aiReady && chatOpen;
  const chatPings = useChatPings(progress, life, chatOn);
  // Chơi: what the learner has opened in the town (all of it in the admin sandbox); Nhắn tin only with a key
  const playShown = ACTIVITIES.filter((a) => isCityPlay(a.id) && (a.id === 'chat' ? chatOpen : ADMIN || !!ui.menu.known?.includes(a.id)));
  usePartnerTextRunner(
    progress,
    life,
    chatOn && ready,
    useCallback((who: string, text: string) => {
      const first = text.length > 60 ? `${text.slice(0, 57).trimEnd()}…` : text;
      setToast(tl`${chatName(who)} nhắn: “${first}” · Nhắn tin`);
    }, []),
  );
  const keys = useRef(0);
  const [now] = useState(() => Date.now());
  const today = useMemo(() => townToday(now), [now]);
  const [first] = useState(() => !loadTownCity().first);
  const [welcome, setWelcome] = useState(first);
  useEffect(() => arriveInCity(), []);
  // married life (docs/marriage-plan.md §3–§5): a day here is a day seen; a friend asked along can make the partner jealous
  useEffect(() => {
    markSeenToday();
    const w = parseHash(window.location.hash).params.with;
    if (w) noteJealousy(w, 'outing');
  }, []);

  // who of the town is up here: today's visitors, whoever a story needs, and the one the learner is with (they come
  // along). Worked out when the page opens and again when a scene heard opens a story that needs somebody new.
  const partner = partnerOf(life);
  // a friend asked along on the bus (?with=<place id>, the town's bus panel): from CITY_INVITE_HEARTS hearts
  const [params] = useState(() => parseHash(window.location.hash).params);
  const asked = params.with && TOWN_IDS.has(params.with) && friendHearts(progress, params.with) >= CITY_INVITE_HEARTS ? params.with : null;
  // who came up WITH the learner: their second scene up here is theirs only then (city.ts scenesWith)
  const cameKey = [partner, asked].filter((x): x is string => !!x && TOWN_IDS.has(x)).sort().join(',');
  const came = useMemo(() => new Set(cameKey ? cameKey.split(',') : []), [cameKey]);
  const scenes = useMemo(() => scenesWith(CITY_SCENES, came), [came]);
  // today's chapters of the long stories (docs/town.md §21): those played in the city, by whose place they are at
  // (a shared city event shows once its beat of the main story is done: city.ts seasonsOpen, data/city/gatherings.ts)
  const jobsNow = useTownJobs();
  const chapters = useMemo(() => chaptersToday(seasonsOpen(CITY_SEASONS, (id) => jobDone(jobsNow, id)), city, now), [city, now, jobsNow]);
  const chapterAt = useCallback((id: string) => chapters.find((c) => c.chapter.where !== 'town' && c.chapter.at === id) ?? null, [chapters]);
  const [visitors, setVisitors] = useState<string[]>(() => visitorsNow([...scenes, ...chaptersToday(shownSeasons(), loadTownCity(), now).map((c) => c.chapter).filter((c) => c.where !== 'town')], loadTownCity(), today.weekday, TOWN_IDS));
  const guests = useMemo(() => [...new Set([...visitors, ...came])].sort(), [visitors, came]);
  const guestKey = guests.join(',');
  // (the same object for the same guests: the stage is made again only when somebody new has come)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const world = useMemo(() => withJobCast(cityWorldWith(guests.map((id) => ({ id, name: townPlace(id)?.resident ?? '' })))), [guestKey]);
  useEffect(() => {
    setReady(false);
  }, [world]);

  const here = useCallback((at: string) => !!cityPerson(at) || guests.includes(at), [guests]);
  const suggested = useMemo(() => nextToMeet(scenes, city, here), [scenes, city, here]);

  const state = useMemo<StageState>(() => {
    const marker: Record<string, Marker> = {};
    const lit: Record<string, number> = {};
    for (const id of [...CITY_PLACE_IDS, ...guests]) {
      const s = sceneNow(scenes, id, city, now);
      if (chapterAt(id)) marker[id] = 'story';
      else if (s?.kind === 'new') marker[id] = s.scene.kind === 'episode' ? 'story' : 'new';
      const own = scenes.filter((x) => x.at === id);
      lit[id] = own.length ? own.filter((x) => Object.hasOwn(city.heard, x.id)).length / own.length : 0;
    }
    return { built: [...CITY_PLACE_IDS, ...guests, 'station'], decorations: CITY_DECOR_ON, extraDecor: [hideoutOwned ? HIDEOUT_HOME : HIDEOUT_LET, GARAGE_DECOR], lit, marker, theme, ...player };
  }, [scenes, city, guests, now, theme, player, chapterAt, hideoutOwned]);

  // ── sound, toast ──
  const sfx = useCallback((name: Parameters<typeof playSfx>[0]) => playSfx(name, ui.sound), [ui.sound]);
  const xuRef = useRef<HTMLSpanElement>(null);
  const onReward = useCallback(
    (r: { label: string; xu?: number }) => {
      setToast(r.label);
      if (r.xu && r.xu > 0) {
        const box = stage.current?.rect();
        const pill = xuRef.current?.getBoundingClientRect();
        stage.current?.float('player', `+${r.xu}`);
        stage.current?.burst('coins', 'player', box && pill ? { x: pill.left - box.left + 18, y: pill.top - box.top + pill.height / 2 } : undefined);
        window.setTimeout(() => sfx('coin'), 520);
      } else sfx('right');
    },
    [sfx],
  );

  const onCelebrate = useCallback(
    (_c: TownCelebration) => {
      stage.current?.burst('confetti', 'player');
      window.setTimeout(() => sfx('level'), 250);
    },
    [sfx],
  );

  // ── a scene with somebody ──
  const closeSheet = useCallback(() => {
    setSheet((s) => {
      if (s?.kind === 'scene' || s?.kind === 'event' || s?.kind === 'talk') {
        stage.current?.endListen();
        stage.current?.endTalk();
      }
      // out of the hideout's room through the dark (nothing happens when it was not entered)
      if (s?.kind === 'hideout') stage.current?.endTalk();
      return null;
    });
    setArrived(null);
    setSpeaking(null);
    // a scene heard may have opened a story that needs somebody of the town up here
    setVisitors((old) => {
      const next = visitorsNow([...scenes, ...chaptersToday(shownSeasons(), loadTownCity(), Date.now()).map((c) => c.chapter).filter((c) => c.where !== 'town')], loadTownCity(), today.weekday, TOWN_IDS);
      return next.join(',') === old.join(',') ? old : next;
    });
    stage.current?.focus();
  }, [today.weekday, scenes]);

  // a job under way (set where useCityJob runs, below): a ref, as a walk that ARRIVES reads it, and a job may have
  // started or ended on the way. `sentTo`: the last place it sent the learner to; `elsewhere`: it now sends them to a
  // spot of its own (a tile, no place); `asks`: it has them ask who is near
  const jobOn = useRef<{ sentTo: string | null; elsewhere: boolean; asks: boolean } | null>(null);
  /**
   * Asked before a sheet of `overJob` opens (true = refused): a person's scene, an outing, a get-together and a talk ask it
   * themselves (they walk there first), everything else goes through `openSheet`. The strip's words for a click on somebody (../jobs/useCityJob.tsx talk), but none to whoever
   * went to `id` because the job sent them there.
   */
  const jobHolds = useCallback((id?: string): boolean => {
    const on = jobOn.current;
    if (!on) return false;
    if (!id || on.elsewhere || (on.sentTo !== id && !on.asks)) setToast(tr('Đang dở phi vụ: làm cho xong đã, hoặc bấm "Bỏ phi vụ".'));
    return true;
  }, []);
  /** Opens a sheet, unless a job under way keeps it shut. `over`: also in place of the one that is open. */
  const openSheet = useCallback(
    (next: Sheet, over = false) => {
      if (overJob(next) && jobHolds()) {
        // (the words are behind a sheet: a link in one of the panels)
        if (over) closeSheet();
        return;
      }
      setSheet((s) => (over ? next : (s ?? next)));
    },
    [jobHolds, closeSheet],
  );

  const startScene = useCallback(
    (id: string) => {
      if (sheet) return;
      // after a tumble (core/town/accident.ts): Dr Osei sees the learner first, the hospital never shut
      const owed = id === 'osei' ? visitOwed() : null;
      const visit = owed ? hospitalVisit(owed) : undefined;
      if (visit) {
        const key = ++keys.current;
        setWelcome(false);
        setSheet({ kind: 'scene', key, at: id, scene: visit.scene, again: false, hospital: visit.id });
        const nell = [...(here('nell') ? ['nell'] : [])] as PlaceId[];
        const staged = stage.current?.talkAt(id as PlaceId, { kind: 'outside', at: id as PlaceId }, {}, () => {
          stage.current?.joinTalk(id as PlaceId, nell);
          setArrived(key);
        });
        if (!staged) setArrived(key);
        return;
      }
      // (after the hospital: a visit owed waits for no job)
      if (jobHolds(id)) return;
      // a place shut by the game's clock (data/city/hours.ts): nobody is about; say when it opens
      const opens = ADMIN ? null : opensAt(id, skyNow().hour);
      if (opens !== null) {
        setToast(tl`${nameOf(id)} đang đóng cửa. Mở lúc ${hourLabel(opens)}.`);
        return;
      }
      // today's chapter of a long story at this person's place comes before anything else they have
      const ch = chaptersToday(shownSeasons(), loadTownCity(), Date.now()).find((c) => c.chapter.where !== 'town' && c.chapter.at === id);
      const s: SceneNow | null = ch ? { kind: 'new', scene: ch.chapter } : sceneNow(scenes, id, loadTownCity(), Date.now());
      if (!s) return;
      if (s.kind === 'locked') {
        const owner = sceneOwner(s.needs);
        setToast(tl`${nameOf(id)} chưa biết bạn là ai. Gặp ${nameOf(owner)} trước đã.`);
        if (here(owner)) stage.current?.walkTo(owner as PlaceId);
        return;
      }
      const key = ++keys.current;
      setWelcome(false);
      setSheet({ kind: 'scene', key, at: id, scene: s.scene, again: s.kind !== 'new', ...(ch ? { kicker: tl`${ch.season.title} · chương ${ch.chapter.n}/${ch.season.chapters.length}` } : {}) });
      const others = [...new Set(s.scene.lines.map((l) => l.who))].filter((w) => w !== id && here(w)) as PlaceId[];
      const inPlace = () => {
        stage.current?.joinTalk(id as PlaceId, others);
        setArrived(key);
      };
      // somebody of the city is talked to in front of their own place; a town resident up here, where they stand
      const staged = stage.current?.talkAt(id as PlaceId, cityPerson(id) ? { kind: 'outside', at: id as PlaceId } : { kind: 'here' }, {}, inPlace);
      if (!staged) setArrived(key);
    },
    [sheet, here, scenes, jobHolds],
  );
  // "Tới nghe" (Hôm nay), the arrow of Người quen: the sheet closes first (startScene does nothing under one), then the
  // walk and the scene; no walk to be had (the no-3D list) = the scene at once
  const [goingTo, setGoingTo] = useState<string | null>(null);
  const goHear = (id: string) => {
    closeSheet();
    setGoingTo(id);
  };
  useEffect(() => {
    if (!goingTo || sheet) return;
    setGoingTo(null);
    const open = () => startScene(goingTo);
    if (!stage.current?.walkTo(goingTo as PlaceId, open)) open();
  }, [goingTo, sheet, startScene]);

  // talking freely, face to face (docs/chat.md §16): in front of their own place, as a scene is
  const talkPanel = useRef<TalkPanelHandle>(null);
  const startTalk = useCallback(
    (id: string) => {
      if (sheet || !canTalkWith(id, loadTownCity().heard, aiReady) || jobHolds(id)) return;
      const opens = ADMIN ? null : opensAt(id, skyNow().hour);
      if (opens !== null) {
        setToast(tl`${nameOf(id)} đang đóng cửa. Mở lúc ${hourLabel(opens)}.`);
        return;
      }
      const key = ++keys.current;
      setWelcome(false);
      setSheet({ kind: 'talk', key, id });
      const staged = stage.current?.talkAt(id as PlaceId, { kind: 'outside', at: id as PlaceId }, {}, () => setArrived(key));
      if (!staged) setArrived(key);
    },
    [sheet, aiReady, jobHolds],
  );
  // nobody texts by themselves meanwhile
  const talkingTo = sheet?.kind === 'talk' ? sheet.id : null;
  /** A situation is open with an opening to show ("Gợi ý"): its key is listed. */
  const [hintOn, setHintOn] = useState(false);
  useEffect(() => (talkingTo ? faceTalk(talkingTo) : undefined), [talkingTo]);
  const endTalkStage = useCallback(() => stage.current?.endTalk(), []);

  // an outing with the one the learner is with (docs/town.md §20): at the host's place, the partner beside them
  const kid = kidsOf(life)[0]?.kid ?? null;
  const outingsDone = useMemo(() => {
    const out = new Set<string>();
    for (const c of Object.values(progress.daily[today.day] ?? {})) for (const id of c.heard ?? []) if (id.startsWith('cx-')) out.add(id);
    return out;
  }, [progress, today.day]);
  const startOuting = useCallback(
    (host: string, scene: CityScene) => {
      if (sheet || !partner || jobHolds()) return;
      const key = ++keys.current;
      setWelcome(false);
      setSheet({ kind: 'scene', key, at: host, scene, again: false, outing: true });
      const inPlace = () => {
        stage.current?.joinTalk(host as PlaceId, [partner as PlaceId]);
        setArrived(key);
      };
      const staged = stage.current?.talkAt(host as PlaceId, { kind: 'outside', at: host as PlaceId }, {}, inPlace);
      if (!staged) setArrived(key);
    },
    [sheet, partner, jobHolds],
  );

  const loveGroup = useRef(false);
  const [loveRun] = useState(sceneRun);
  // a courtship / married-life scene with somebody of Westbay (LovePanel): the two at its spot (data/city/romance
  // CITY_SCENE_SPOTS: a person's place, or a district's arrival point; every wedding on the seafront with the city round)
  const onLoveScene = useCallback(
    ({ placeId, spot, wedding, who, wear }: { placeId: string; spot: SceneSpot | null; wedding: boolean; who?: readonly string[]; wear?: 'date' | 'home' }) => {
      const st = stage.current;
      if (!st) return;
      const id = placeId as PlaceId;
      const scene = loveRun.begin();
      const here = () => {
        if (!scene.on()) return;
        st.meet(id, () => {});
        if (wear) st.dressFor?.({ [id]: wear });
        if (wedding) st.crowd([id]);
        // the ones dated at once, all there (M5 group scene): they stand with the first, ended by endListen
        else if (who?.length) {
          st.joinTalk(id, who as PlaceId[], true);
          loveGroup.current = true;
        }
      };
      if (spot?.kind === 'place' && cityPerson(spot.id) && spot.id !== placeId) {
        if (st.talkAt(id, { kind: 'outside', at: spot.id as PlaceId }, {}, () => {
          if (wear) st.dressFor?.({ [id]: wear });
          if (wedding) st.crowd([id]);
        })) return;
      }
      const d = spot?.kind === 'district' ? world.districts?.find((x) => x.id === spot.id) : null;
      const target: TravelTarget | null = d ? { kind: 'tile', x: d.arrive.x + 0.5, y: d.arrive.y + 0.5 } : spot?.kind === 'place' ? { kind: 'place', id: spot.id as PlaceId } : who?.length ? rightHere(st) : null;
      if (!target || !st.travelTo(target, 'warp', here)) here();
    },
    [world, loveRun],
  );
  const onLoveSceneEnd = useCallback(
    ({ placeId, celebrate }: { placeId: string; celebrate: boolean }) => {
      loveRun.end();
      const st = stage.current;
      if (!st) return;
      if (celebrate) {
        st.burst('confetti', placeId as PlaceId);
        st.burst('confetti', 'player');
        st.emote(placeId as PlaceId, 'heart');
        st.emote('player', 'heart');
        sfx('task');
      }
      if (loveGroup.current) st.endListen();
      loveGroup.current = false;
      st.endTalk();
    },
    [sfx, loveRun],
  );
  // the love panel's links: the gift shop here (a bouquet, a ring), the character in the town
  const openFromLove = useCallback((id: ActivityId, focus?: string) => {
    if (id === 'gifts') setSheet((s) => ({ kind: 'shop', key: ++keys.current, back: s?.kind === 'love' ? s.focus : null }));
    else if (id === 'love') openSheet({ kind: 'love', key: ++keys.current, focus: focus ?? null }, true);
    else if (isCityPlay(id)) setSheet({ kind: 'act', key: ++keys.current, id, focus: focus ?? null });
    else navigate('town', { activity: id });
  }, [openSheet]);
  // ?meet=<id> (the town's love panel, "Lên Westbay"): walk to them, then their panel
  const meetAsked = useRef(params.meet && cityPerson(params.meet) ? params.meet : null);
  useEffect(() => {
    const id = meetAsked.current;
    if (!ready || !id) return;
    meetAsked.current = null;
    setWelcome(false);
    const open = () => openSheet({ kind: 'love', key: ++keys.current, focus: id });
    if (!stage.current?.walkTo(id as PlaceId, open)) open();
  }, [ready, openSheet]);

  const openThing = useCallback(
    (id: ActivitySpotId) => {
      if (sheet) return;
      if (id === HIDEOUT_THING) {
        setWelcome(false);
        setSheet({ kind: 'hideout', key: ++keys.current });
        return;
      }
      if (id === GARAGE_THING) {
        setWelcome(false);
        setSheet({ kind: 'garage', key: ++keys.current });
        return;
      }
      if (!thingKind(id) && (id as string) !== CAR_RADIO && (id as string) !== PIRATE_RADIO) return;
      setWelcome(false);
      openSheet({ kind: 'thing', key: ++keys.current, id });
    },
    [sheet, openSheet],
  );
  // the pirate station on the vehicle's radio (Act III: scenes/CarRadio, core/town/pirate.ts)
  const openPirate = useCallback(() => openThing(PIRATE_RADIO as ActivitySpotId), [openThing]);
  const toTown = useCallback(() => navigate('town', { from: 'city' }), []);

  // what is on today (docs/town.md §21): the weekday's get-together, a festival of the month
  const heardToday = useMemo(() => scenesHeard(progress, today.day), [progress, today.day]);
  const eventsToday = useMemo(() => cityEventsOn(CITY_EVENTS, today.weekday, new Date(now).getMonth() + 1).map((event) => ({ event, done: eventToday(event, today.day, heardToday).done })), [today.weekday, today.day, now, heardToday]);
  const openEvent = useCallback(
    (event: CityEvent) => {
      if (jobHolds()) return;
      const key = ++keys.current;
      setWelcome(false);
      setSheet({ kind: 'event', key, event });
      const host = event.host as PlaceId;
      const who = eventToday(event, today.day, []).who.filter((w) => w !== event.host) as PlaceId[];
      const inPlace = () => {
        stage.current?.joinTalk(host, who);
        setArrived(key);
      };
      if (!stage.current?.talkAt(host, { kind: 'outside', at: host }, {}, inPlace)) setArrived(key);
    },
    [today.day, jobHolds],
  );
  // a shift at somebody's place, once they have been met
  const shiftAt = useCallback((id: string) => (ADMIN || Object.hasOwn(city.heard, `ct-${id}-1`) ? (CITY_SHIFTS.find((s) => s.at === id) ?? null) : null), [city]);

  // ── the full map (owner, 2026-11-26: "sao đéo click minimap được?") ──
  const [map, setMap] = useState<'open' | 'leaving' | null>(null);
  const [mapStart, setMapStart] = useState<MapSnapshot | null>(null);
  const mapTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(mapTimer.current), []);
  /** The people of the map: everybody of the city at their place, and the town's residents who are up. */
  const mapPlaces = useMemo<PlaceView[]>(
    () =>
      [...world.places, ...(world.guests ?? [])].map((wp) => ({
        place: { id: wp.id, topic: '', name: wp.name, resident: wp.resident, cost: 0 },
        built: true,
        cost: 0,
        affordable: false,
        missing: 0,
        stats: { total: 0, understood: 0, first: 0 },
        hearts: 0,
        friend: { placeId: wp.id, points: 0, hearts: 0, gold: 0, toNext: null, part: 0, title: '' },
        lit: 0,
        marker: 'heart' as const,
        episode: null,
        homeEpisode: null,
        friendEpisode: null,
      })),
    [world],
  );
  // cinema: the panels go, the camera is free high over the city (Esc or the button brings them back)
  const [cinema, setCinema] = useState(false);
  const openMap = useCallback(() => {
    // (under cinema nothing but the picture is drawn: the map would open unseen and hold the city still)
    if (flat || !ready || sheet || cinema) return;
    setWelcome(false);
    setMapStart(stage.current?.mapSnapshot() ?? null);
    setMap('open');
  }, [flat, ready, sheet, cinema]);
  const closeMap = useCallback(() => {
    window.clearTimeout(mapTimer.current);
    setMap(null);
    stage.current?.focus();
  }, []);
  /** "Đi tới": the map closes and the player walks there; "Đến ngay": a dip to dark and they are there. */
  const travel = useCallback(
    (target: TravelTarget, mode: TravelMode) => {
      const s = stage.current;
      if (!s) return;
      window.clearTimeout(mapTimer.current);
      const then = target.kind === 'activity' ? () => openThing(target.id) : target.kind === 'resident' ? () => startScene(target.id) : undefined;
      const warped = mode === 'warp' && s.travelTo(target, 'warp', then);
      if (!warped) s.travelTo(target, 'walk', then);
      if (warped && !prefersReducedMotion()) {
        setMap('leaving');
        mapTimer.current = window.setTimeout(() => setMap(null), 320);
      } else setMap(null);
      s.focus();
    },
    [openThing, startScene],
  );
  // M opens the map (the map's own keys close it)
  const mapKey = useRef(openMap);
  useEffect(() => {
    mapKey.current = openMap;
  }, [openMap]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'KeyM' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const el = e.target instanceof HTMLElement ? e.target : null;
      // (./stageKeys: a greeting's bubble or an order's card is not a sheet)
      if (isTypingTarget(el) || blockingOpen()) return;
      e.preventDefault();
      mapKey.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ── the quests (../quests.ts): the one followed at the top, its way on the ground, the one button goes there ──
  const [questPick, setQuestPick] = useState<string | null>(null);
  const quests = useMemo(
    () =>
      cityQuests({
        suggested,
        chapters,
        open: [...CITY_PLACE_IDS, ...guests].flatMap((id) => {
          const s = sceneNow(scenes, id, city, now);
          // a scene due again is practice, not a quest (owner, 2026-12-10): it plays only when the learner walks up
          return s?.kind === 'new' ? [{ at: id, scene: s.scene, again: false }] : [];
        }),
        events: eventsToday,
        shifts: CITY_SHIFTS.filter((s) => shiftAt(s.at)),
        nameOf,
      }),
    [suggested, chapters, guests, scenes, city, now, eventsToday, shiftAt],
  );
  // a job ("phi vụ", ../jobs; docs/gta-plan.md M0): Rico rings once he has been met (at once in the admin sandbox); under
  // way, it is THE quest and it takes the one button and the clicks on people
  // (its scenes heard, or done before: core/town/jobProgress jobScenesOpen)
  const townJobs = useTownJobs();
  const jobOpen = useCallback((d: JobDoc) => !flat && ready && (ADMIN || jobScenesOpen(d, (s) => Object.hasOwn(city.heard, s), townJobs)), [flat, ready, city, townJobs]);
  // Westbay's streets (../streets, docs/town.md §28): traffic, lights, offences, the police and their scanner
  const streetStop = useStreets().stop;
  const keyPrefs = useShortcutPrefs();
  // the vehicle's radio (Bay FM, the pirate station: ../scenes/rideRadio.ts): its sheet stays at the side while the
  // learner drives on, the streets going on too (the police do not wait for a song); off the vehicle it goes off
  const radioOnTheMove = sheet?.kind === 'thing' && listensOnTheMove(sheet.id);
  useRadioOffWhenParked(stage, radioOnTheMove, closeSheet);
  // pulled over: the radio goes off and the stop's panel (shown only with no sheet open) comes up
  useEffect(() => {
    if (streetStop && radioOnTheMove) closeSheet();
  }, [streetStop, radioOnTheMove, closeSheet]);
  const job = useCityJob({
    jobs: CITY_JOBS,
    stage,
    isOpen: jobOpen,
    free: ready && !sheet && !map && !welcome && !cinema,
    gone: flat,
    nearId: near?.kind === 'resident' ? near.placeId : null,
    sound: ui.sound,
    // (the job's people speak: the vehicle's radio goes off, as at a police stop)
    radio: radioOnTheMove ? closeSheet : null,
    playerGender: life.profile?.gender === 'female' ? 'female' : 'male',
    onReward,
  });
  const jobTo = job.active ? job.quests[0]?.target : null;
  // (the place is kept over a step that names none: the pier talk of job-water is heard at Gus's, after the jetty)
  // (the list without 3D has no job: one the stage failed under ends there, `gone`)
  jobOn.current = job.active ? { sentTo: jobTo?.kind === 'place' ? jobTo.id : (jobOn.current?.sentTo ?? null), elsewhere: jobTo?.kind === 'tile', asks: !!job.prompt } : null;
  // (a job's own panel holds the learner too; while a job drives them, only the offences and the police wait: a crash on
  // the way still brings the ambulance)
  useStreetsLayer(stage, ready, flat, (!!sheet && !radioOnTheMove) || !!map || !!streetStop || (job.sheet && !job.carried), made, job.carried);
  // Rico's taxi (core/town/taxi.ts): a passenger in the car is THE quest until set down; the job is there for whoever met him
  const taxiRide = useTaxiRide();
  const ridingTo = taxiRide?.state === 'riding' ? taxiRide.fare.to : null;
  const taxiOpen = !!shiftAt('rico');
  const allQuests = useMemo(
    () => (ridingTo ? [taxiQuest({ to: ridingTo, name: taxiPlaceName(ridingTo) }), ...quests] : taxiOpen ? [...quests, taxiQuest(null)] : quests),
    [ridingTo, taxiOpen, quests],
  );
  const riding = !!ridingTo;
  // Rico's dispatch office (../dispatch): open once Gus offered him the gatehouse (the main story's part 2)
  const officeOpen = dispatchOpen(city);
  const gameHourNow = useGameHour();
  const withOffice = useMemo(() => {
    if (!officeOpen) return allQuests;
    // the hideout behind Gus's hut is offered with the office (../hideout/hideoutQuest.ts)
    const room = hideoutQuest(hideoutOwned, heat);
    // the learner's assets come after the office (../assets/assetsQuest.ts): one card at most
    const owns = assetsQuest();
    return [...allQuests, dispatchQuest(DISPATCH_SHIFTS_A_DAY - shiftsPaidToday()), ...(room ? [room] : []), ...(owns ? [owns] : [])];
    // (progress: a report paid or an asset bought changes the card; gameHour: a new game day brings a report)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [officeOpen, allQuests, hideoutOwned, heat, progress, gameHourNow]);
  // (a card to somebody whose place is shut says when it opens: ./hoursQuest.ts)
  // after a tumble the hospital is the quest at the top (core/town/accident.ts) until Dr Osei saw the learner
  const owedVisit = useMemo(() => visitOwed(progress), [progress]);
  const ambAsk = useAmbulanceAsk();
  const questList = useMemo(() => [...job.quests, ...(owedVisit ? [hospitalQuest(ambAsk === 'board')] : []), ...withHours(withOffice, gameHourNow, ADMIN)], [job.quests, owedVisit, ambAsk, withOffice, gameHourNow]);
  const quest = job.active ? job.quests[0] : riding ? allQuests[0] : followed(questList, questPick);
  // a main story chapter to get to in time (data/city/seasonsMain.ts `rush`): the clock starts when it is taken on
  const [rush, setRush] = useState<{ id: string; until: number } | null>(null);
  const goQuest = (q: Quest) => {
    if (q.id.startsWith('job:')) {
      job.start(q.id.slice(4));
      return;
    }
    setQuestPick(q.id);
    const clock = q.rush ? (rush?.id === q.id ? rush : { id: q.id, until: Date.now() + q.rush * 1000 }) : null;
    if (clock && clock !== rush) setRush(clock);
    const [kind, key] = [q.id.slice(0, q.id.indexOf(':')), q.id.slice(q.id.indexOf(':') + 1)];
    if (kind === 'season') {
      const c = chapters.find((x) => `${x.season.id}:${x.chapter.n}` === key);
      if (!c) return;
      if (c.chapter.where === 'town') navigate('town', { from: 'city', listen: `season:${c.chapter.id}` });
      else
        void stage.current?.walkTo(c.chapter.at as PlaceId, () => {
          // late: nothing lost, the clock starts again from here
          if (clock && Date.now() > clock.until) {
            setRush({ id: q.id, until: Date.now() + (q.rush ?? 0) * 1000 });
            setToast(tl`Trễ mất rồi! Đồng hồ chạy lại: ${q.rush ?? 0} giây.`);
            return;
          }
          setRush(null);
          startScene(c.chapter.at);
        });
      return;
    }
    if (kind === 'event') {
      const ev = eventsToday.find((x) => x.event.id === key);
      if (ev) openEvent(ev.event);
      return;
    }
    if (q.id === HIDEOUT_QUEST_ID) {
      void stage.current?.travelTo({ kind: 'activity', id: HIDEOUT_THING }, 'walk', () => openThing(HIDEOUT_THING));
      return;
    }
    if (q.id.startsWith(ASSETS_QUEST_PREFIX)) {
      const a = ASSETS.find((x) => x.id === q.id.slice(ASSETS_QUEST_PREFIX.length));
      if (a) void stage.current?.walkTo(a.manager as PlaceId, () => openSheet({ kind: 'assets', key: ++keys.current, focus: a.id }));
      return;
    }
    if (q.id === DISPATCH_QUEST_ID) {
      void stage.current?.walkTo(OFFICE_AT as PlaceId, () => openSheet({ kind: 'dispatch', key: ++keys.current }));
      return;
    }
    if (q.id === 'taxi:fare') {
      openSheet({ kind: 'taxi', key: ++keys.current });
      return;
    }
    if (q.id === 'taxi:ride' && q.target?.kind === 'resident') {
      void stage.current?.walkTo(q.target.id);
      return;
    }
    if (kind === 'shift') {
      const sh = CITY_SHIFTS.find((x) => x.id === key);
      if (sh) void stage.current?.walkTo(sh.at as PlaceId, () => openSheet({ kind: 'shift', key: ++keys.current, id: sh.id }, true));
      return;
    }
    if (q.target?.kind === 'resident') {
      const at = q.target.id;
      void stage.current?.walkTo(at, () => startScene(at));
    }
  };

  // the passenger is set down at the door of where they asked for (polled: the keys, a finger or a click may take
  // the player there); the panel then shows what it paid. Leaving Westbay gives the ride up.
  const doorDistance = useCallback((placeId: string): number => {
    const me = stage.current?.mapSnapshot()?.player;
    const door = CITY_PLACES.find((p) => p.id === placeId)?.door;
    return me && door ? Math.hypot(door.x + 0.5 - me.x, door.y + 0.5 - me.y) : 30;
  }, []);
  useEffect(() => {
    if (!ridingTo) return;
    const id = window.setInterval(() => {
      if (doorDistance(ridingTo) > TAXI_ARRIVE) return;
      const pay = arriveTaxi()?.result;
      // a job taken on the way has the voice (closing the fare's panel cut its line): told in a line, no panel
      if (jobOn.current) {
        if (pay) onReward({ label: pay.late ? 'Tới nơi, hơi trễ' : 'Tới nơi đúng giờ!', xu: pay.xu });
        closeTaxi();
        return;
      }
      // (the vehicle's radio, played on the way, gives way to the fare's panel)
      setSheet((s) => (s && !(s.kind === 'thing' && listensOnTheMove(s.id)) ? s : { kind: 'taxi', key: ++keys.current }));
    }, 300);
    return () => window.clearInterval(id);
  }, [ridingTo, doorDistance, onReward]);
  useEffect(() => () => dropTaxi(), []);
  const closeTaxiSheet = () => {
    closeSheet();
    closeTaxi();
  };
  // opening hours (data/city/hours.ts): a shut place's person goes inside and a CLOSED board stands at its door; not
  // while a job or a scene decides where people are
  // admin (the sandbox): healed at once, the street beat closed and the ambulance sent back to its bay (it followed the
  // learner about when only the visit was dropped: owner, 2026-12-12 "xe cứu thương nó cứ đi sau tao?")
  const adminHeal = useCallback(() => {
    healNow();
    clearTumble();
    clearAmbulanceAsk();
    stage.current?.focus();
  }, [stage]);
  const busyRef = useRef(false);
  busyRef.current = job.active || (!!sheet && !radioOnTheMove);
  // a tumble after a hard crash (../streets/tumble.ts): only while nothing else holds the learner (no panel but the
  // vehicle's radio, no map, no stop, no passenger in the taxi, no visit still owed). A job no longer spares the
  // learner (owner, 2026-12-12: "lái xe xong tông người ta không bị thương nữa?"): crash on a job, hurt all the same.
  const tumbleFree = useRef(false);
  tumbleFree.current = !(!!sheet && !radioOnTheMove) && !map && !streetStop && !ridingTo && !owedVisit && !flat;
  useEffect(() => {
    setTumbleFree(() => tumbleFree.current);
    return () => {
      setTumbleFree(null);
      clearTumble();
    };
  }, []);
  // Westbay grows with the xu earned (docs/town.md §49): a district reached comes up out of the ground when nothing
  // else holds the learner (no panel, map, stop, job or fare), then a toast names it
  const growTimers = useRef<number[]>([]);
  useEffect(
    () => () => {
      for (const id of growTimers.current) window.clearTimeout(id);
    },
    [],
  );
  const onGrown = useCallback(
    (line: string, wait: number) => {
      const at = (ms: number, run: () => void) => growTimers.current.push(window.setTimeout(run, ms));
      if (wait > 0) {
        sfx('build');
        at(wait * 1000, () => sfx('pop'));
      }
      at(wait * 1000, () => setToast(line));
    },
    [sfx],
  );
  const earned = useMemo(() => earnedTotal(progress), [progress]);
  const growFree = ready && !flat && !sheet && !welcome && !map && !cinema && !streetStop && !ridingTo && !owedVisit && !job.active;
  const growth = useTownGrow('city', earned, growFree, stage, onGrown);
  const stageState = useMemo(() => ({ ...state, grown: growth.grown, risen: growth.risen }), [state, growth.grown, growth.risen]);
  const tumble = useTumble();
  const tumbleVisit = tumble ? hospitalVisit(tumble.variant) : undefined;
  // a panel that is not the page's own holds the learner: the job's (the phone, the notebook, the debrief; not the car
  // taking its passenger: a sheet makes it wait), the police stop's, the tumble's
  const held = (job.sheet && !job.carried) || !!streetStop || !!tumble;
  // it came up under Cinema, where no panel is drawn: Cinema ends (Esc there also gave the job up, unseen)
  if (cinema && held) setCinema(false);
  // the "Chơi" menu's key (F unless changed in Cài đặt → Phím tắt), only while walking (a fight's F punches first)
  const cityPlayKey = (ready || flat) && !sheet && !held && !map && !welcome ? townPlayKeyOf(keyPrefs) : null;
  // off the vehicle at once (it stays where it fell), the radio off with it
  useEffect(() => {
    if (!tumble) return;
    if (stage.current?.rideState().riding) stage.current.toggleRide();
  }, [tumble]);
  // the ambulance let them off at the hospital door: Dr Osei sees them
  useEffect(() => {
    if (ambAsk !== 'arrived') return;
    clearAmbulanceAsk();
    startScene('osei');
  }, [ambAsk, startScene]);
  useEffect(() => () => clearAmbulanceAsk(), []);
  useEffect(() => {
    if (!ready || flat) return;
    return stage.current?.addExtra((ctx) => makeHoursLayer(ctx, () => busyRef.current)) ?? undefined;
  }, [ready, flat, made]);

  // ── the one button ──
  const nearId = near?.kind === 'resident' ? near.placeId : null;
  const nearNow = nearId ? sceneNow(scenes, nearId, city, now) : null;
  const nearThing = near?.kind === 'activity' ? near.id : null;
  const pagePrompt = nearThing === GARAGE_THING
    ? { icon: Wrench, text: 'Sửa xe ở gara', run: () => openThing(GARAGE_THING) }
    : nearThing === HIDEOUT_THING
    ? { icon: KeyRound, text: hideoutOwned ? 'Vào chỗ ẩn' : 'Xem căn phòng cho thuê', run: () => openThing(HIDEOUT_THING) }
    : nearThing
    ? { icon: thingKind(nearThing) === 'bus' ? BusFront : Ear, text: thingKind(nearThing) === 'bus' ? 'Lên xe số 9 về thị trấn' : (thingPrompt(nearThing) ?? ''), run: () => openThing(nearThing) }
    : nearId && nearNow
      ? chapterAt(nearId)
        ? { icon: BookOpen, text: tl`Chương hôm nay: ${chapterAt(nearId)!.season.title}`, run: () => startScene(nearId) }
        : { icon: MessageCircle, text: talkPrompt(nearId, nearNow), run: () => startScene(nearId) }
      : ridingTo && quest
        ? { icon: Footprints, text: tl`Chở khách tới ${tr(taxiPlaceName(ridingTo))}`, run: () => goQuest(quest) }
        : quest?.target?.kind === 'resident'
        ? { icon: Footprints, text: tl`Tới gặp ${nameOf(quest.target.id)}`, run: () => goQuest(quest) }
        : suggested
          ? { icon: Footprints, text: tl`Tới gặp ${nameOf(suggested.at)}`, run: () => void stage.current?.walkTo(suggested.at as PlaceId, () => startScene(suggested.at)) }
          : null;
  const prompt = job.prompt ?? (job.active || job.sheet ? null : pagePrompt);
  // beside a host with the partner along: today's outing there, once a day
  const dayNumber = Number(today.day.replaceAll('-', ''));
  // the partner along: a town resident who came up on the no. 9, or a partner of Westbay (they live here)
  const partnerHere = !!partner && (came.has(partner) || (!townPlace(partner) && !!cityPerson(partner)));
  const outingHere = nearId && partner && partnerHere && nearId !== partner && cityPerson(nearId) ? outingToday(CITY_OUTINGS, nearId, !!kid, dayNumber) : null;
  // somebody of Westbay this character can court (or the partner, or an ex): "Hẹn hò" and "Tặng quà" beside them
  const courtable = (() => {
    if (!nearId || townPlace(nearId) || !cityPerson(nearId) || !life.profile) return false;
    if (suitorOf(nearId)?.courtedBy === life.profile.gender) return true;
    return relationsOf(life, now).unions.some((u) => u.who === nearId);
  })();
  const nearOuting = outingHere && !outingsDone.has(outingHere.id) ? outingHere : null;
  const nearShift = nearId ? shiftAt(nearId) : null;
  const promptRun = prompt?.run;
  const onIdleAct = useCallback(() => promptRun?.(), [promptRun]);

  const shownSheet = ready || flat ? sheet : null;
  const sceneUp = shownSheet?.kind === 'scene' && (arrived === shownSheet.key || flat) ? shownSheet : null;
  const eventUp = shownSheet?.kind === 'event' && (arrived === shownSheet.key || flat) ? shownSheet : null;
  const talkUp = shownSheet?.kind === 'talk' && (arrived === shownSheet.key || flat) ? shownSheet : null;
  // rain/thunder out while a scene / job / outing listens
  const listening =
    !!sceneUp ||
    !!eventUp ||
    !!talkUp ||
    shownSheet?.kind === 'thing' ||
    shownSheet?.kind === 'dispatch' ||
    shownSheet?.kind === 'shift' ||
    shownSheet?.kind === 'taxi' ||
    !!job.active;
  useEffect(() => {
    holdWeatherSound(listening);
    return () => holdWeatherSound(false);
  }, [listening]);
  // and no passer-by's voice (a lane shout, a keeper's call) over it (core/ambientSpeech.ts)
  useEffect(() => {
    setListeningScene(listening);
    return () => setListeningScene(false);
  }, [listening]);
  // screen stays on the whole time Westbay is open (walking, quiet — same as other games)
  useWakeLock(ready || flat);
  const stageBox = useCallback(() => stage.current?.box() ?? null, []);
  const full = useFullStage(stageBox, guestKey);
  // a phone: a sheet makes the stage as tall as the screen between the bars (town.css) and brings it up under the top
  // bar, so its last row is never behind the tab bar or the browser's toolbar
  const sheetShownKey = radioOnTheMove ? null : (shownSheet?.key ?? null);
  const fullNow = full.full;
  useEffect(() => {
    if (sheetShownKey === null || fullNow) return;
    let narrow = false;
    try {
      narrow = window.matchMedia('(max-width: 720px)').matches;
    } catch {
      return;
    }
    if (!narrow) return;
    const id = requestAnimationFrame(() => stage.current?.box()?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(id);
  }, [sheetShownKey, fullNow]);
  // the ones dated at the same time stop the learner in the street, up here too (../romance/useAmbush): never in the
  // middle of a job, a ride, a street fight or with the police after the learner
  const searched = !!useStreets().search;
  useAmbush(
    life,
    stage,
    ready && !flat && !sheet && !map && !welcome && !cinema && !streetStop && !searched && !job.active && !job.sheet && !riding,
    useCallback(
      (who: string) => {
        sfx('wrong');
        setSheet((s) => s ?? { kind: 'love', key: ++keys.current, focus: ambushFocus(who) });
      },
      [sfx],
    ),
  );
  useEffect(() => {
    if (!cinema) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCinema(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cinema]);
  const insets = useStageInsets(stageBox, `${shownSheet?.key ?? '-'}|${sceneUp || talkUp ? 's' : '-'}|${full.full ? 'f' : '-'}|${prompt ? 'p' : '-'}|${welcome ? 'w' : '-'}`);
  const [narrow] = useState(narrowStage);
  const showPrompt = (ready || flat) && !sheet && !map && !!prompt && !streetStop;

  const onListen = useCallback((who: readonly string[] | null) => {
    const s = stage.current;
    if (!s) return;
    if (who) s.listenFrom(sheetThing.current ?? ('thing:bench-0' as ActivitySpotId), who as readonly PlaceId[]);
    else s.endListen();
  }, []);
  const sheetThing = useRef<ActivitySpotId | null>(null);
  sheetThing.current = sheet?.kind === 'thing' ? sheet.id : null;

  const weekday = new Intl.DateTimeFormat(getLang() === 'en' ? 'en-US' : 'vi-VN', { weekday: 'long' }).format(now);

  const playKeyName = townPlayKeyOf(keyPrefs)?.toUpperCase();
  return (
    <div className="stack-lg page-browse town-page is-bay">
      <PageHeader
        title="Westbay"
        subtitle={narrow ? undefined : 'Thành phố cạnh thị trấn. Mỗi người ở đây có một chuyện, và chuyện nào cũng dính tới người bạn đã quen.'}
        help={
          <ShortcutsHelp
            shared={hintOn ? ['replay', 'slow', 'hint', 'skip'] : ['replay', 'slow', 'skip']}
            labels={SKIP_AFTER_ANSWER}
            aliases={false}
            items={[
              ...(flat
                ? []
                : [
                    { keys: ['← ↑ ↓ →'], text: 'Đi quanh thành phố (W A S D cũng được)' },
                    { keys: ['Shift'], text: 'Giữ khi đi để chạy' },
                    { keys: ['E'], text: 'Bắt chuyện, hoặc dùng thứ ở chỗ đang đứng (Enter cũng được)' },
                  ]),
              ...(playKeyName ? [{ keys: [playKeyName], text: 'Mở menu Chơi' }] : []),
              { keys: ['1–3'], text: 'Chọn câu trả lời' },
              { keys: ['Enter'], text: 'Câu tiếp (sau khi trả lời)' },
              { keys: ['Esc'], text: 'Đóng bảng đang mở / rời hội thoại' },
            ]}
          />
        }
      />

      <TownStage3D
        softCheck={softCheckFor(stageMode, 'city')}
        // (made anew when somebody of the town comes up: a fresh canvas for a fresh world; the player stays where they were)
        key={guestKey}
        flat={flat}
        world={world}
        ref={stage}
        state={stageState}
        onTalk={(id) => {
          if (!job.talk(id)) startScene(id);
        }}
        onTalkCancel={closeSheet}
        onNear={setNear}
        onActFirst={() => {
          // the phone rings: E answers it, as the button says, whoever is near and whatever is ridden
          if (!showPrompt || !job.prompt?.call) return false;
          job.prompt.run();
          return true;
        }}
        onIdleAct={onIdleAct}
        onActivity={openThing}
        onReady={() => {
          setReady(true);
          setMade((n) => n + 1);
          setStartSpot(null);
        }}
        startSpot={startSpot}
        onFail={() => setFailed(true)}
        speaking={job.speaking ?? speaking}
        inset={insets.panel}
        safe={insets.safe}
        hint={!sheet && suggested ? (suggested.at as PlaceId) : null}
        guide={!sheet ? (quest?.target ?? null) : null}
        full={full.full}
        cinema={cinema}
        paused={stageHeld({ ready, talk: job.sheet, map: !!map, other: !!streetStop, panel: sheet ? { listen: sheet.kind === 'thing', focus: sheet.kind === 'thing' ? sheet.id : null } : null })}
        className={[sceneUp || talkUp ? 'is-talking' : shownSheet ? 'is-building' : '', full.full ? 'is-full' : ''].filter(Boolean).join(' ') || undefined}
        label={flat ? 'Westbay' : 'Thành phố Westbay nhìn từ trên cao. Dùng danh sách nút ngay sau đây để tới gặp từng người.'}
        loading="Đang dựng thành phố…"
      >
        {flat ? (
          !sheet && (
            <div className="town-flat city-flat">
              <div className="town-flat-note">
                <p>Trình duyệt này không vẽ được thành phố 3D. Bạn vẫn nghe được chuyện của từng người:</p>
                {stageMode === 'offer' && !failed && <SoftOffer city />}
              </div>
              <ul className="city-flat-list">
                {[...CITY_PEOPLE.map((p) => p.id), ...guests].map((id) => {
                  const s = sceneNow(scenes, id, city, now);
                  // (somebody whose talk still waits for another is not offered: the list would be a wall of "meet … first")
                  return s && s.kind !== 'locked' ? (
                    <li key={id}>
                      <button type="button" className="btn btn-ghost" onClick={() => startScene(id)}>
                        {talkPrompt(id, s)}
                      </button>
                    </li>
                  ) : null;
                })}
                {TALKERS.filter((id) => canTalkWith(id, city.heard, aiReady)).map((id) => (
                  <li key={`talk-${id}`}>
                    <button type="button" className="btn btn-ghost" onClick={() => startTalk(id)}>
                      {tl`Bắt chuyện với ${nameOf(id)}`}
                    </button>
                  </li>
                ))}
                {officeOpen && (
                  <li>
                    <button type="button" className="btn btn-ghost" onClick={() => setSheet({ kind: 'hideout', key: ++keys.current })}>
                      Chỗ ẩn
                    </button>
                  </li>
                )}
                {officeOpen && (
                  <li>
                    <button type="button" className="btn btn-ghost" onClick={() => setSheet({ kind: 'dispatch', key: ++keys.current })}>
                      Văn phòng điều xe
                    </button>
                  </li>
                )}
                {officeOpen && (
                  <li>
                    <button type="button" className="btn btn-ghost" onClick={() => setSheet({ kind: 'assets', key: ++keys.current, focus: null })}>
                      Tài sản
                    </button>
                  </li>
                )}
                {CITY_SHIFTS.filter((s) => shiftAt(s.at)).map((s) => (
                  <li key={s.id}>
                    <button type="button" className="btn btn-ghost" onClick={() => setSheet({ kind: 'shift', key: ++keys.current, id: s.id })}>
                      {tl`Vào ca: ${s.name}`}
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className="btn btn-ghost" onClick={toTown}>
                Về thị trấn
              </button>
            </div>
          )
        ) : (
          <ul className="town-actions" aria-label="Việc làm được ở Westbay">
            {[...CITY_PEOPLE.map((p) => p.id), ...guests].map((id) => (
              <li key={id}>
                <button type="button" className="town-action" onClick={() => void stage.current?.walkTo(id as PlaceId, () => startScene(id))} disabled={!!sheet || !ready}>
                  {tl`Tới gặp ${nameOf(id)}`}
                </button>
              </li>
            ))}
            <li>
              <button type="button" className="town-action" onClick={toTown} disabled={!!sheet}>
                Về thị trấn
              </button>
            </li>
          </ul>
        )}

        {!flat && ready && !sheet && !welcome && !map && <QuestTracker quests={questList} current={quest} stage={stage} onPick={goQuest} deadline={job.active ? job.deadline : riding ? (taxiRide?.until ?? null) : rush && rush.id === quest?.id ? rush.until : null} />}
        {!flat && ready && !sheet && !welcome && !map && !cinema && !job.carried && <RideButton stage={stage} city hurt={!!owedVisit} onHeal={ADMIN ? adminHeal : undefined} />}
        {!flat && ready && !sheet && !welcome && !map && !job.voice && <CarRadio stage={stage} onOpen={() => openThing(CAR_RADIO as ActivitySpotId)} onPirate={openPirate} pirateOn={pirateOn} />}
        <div className="town-hud">
          <div className="town-level is-new" role="img" aria-label={tl`Westbay, ${weekday}`}>
            <Portrait placeId="player" size={44} shape="card" frame="face" />
            <span className="town-level-text">
              <span className="town-level-title">Westbay</span>
              <span className="city-day">{weekday}</span>
            </span>
          </div>
          <div className="town-hud-end">
            <div className="town-hud-counts">
              <SkyChip sound={ui.sound} />
              <span ref={xuRef} className="town-pill town-xu" role="img" aria-label={tl`Bạn có ${balance(progress)} xu`}>
                <Coin size={18} />
                <span className="tabular" aria-hidden="true">
                  {balance(progress).toLocaleString(getLang() === 'en' ? 'en-US' : 'vi-VN')}
                </span>
              </span>
            </div>
            <div className="town-hud-btns">
              <TownSettingsButton city />
              {!flat && (
                <button type="button" className="town-pill town-hud-btn town-hud-icon" onClick={() => setCinema(true)} disabled={held} aria-label="Cinema: xem toàn cảnh" title="Cinema: xem toàn cảnh từ trên cao">
                  <Icon icon={Video} size={17} />
                </button>
              )}
              <button
                type="button"
                className="town-pill town-hud-btn town-hud-icon"
                onClick={full.toggle}
                data-stage-full=""
                aria-label={full.full ? (getLang() === 'en' ? 'Exit full screen' : 'Thu nhỏ') : 'Toàn màn hình'}
                title={full.full ? 'Thu nhỏ (F11)' : 'Toàn màn hình'}
              >
                <Icon icon={full.full ? Minimize2 : Maximize2} size={17} />
              </button>
            </div>
          </div>
          <div className="town-dock">
            {playShown.length > 0 && (
              <Popover
                className="town-play"
                triggerClassName={'town-dock-btn' + (shownSheet?.kind === 'act' || shownSheet?.kind === 'love' ? ' is-on' : '')}
                trigger={
                  <>
                    <GameIcon name="play" size={40} />
                    <span className="town-dock-label">Chơi</span>
                    {anyPing(chatPings) && <span className="game-dot" aria-hidden="true" />}
                  </>
                }
                triggerLabel={anyPing(chatPings) ? 'Chơi: có tin nhắn mới' : 'Chơi: đồ đạc và người quen'}
                triggerTitle={cityPlayKey ? tl`Chơi (${cityPlayKey.toUpperCase()})` : undefined}
                hotkey={cityPlayKey ?? undefined}
                panelClassName="game-sheet"
                title="Chơi gì bây giờ?"
              >
                {(close) => (
                  <PlayMenu
                    shown={playShown.map((a) => a.id)}
                    pinged={anyPing(chatPings) ? { chat: 'Có tin nhắn mới' } : undefined}
                    disabled={!!sheet || held}
                    onPick={(id) => {
                      close();
                      openFromLove(id);
                    }}
                    note="Trò chơi gắn với một nơi (quầy cà phê, câu cá, nông trại…) ở dưới thị trấn."
                  />
                )}
              </Popover>
            )}
            <button
              type="button"
              className={'town-dock-btn' + (shownSheet?.kind === 'today' ? ' is-on' : '')}
              onClick={() => (sheet?.kind === 'today' ? closeSheet() : !sheet && setSheet({ kind: 'today', key: ++keys.current }))}
              aria-expanded={shownSheet?.kind === 'today'}
              disabled={held && !sheet}
            >
              <GameIcon name="today" size={40} />
              <span className="town-dock-label">Hôm nay</span>
              {(eventsToday.some((e) => !e.done) || chapters.length > 0) && <span className="game-dot" aria-hidden="true" />}
            </button>
            <button
              type="button"
              className={'town-dock-btn' + (shownSheet?.kind === 'people' ? ' is-on' : '')}
              onClick={() => (sheet?.kind === 'people' ? closeSheet() : !sheet && setSheet({ kind: 'people', key: ++keys.current }))}
              aria-expanded={shownSheet?.kind === 'people'}
              disabled={held && !sheet}
            >
              <GameIcon name="people" size={40} />
              <span className="town-dock-label">Bạn bè</span>
            </button>
          </div>
        </div>

        {cinema && (
          <button type="button" className="town-pill town-hud-btn town-cinema-exit" onClick={() => setCinema(false)} aria-keyshortcuts="Escape" title="Esc">
            <Icon icon={X} size={17} />
            <span className="town-hud-label">Thoát cinema</span>
          </button>
        )}
        {/* the minimap, as in the town (a picture only: the city has no full map) */}
        {!flat && ready && !sheet && !welcome && !map && <MiniMap stage={stage} state={stageState} hint={suggested ? suggested.at : null} theme={theme} world={world} onOpen={openMap} />}
        {map && (
          <Suspense fallback={null}>
            <TownMap stage={stage} start={mapStart} places={mapPlaces} world={world} friends={false} state={stageState} hint={suggested ? (suggested.at as PlaceId) : null} theme={theme} leaving={map === 'leaving'} onClose={closeMap} onTravel={travel} />
          </Suspense>
        )}
        {welcome && ready && !sheet && (
          <div className="town-welcome" role="note">
            <span className="city-welcome-icon" aria-hidden="true">
              <Icon icon={BusFront} size={22} />
            </span>
            <p className="town-welcome-text">
              <span className="town-welcome-name">Westbay</span>
              Xe số 9 vừa thả bạn ở bến. Chuyến cuối về thị trấn là 10 giờ 15 tối. Ở bến taxi có người đang vẫy bạn.
            </p>
            <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => setWelcome(false)} aria-label="Đóng lời chào">
              <Icon icon={X} size={16} />
            </button>
          </div>
        )}

        {showPrompt && prompt && (
          <div className="town-prompt">
            <button type="button" className="btn btn-primary btn-lg" onClick={prompt.run} aria-keyshortcuts={flat ? undefined : 'E'}>
              {nearId && hasFace(nearId) && !job.active && !job.prompt ? <Portrait placeId={nearId as PlaceId} size={42} shape="card" /> : <Icon icon={prompt.icon} size={20} />}
              <span className="town-prompt-text">{prompt.text}</span>
              {!flat && <kbd className="game-key" aria-hidden="true">E</kbd>}
            </button>
            {nearId && !job.active && canTalkWith(nearId, city.heard, aiReady) && (
              <button type="button" className="btn btn-lg town-prompt-gift" onClick={() => startTalk(nearId)} aria-label={tl`Bắt chuyện với ${nameOf(nearId)}`} title={tl`Bắt chuyện với ${nameOf(nearId)}`}>
                <Icon icon={MessagesSquare} size={18} />
                <span className="town-prompt-gift-label">Bắt chuyện</span>
              </button>
            )}
            {nearShift && (
              <button type="button" className="btn btn-lg town-prompt-gift" onClick={() => openSheet({ kind: 'shift', key: ++keys.current, id: nearShift.id })} aria-label={tl`Vào ca: ${nearShift.name}`}>
                <Icon icon={Briefcase} size={18} />
                <span className="town-prompt-gift-label">Vào ca</span>
              </button>
            )}
            {courtable && nearId && (
              <button type="button" className="btn btn-lg town-prompt-gift" onClick={() => openSheet({ kind: 'love', key: ++keys.current, focus: nearId })} aria-label={tl`Hẹn hò với ${nameOf(nearId)}`}>
                <Icon icon={Heart} size={18} />
                <span className="town-prompt-gift-label">Hẹn hò</span>
              </button>
            )}
            {courtable && nearId && (
              <button type="button" className="btn btn-lg town-prompt-gift" onClick={() => !sheet && setSheet({ kind: 'gift', key: ++keys.current, id: nearId })} aria-label={tl`Tặng quà cho ${nameOf(nearId)}`}>
                <Icon icon={Gift} size={18} />
                <span className="town-prompt-gift-label">Tặng quà</span>
              </button>
            )}
            {(nearId as string) === 'penrose' && (
              <button type="button" className="btn btn-lg town-prompt-gift" onClick={() => !sheet && setSheet({ kind: 'registry', key: ++keys.current })} aria-label="Phòng hộ tịch">
                <Icon icon={FileText} size={18} />
                <span className="town-prompt-gift-label">Hộ tịch</span>
              </button>
            )}
            {(nearId as string) === OFFICE_AT && officeOpen && (
              <button type="button" className="btn btn-lg town-prompt-gift" onClick={() => openSheet({ kind: 'dispatch', key: ++keys.current })} aria-label="Văn phòng điều xe">
                <Icon icon={PhoneCall} size={18} />
                <span className="town-prompt-gift-label">Văn phòng</span>
              </button>
            )}
            {officeOpen && nearId && ASSET_MANAGERS.includes(nearId as string) && (
              <button
                type="button"
                className="btn btn-lg town-prompt-gift"
                onClick={() => openSheet({ kind: 'assets', key: ++keys.current, focus: ASSETS.find((a) => a.manager === (nearId as string))?.id ?? null })}
                aria-label="Tài sản"
              >
                <Icon icon={Store} size={18} />
                <span className="town-prompt-gift-label">Tài sản</span>
              </button>
            )}
            {nearOuting && nearId && (
              <button type="button" className="btn btn-lg town-prompt-gift" onClick={() => startOuting(nearId, nearOuting)} aria-label={nearOuting.kind === 'family' ? 'Cả nhà ghé đây' : 'Hẹn hò ở đây'}>
                <Icon icon={Heart} size={18} />
                <span className="town-prompt-gift-label">{nearOuting.kind === 'family' ? 'Cả nhà ghé đây' : 'Hẹn hò ở đây'}</span>
              </button>
            )}
          </div>
        )}

        {/* a new heart (one of the eight of Westbay, docs/marriage-plan.md §7), an achievement…: shown here too */}
        <Celebrations paused={!ready || !!sheet || welcome} onShow={onCelebrate} />
        {!flat && job.node}
        {!flat && ready && !map && !welcome && !streetStop && <Scanner muted={!!sheet || job.sheet || job.voice} />}
        {streetStop && !sheet && <StopPanel key={streetStop.id} stop={streetStop} />}
        {!flat && ready && !sheet && !streetStop && <LaneShout playerGender={life.profile?.gender === 'female' ? 'female' : 'male'} />}
        {!flat && ready && !sheet && !streetStop && !map && !welcome && <FightPanel />}
        {tumble && tumbleVisit && !streetStop && !sheet && (
          <TumblePanel
            key={tumble.key}
            visit={tumbleVisit}
            onGo={() => {
              clearTumble();
              boardAmbulance();
              setQuestPick(HOSPITAL_QUEST_ID);
              stage.current?.focus();
            }}
            onHeal={ADMIN ? adminHeal : undefined}
          />
        )}

        <p className="town-toast" role="status">
          {toast && !sheet ? <TownToast text={toast} onDone={clearToast} /> : null}
        </p>

        {sceneUp && (
          <CitySheet title={`${nameOf(sceneUp.at)} · ${tr(cityPerson(sceneUp.at)?.role ?? 'lên Westbay')}`} onClose={closeSheet} talk>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              {sceneUp.hospital && hospitalVisit(sceneUp.hospital) ? (
                <HospitalPanel key={sceneUp.key} visit={hospitalVisit(sceneUp.hospital)!} sound={ui.sound} onReward={onReward} onSpeaking={setSpeaking} onClose={closeSheet} />
              ) : (
              <CityScenePanel key={sceneUp.key} scene={sceneUp.scene} again={sceneUp.again} sound={ui.sound} onReward={onReward}
                onSpeaking={setSpeaking}
                onClose={closeSheet}
                kicker={sceneUp.kicker}
                outing={
                  sceneUp.outing && partner
                    ? {
                        partner: { id: partner, name: nameOf(partner), gender: CAST_VOICES[partner]?.gender ?? cityPerson(partner)?.gender ?? 'female' },
                        ...(kid && sceneUp.scene.kind === 'family' ? { kid: { name: kid.name, gender: kid.gender === 'boy' ? ('male' as const) : ('female' as const) } } : {}),
                      }
                    : undefined
                }
              />
              )}
            </Suspense>
          </CitySheet>
        )}
        {talkUp && (
          <CitySheet
            title={tl`Nói chuyện với ${nameOf(talkUp.id)}`}
            onClose={() => {
              if (!talkPanel.current?.leave()) closeSheet();
            }}
            free
          >
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <TalkDoor key={talkUp.key} who={talkUp.id} onReward={onReward} onSpeaking={setSpeaking} onHint={setHintOn} onEnd={endTalkStage} onClose={closeSheet} ref={talkPanel} />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'thing' && (
          <CitySheet title={thingKind(shownSheet.id) === 'bus' ? 'Xe buýt số 9' : listenTitle(shownSheet.id)} onClose={closeSheet} floating={radioOnTheMove}>
            <ListenPanel key={shownSheet.key} where="city" overheard={CITY_OVERHEARD} focus={shownSheet.id} sound={ui.sound} onClose={closeSheet} onReward={onReward} onListen={onListen} onSpeaking={setSpeaking} onTravel={toTown} channel={PIRATE_CHANNEL} />
          </CitySheet>
        )}
        {eventUp && (
          <CitySheet title={eventUp.event.name} onClose={closeSheet} talk>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <CityEventPanel key={eventUp.key} event={eventUp.event} sound={ui.sound} onReward={onReward} onSpeaking={setSpeaking} onClose={closeSheet} />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'taxi' && (
          <CitySheet title="Chạy taxi cho Rico" onClose={closeTaxiSheet}>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <TaxiPanel key={shownSheet.key} sound={ui.sound} distanceTo={doorDistance} onReward={onReward} onClose={closeTaxiSheet} held={() => jobHolds() && (closeTaxiSheet(), true)} />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'hideout' && (
          <CitySheet title="Chỗ ẩn" onClose={closeSheet}>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <HideoutPanel key={shownSheet.key} sound={ui.sound} onReward={onReward} onClose={closeSheet} enter={flat ? null : (ready) => stage.current?.enterOwnRoom('hideout', HIDEOUT_DOOR, Math.PI / 2, ready) ?? false} />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'garage' && (
          <CitySheet title="Gara sửa xe" onClose={closeSheet}>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <GaragePanel key={shownSheet.key} sound={ui.sound} onReward={onReward} onClose={closeSheet} />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'assets' && (
          <CitySheet title="Tài sản" onClose={closeSheet}>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <AssetsPanel key={shownSheet.key} focus={shownSheet.focus} sound={ui.sound} onReward={onReward} />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'love' && (
          <CitySheet title="Hẹn hò & gia đình" onClose={closeSheet}>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <LovePanel key={shownSheet.key} where="city" focus={shownSheet.focus} sound={ui.sound} onReward={onReward} onClose={closeSheet} onOpen={openFromLove} onScene={onLoveScene} onSceneEnd={onLoveSceneEnd} />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'gift' && (
          <CitySheet title={tl`Tặng quà cho ${nameOf(shownSheet.id)}`} onClose={closeSheet}>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <GiftGive key={shownSheet.key} placeId={shownSheet.id} onShop={() => setSheet({ kind: 'shop', key: ++keys.current, back: shownSheet.id })} onGiven={(_r, view) => stage.current?.emote(shownSheet.id as PlaceId, view.emote)} />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'shop' && (
          <CitySheet title="Tiệm quà" id="gifts" onClose={closeSheet}>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <GiftShopPanel key={shownSheet.key} sound={ui.sound} onReward={onReward} onClose={closeSheet} />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'registry' && (
          <CitySheet title="Phòng hộ tịch" onClose={closeSheet}>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <RegistryPanel key={shownSheet.key} onReward={onReward} onClose={closeSheet} />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'dispatch' && (
          <Suspense fallback={null}>
            <DispatchOffice key={shownSheet.key} sound={ui.sound} onReward={onReward} onClose={closeSheet} />
          </Suspense>
        )}
        {shownSheet?.kind === 'shift' && (
          <CitySheet title={CITY_SHIFTS.find((s) => s.id === shownSheet.id)?.name ?? 'Ca làm việc'} onClose={closeSheet}>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <ShiftPanel key={shownSheet.key} shiftId={shownSheet.id} sound={ui.sound} onReward={onReward} onClose={closeSheet} />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'today' && (
          <CitySheet title={tl`Hôm nay ở Westbay · ${weekday}`} onClose={closeSheet}>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <CityToday
                city={city}
                now={now}
                events={eventsToday}
                seasons={shownSeasons()}
                guests={guests}
                onEvent={(ev) => {
                  closeSheet();
                  openEvent(ev);
                }}
                onChapter={(ch) => goHear(ch.at)}
                onTown={(ch) => navigate('town', { from: 'city', listen: `season:${ch.id}` })}
              />
            </Suspense>
          </CitySheet>
        )}
        {shownSheet?.kind === 'act' && <CityActSheet sheet={shownSheet} sound={ui.sound} onReward={onReward} onClose={closeSheet} onOpen={openFromLove} />}
        {shownSheet?.kind === 'people' && (
          <CitySheet title="Người quen ở Westbay" onClose={closeSheet}>
            <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
              <CityPeople
                city={city}
                guests={guests}
                now={now}
                onGo={goHear}
              />
            </Suspense>
          </CitySheet>
        )}
      </TownStage3D>

      <details className="how">
        <summary>
          <Icon icon={CircleHelp} size={18} />
          Westbay để làm gì?
        </summary>
        <div className="stack-sm town-how">
          <p>
            Để nghe những đoạn dài hơn ở thị trấn: hai ba người nói với nhau mười mấy câu, bạn không thấy chữ, nghe xong mới trả lời rồi mới xem họ đã nói gì. Chuyện của mỗi người mở dần, và
            người này dẫn bạn tới người kia.
          </p>
          <p>
            Nói thật với nhau: người thành phố nói bằng giọng của trình duyệt, đọc rõ từng từ và ít nối âm hơn người thật. Phần này luyện theo kịp một cuộc trò chuyện dài; muốn luyện tai nghe nối
            âm thì Chép chính tả và chuyện của người thị trấn vẫn là chỗ chính. Xu ở đây là điểm trò chơi, không đo trình độ.
          </p>
        </div>
      </details>
    </div>
  );
}

/** One of the town's panels in the city's sheet (Chơi): links to another panel stay in the city when they can. */
function CityActSheet({ sheet, sound, onReward, onClose, onOpen }: { sheet: { key: number; id: CityPlayId; focus: string | null }; sound: boolean; onReward: (r: { label: string; xu?: number }) => void; onClose: () => void; onOpen: (id: ActivityId, focus?: string) => void }) {
  const Panel = PANELS[sheet.id];
  const name = ACTIVITIES.find((a) => a.id === sheet.id)?.name ?? '';
  return (
    <CitySheet title={name} id={sheet.id} onClose={onClose} widen={sheet.id === 'chat'}>
      <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
        <Panel key={sheet.key} focus={sheet.focus} sound={sound} onReward={onReward} onClose={onClose} onOpen={onOpen} />
      </Suspense>
    </CitySheet>
  );
}

/**
 * A sheet over the stage (a side sheet on a wide stage, a bottom sheet on a phone): the town's build sheet's frame.
 * `floating`: the city goes on under it (the vehicle's radio: ../scenes/rideRadio.ts), so it does not take the keyboard
 * from the stage (`data-floating`, ../stageKeys BLOCKING). `free`: a free talk, as tall as what it holds on a phone, so the
 * person stays in sight above it (../../chat/talk.css).
 */
function CitySheet({ title, id, onClose, talk = false, free = false, floating = false, widen = false, children }: { title: string; /** The activity in it (skin/skin.css: the wide sheets). */ id?: string; onClose: () => void; talk?: boolean; free?: boolean; floating?: boolean; widen?: boolean; children: React.ReactNode }) {
  const wide = useTownUi().chatWide && widen;
  const boxRef = useRef<HTMLElement>(null);
  useEffect(() => {
    boxRef.current?.focus({ preventScroll: true });
  }, []);
  usePanelKeys(boxRef, onClose);
  // a scene: the panel at the foot, whoever speaks standing on it (../skin/SceneFrame)
  if (talk || free)
    return (
      <SceneFrame title={title} onClose={onClose} boxRef={boxRef} className={free ? 'city-talk-sheet' : ''}>
        {children}
      </SceneFrame>
    );
  return (
    <aside ref={boxRef} className={'town-build town-activity-sheet' + (widen ? ' is-chat' : '') + (wide ? ' is-wide' : '')} role="dialog" data-activity={id} data-floating={floating || undefined} data-side-panel={floating || undefined} aria-label={title} tabIndex={-1}>
      <header className="town-build-head">
        <h2 className="town-build-title">{title}</h2>
        {widen && <SheetWideButton />}
        <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={onClose} aria-label="Đóng" title="Đóng (Esc)">
          <Icon icon={X} size={18} />
        </button>
      </header>
      <div className="town-build-body town-activity-body">{children}</div>
    </aside>
  );
}
