import { lazy, startTransition, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import TownToast from './TownToast';
import { blockingOpen, isTypingTarget } from './stageKeys';
import { CircleHelp, Ear, Footprints, Gift, Hammer, Heart, Home, HeartHandshake, MessageCircle, Sparkles, X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import ShortcutsHelp from '../../components/ShortcutsHelp';
import { prefersReducedMotion } from '../../core/motion';
import { hrefFor, navigate, parseHash } from '../../core/nav';
import { CITY_INVITE_HEARTS } from '../../core/town/city';
import { dueRelisten } from '../../core/town/episodes';
import { useAiStatus } from '../../core/ai';
import { anyPing, useChatPings, usePartnerTextRunner } from '../chat/pings';
import { chatName } from '../chat/context';
import { holdGameClock, releaseGameClock } from '../../core/town/gameClock';
import { knowsFact, lineProgress, townDay, typedTotals } from '../../core/town/progress';
import { cafeXuLeft } from '../../core/town/cafe';
import { goldWear } from '../../core/town/outfit';
import { goldDataFacts } from '../../core/town/goldData';
import { useTownCafe } from '../../core/town/cafeStore';
import {
  buyTownItem,
  loadTownProgress,
  provideGoldData,
  startTownConversation,
  startGoldEpisode,
  startTownEpisode,
  useTownOverview,
  useTownProgress,
  type TownAnswerResult,
  type TownEpisodeGistResult,
  type TownEpisodeResult,
  type TownEpisodeStart,
  type TownGiftGive,
  type TownTurn,
} from '../../core/town/store';
import type { TownPlace } from '../../core/town/types';
import type { PlaceView as TownPlaceView } from '../../core/town/overview';
import type { FriendView } from '../../core/town/friendship';
import { BUS_THING, PLACE_IDS, SEA_FISH_THING, TOWN_WORLD, WORLD_ACTIVITIES, type ActivitySpotId, type PlaceId } from '../../data/townWorld';
import { onDeck } from '../../core/town/map';
import { thingPrompt } from './scenes/things';
import { WEATHER_NAME } from '../../core/town/world';
import { scenesHeard, townToday } from '../../core/town/worldStore';
import { episodeSetting, episodeVisitor, quickChatSetting } from '../../data/townStories';
import { useTownFarm, useTownGame } from '../../core/town/gameStore';
import { fieldLook, FARM_LOOK_SLOTS, type CropStage } from '../../core/town/farm';
import { useTownCelebrations, type TownCelebration } from '../../core/town/store';
import ActivityHost from './ActivityHost';
import { preloadFishPanel } from './activities/registry';
import Celebrations from './activities/album/Celebrations';
import { ACTIVITIES, hasSpot, type ActivityId } from './activities/types';
import { warmCityPage } from './loadCityPage';
import { Portrait } from './art';
import { prewarmPortraits, warmPortrait } from './portraitWarm';
import BuildSheet from './BuildSheet';
import Conversation from './Conversation';
import Episode from './Episode';
import type { FishStagePhase, MapSnapshot, Near, TownStageHandle, TravelMode, TravelTarget } from './engine/stage';
import { focusOnceClosed } from './panelKeys';
import { narrowStage, useFullStage, useStageInsets, useTownTheme } from './stageShell';
import MiniMap from './map/MiniMap';
import { metInStreet, playerStand, type TalkSetting } from './engine/staging';
import { stageTownEvent } from './scenes/eventStaging';
import { homeSetting, streetTalkView } from './streetModel';
import { episodeTalkSetting } from './episodeModel';
import { deliveriesLeftNow, getCarrying, handDelivery, startDeliveryClock, useCarrying } from '../../core/town/deliveryStore';
import { approachForDelivery } from './engine/deliveryWalk';
import { sceneRun } from './romance/sceneRun';
import { ambushFocus, comeRound, rightHere, useAmbush } from './romance/useAmbush';
import { maxFocus, useMaxDrama } from './romance/useMaxDrama';
import { liveMaxClock } from '../../core/town/maxClock';
import { blockOverview } from '../../core/town/episodeBlock';
import { blockText } from './blockText';
import { blockFor } from './blockFor';
import { MAX, maxClosedLine, maxShopNow } from '../../core/town/maxDrama';
import { deliverySeconds } from '../../core/town/delivery';
import { pastFact } from '../../core/town/romance';
import { loadTownLife, markSeenToday, townRomanceSteps, useTownLife } from '../../core/town/lifeStore';
import { saturdayGuest, visitPlace, westbaySpouse } from '../../core/town/westbayVisit';
import { atHome, isFamily, kidsOut, ownsHome, roomCast, roomFollow, type RoomCast } from '../../core/town/home';
import { gameHour } from '../../core/town/sky';
import { HOME_BUILT, HOME_FOR_SALE, HOME_ROOM_ID, HOME_SITE, HOME_THING, type HomeFurnish } from '../../data/townHomeSite';
import { lanternIds, statueId } from '../../data/motivationSites';
import { settleStudy } from '../../core/town/studySettle';
import { studyLanterns } from '../../core/town/studyStore';
import { bestEver, tierOf } from '../../core/weekly';
import { useWeekly } from '../../core/weeklyStore';
import './motivation3d';
import { loadTownHome } from '../../core/town/homeLookStore';
import { arrange } from './home/homeArrange';
import { HOME_ID } from '../../data/townHome';
import type { HomeHooks } from './home/HomePanel';
// Westbay's looks (the Saturday spouse is drawn in theirs): registered with the town's cast on import
import './city/cityLooks';
import { cityPerson } from '../../core/town/cityPeople';
import { castLook, playerLookKey, profileLook, setPlayerLook, subscribePlayerLook } from './three/chars/looks';
import { kidsOf, partnerOf, relationsOf } from '../../core/town/life';
import type { SceneSpot } from '../../data/romance/places';
import type { StageKid } from './engine/sim';
import { holdTownGraphics } from './townGraphics';
import TownStage3D from './three/TownStage3D';
import { SoftOffer } from './softStage';
import { softCheckFor, useStageMode } from './softMode';
import { lotLabel, lotLabelsOf, stageStateOf, suggestedPlace, talkLabel, talkPrompt, typedMeasureText, xu, type Verdict } from './shellModel';
import { holdWeatherSound, playSfx, warmSfx } from './sfx';
import { setListeningScene } from '../../core/ambientSpeech';
import { useWakeLock } from './useWakeLock';
import { hasFace } from './skin/person';
import TownHud from './TownHud';
import GiftSheet from './friends/GiftSheet';
import GreetBubble from './friends/GreetBubble';
import { lockText, pointsText, type GiftReactionView } from './friends/friendModel';
import { useGiftState } from './friends/useCanGift';
import { useGreeting } from './friends/useGreeting';
import { getTownUi, setTownUi, useTownUi } from './townUi';
import { useTownGrow } from './growUi';
import { dropIn } from '../../core/town/homeStore';
import { spotToRestore, useSpotSaver } from './townSpot';
import QuestTracker from './QuestTracker';
import { openRequestsNow } from '../../core/town/requestStore';
import RideButton from './RideButton';
import { AffectionWheel } from './affection/AffectionWheel';
import { canMakeUp, canMend, upsetNow, upsetText } from './upset';
import { isGlad, moodSign, restFace, type MoodSign } from '../../core/town/moodEffects';
import { moodNow, useMoods } from '../../core/town/moodStore';
import type { FaceMood } from '../../core/town/faceMood';
import { setRestFaces } from './engine/talkFace';
import MakeUpSheet from './MakeUpSheet';
import { declineSay } from '../../core/town/affectionLines';
import { CAST_VOICES } from '../../core/town/voices';
import type { DeclineWhy } from '../../core/town/affection';
import { AFFECTION_SAY_MS } from './affection/AffectionSay';
import { AffectionSay, type AffectionSaySpeech } from './affection/AffectionSay';
import { affectionPeople, useAffectionKey, usePartnerNear } from './affection/affectionModel';
import { SKIP_AFTER_ANSWER, townPlayKeyOf, useShortcutPrefs } from '../../core/shortcuts';
import CarRadio from './scenes/CarRadio';
import { CAR_RADIO } from './scenes/things';
import { listensOnTheMove, stageHeld, useRadioOffWhenParked } from './scenes/rideRadio';
import { followed, requestQuests, townQuests, waitingQuest } from './quests';
import './town.css';
import './skin/skin.css';
import './skin/chatNight.css';
import { isPlayTile, type PlayTile } from '../../core/town/playMenu';
import PlayTour from './PlayTour';
import { notePlayUsed, usePlayMenu } from './playMenuUi';
import { tl, tr } from '../../i18n';
import { ADMIN } from '../../core/admin';
import { GOLD_RELATIONS, goldRelation, type GoldRelation } from '../../core/town/gold';
import { goldEpisodeOf } from '../../data/gold';
import { goldKeys, goldNow } from '../../core/town/goldNow';
import { goldWhy } from './goldText';
import { townPlace } from '../../data/town';

/** The card of an order in hand (docs/town.md §18): its own chunk, loaded when an order is first taken. */
const DeliveryChip = lazy(() => import('./DeliveryChip'));
/** The full map ("Bản đồ", M): its own chunk, loaded when it is first opened. */
const TownMap = lazy(() => import('./map/TownMap'));

// a golden episode may read the learner's own days (Zoe's film): worked out when it is told
provideGoldData(() => goldDataFacts(loadTownLife(), loadTownProgress()));

const isPlaceId = (id: string | undefined): id is PlaceId => !!id && (PLACE_IDS as readonly string[]).includes(id);


const NO_FRIEND: FriendView = { placeId: '', points: 0, hearts: 0, gold: 0, toNext: 100, part: 0, title: '' };


type Talk =
  | {
      kind: 'quick';
      /** A new number for every conversation: the panel starts afresh. */
      key: number;
      place: TownPlace;
      turns: TownTurn[];
      met: boolean[];
      /** Met out in the town and talked to right there (docs/town.md §14 "Gặp trên đường"). */
      street?: boolean;
    }
  /** "Chuyện ở thị trấn": an episode (or its re-listen) waits at the place. */
  | { kind: 'episode'; key: number; place: TownPlace; start: Extract<TownEpisodeStart, { ok: true }> };

/**
 * A conversation's panel comes up this long after the camera starts gliding to the two (ms): its first render is the
 * heaviest moment of the page, and then it never lands in the same frame as the camera's first step.
 */
const PANEL_DELAY_MS = 150;

/** The golden episode asked for (docs/town.md §45): `preview` writes nothing (the admin's, the replay), `rel` forces a version. */
export interface GoldPlay {
  preview?: boolean;
  rel?: GoldRelation;
}

/**
 * Begin a conversation at a place (core/town/store): the next episode that waits there (`relisten`: the re-listen
 * that is due, asked for in Sổ tay), else the quick chat: five lines with their meanings, and for each line whether the learner had
 * answered it before. `quick`: the quick chat whatever waits; `street`: a quick chat where the two met in the street
 * (docs/town.md §14: an episode is told where it belongs, so it waits). Null for an empty lot or an unknown place.
 */
function beginTalk(placeId: string, key: number, quick = false, street = false, relisten = false, gold: GoldPlay | null = null): Talk | null {
  if (gold) {
    const e = startGoldEpisode(placeId, gold.rel ?? goldRelation(loadTownLife(), placeId, Date.now()), !!gold.preview);
    return e.ok ? { kind: 'episode', key, place: e.place, start: e } : null;
  }
  if (!quick && !street) {
    const e = startTownEpisode(placeId, Date.now(), relisten, relisten ? goldRelation(loadTownLife(), placeId, Date.now()) : 'friend');
    if (e.ok) return { kind: 'episode', key, place: e.place, start: e };
  }
  const progress = loadTownProgress();
  const r = startTownConversation(placeId, street);
  if (!r.ok) return null;
  return { kind: 'quick', key, place: r.place, turns: r.turns, met: r.turns.map((t) => (lineProgress(progress, t.line.id)?.tries ?? 0) > 0), street };
}

/**
 * Where a talk happens now (docs/town.md §9 "Where it happens"): an episode's setting (its lodger setting while the
 * place is not built), or the quick chat's; 'here' for a chat where the two met in the street.
 */
function talkSetting(t: Talk, places: readonly TownPlaceView[]): TalkSetting {
  if (t.kind === 'quick' && t.street) return { kind: 'here' };
  const built = (id: string) => places.some((p) => p.place.id === id && p.built);
  return t.kind === 'episode' ? episodeTalkSetting(t.start.mode, episodeSetting(t.start.episode, built)) : quickChatSetting(t.place.id, built);
}

/** Where the map's travel takes the player for a courtship scene's spot (data/romance/places). */
function spotTarget(spot: SceneSpot | null): TravelTarget | null {
  if (!spot) return null;
  if (spot.kind === 'place') return isPlaceId(spot.id) ? { kind: 'place', id: spot.id } : null;
  if (spot.kind === 'activity') return { kind: 'activity', id: spot.id };
  const d = TOWN_WORLD.districts?.find((x) => x.id === spot.id);
  return d ? { kind: 'tile', x: d.arrive.x + 0.5, y: d.arrive.y + 0.5 } : null;
}

/**
 * The resident of `placeId` stands out in the town now (docs/town.md §14): in sight, and away from where a talk with
 * them would happen at home. False without a world (the page without 3D).
 */
function metOutside(stage: TownStageHandle | null, places: readonly TownPlaceView[], placeId: string): boolean {
  const at = stage?.mapSnapshot()?.residents.find((r) => r.id === placeId);
  const view = places.find((p) => p.place.id === placeId);
  if (!at || at.inside || !view) return false;
  return metInStreet(TOWN_WORLD, homeSetting(view, places), placeId, at);
}

/** The neighbour who is in the room for an episode (Ben at the café…), by place id. */
function talkVisitor(t: Talk): PlaceId | null {
  // a re-listen is told where the two stand: nobody from the scene is called in
  const v = t.kind === 'episode' && t.start.mode !== 'relisten' ? episodeVisitor(t.start.episode) : null;
  return isPlaceId(v ?? undefined) ? (v as PlaceId) : null;
}

/**
 * The page without the world (this browser cannot draw the 3D town): a calm note and the residents as a list, so
 * conversations, episodes and (from the HUD) the activities and the build panel all still work.
 */
function FlatTown({ places, suggested, offer, onTalk }: { places: readonly TownPlaceView[]; suggested: string | null; offer: boolean; onTalk: (placeId: string) => void }) {
  const list = [...places].sort((a, b) => (a.place.id === suggested ? -1 : b.place.id === suggested ? 1 : 0));
  return (
    <div className="town-flat">
      <div className="town-flat-note" role="note">
        <p className="town-flat-title">Máy này chưa vẽ được thị trấn 3D</p>
        <p className="town-flat-text">
          {offer
            ? 'Trò chuyện, nghe chuyện, xây nhà và các trò chơi vẫn dùng như thường: chọn một người dưới đây, hoặc dùng các nút ở góc trên.'
            : 'Trình duyệt chưa bật tăng tốc đồ họa (WebGL 2) nên không hiện được thị trấn. Trò chuyện, nghe chuyện, xây nhà và các trò chơi vẫn dùng như thường: chọn một người dưới đây, hoặc dùng các nút ở góc trên.'}
        </p>
        {offer && <SoftOffer />}
      </div>
      <ul className="town-flat-list" aria-label="Người dân">
        {list.map((p) => (
          <li key={p.place.id}>
            <button type="button" className="town-flat-row" onClick={() => onTalk(p.place.id)} aria-label={talkLabel(p)}>
              <Portrait placeId={p.place.id as PlaceId} size={36} />
              <span className="town-flat-body">
                <span className="town-flat-name">{p.place.resident}</span>
                <span className="town-flat-meta">
                  {p.built ? p.place.name : 'Ở nhà trọ'}
                  {p.episode ? ` · ${tr(p.episode.mode === 'relisten' ? 'Nghe lại tập' : 'Tập')} ${p.episode.order}: ${tr(p.episode.title)}` : ''}
                  {!p.episode && p.friendEpisode ? tl` · Tập ${p.friendEpisode.order}: ${lockText(p.friendEpisode, p.place.resident).toLowerCase()}` : ''}
                  {p.blocked ? ` · ${blockText(p.blocked, p.place.resident)}` : ''}
                  {p.friend.hearts > 0 ? tl` · ${p.friend.hearts} tim` : ''}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * "Thị trấn": a small town the learner walks around. Its residents SAY a sentence (never shown before the answer)
 * and the learner picks what it meant; understanding pays xu, and xu build the town. The world is a real-time 3D
 * scene (three/TownStage3D, without its canvases where this browser cannot draw it); this page is the game around it: the
 * counters over it, the conversation, the build panel, the activities.
 */
/** What ?listen= may name: a thing to use, or a get-together. */
const LISTEN_LINK = /^(thing:(bench-[0-9]{1,2}|radio|bus)|event:[a-z]{2,12}|season:cs-[a-z]{2,12}-[1-9])$/;

export default function TownPage() {
  const theme = useTownTheme();
  const overviewRaw = useTownOverview();
  // the learner's character and book (docs/town.md §15); also what decides whose episodes are shut now
  const life = useTownLife();
  // whose episodes cannot be taken now (Max's shop shut after S8, somebody's days apart): never suggested, never on the
  // guide, the main button or the map; the reason shows where the episode would (core/town/episodeBlock, docs/town.md §43)
  const [blockTick, setBlockTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setBlockTick((n) => n + 1), 30_000);
    return () => window.clearInterval(id);
  }, []);
  const overview = useMemo(() => {
    const now = Date.now();
    return blockOverview(overviewRaw, (id) => blockFor(life, id, now));
    // (the tick re-reads it as the game's days pass)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overviewRaw, life, blockTick]);
  // the town's one real measure (docs/town.md §13), shown only in "Thị trấn này để làm gì?"
  const progressNow = useTownProgress();
  const typedMeasure = typedMeasureText(typedTotals(progressNow));
  const ui = useTownUi();
  const stage = useRef<TownStageHandle>(null);
  const xuRef = useRef<HTMLSpanElement>(null);
  const buildBtnRef = useRef<HTMLButtonElement>(null);
  // the 3D town, or (no WebGL 2, only a software renderer not chosen, or it failed) the page without the world
  const stageMode = useStageMode();
  const [failed, setFailed] = useState(false);
  const flat = failed || stageMode !== 'stage';
  const [drawn, setDrawn] = useState(false);
  useEffect(() => holdTownGraphics(), []);
  // the street spot remembered on this browser (townSpot.ts), put back once when the town is first drawn; the address wins
  const [startSpot, setStartSpot] = useState(() => spotToRestore(parseHash(window.location.hash).params, 'town'));
  const onStageReady = useCallback(() => {
    setDrawn(true);
    setStartSpot(null);
  }, []);
  useSpotSaver(stage, 'town', !flat);
  const onStageFail = useCallback(() => setFailed(true), []);

  // #/town?talk=<placeId> opens straight into a conversation; #/town?build=<placeId | 1> opens the build panel
  const [params] = useState(() => parseHash(window.location.hash).params);
  // (admin: ?gold=<place>&rel=friend|dating|engaged|married|ex plays a golden episode as a preview, no points needed, nothing saved)
  const adminGold = ADMIN && isPlaceId(params.gold) && goldEpisodeOf(params.gold) ? params.gold : null;
  const [linked] = useState<PlaceId | null>(() => (adminGold ?? (isPlaceId(params.talk) && overview.places.some((p) => p.place.id === params.talk && p.built) ? params.talk : null)));
  const talkCount = useRef(0);
  const [talk, setTalk] = useState<Talk | null>(() => {
    if (adminGold) {
      const rel = GOLD_RELATIONS.includes(params.rel as GoldRelation) ? (params.rel as GoldRelation) : 'friend';
      return beginTalk(adminGold, 0, false, false, false, { preview: true, rel });
    }
    return linked ? beginTalk(linked, 0) : null;
  });
  // a conversation slows the game's clock to half speed (core/town/gameClock.ts TALK_HELD): from its start to its end, and to the page's end
  useEffect(() => {
    if (!talk) return;
    holdGameClock();
    const end = () => releaseGameClock();
    window.addEventListener('pagehide', end);
    return () => {
      window.removeEventListener('pagehide', end);
      releaseGameClock();
    };
  }, [talk]);
  // a linked talk starts where it happens: the player stands at the room's door or at their spot outside
  const [startAt] = useState(() => {
    // back from Westbay: off the no. 9 at the bus station
    if (params.from === 'city') return { ...WORLD_ACTIVITIES[BUS_THING].stand };
    if (!linked || !talk) return undefined;
    const at = playerStand(TOWN_WORLD, talkSetting(talk, overview.places), linked);
    return at ? { x: Math.floor(at.x), y: Math.floor(at.y) } : undefined;
  });
  // the talk whose two people are in place (its key): from then on the town takes no input
  const [arrived, setArrived] = useState<number | null>(null);
  // the conversation whose panel is on the page (its key): a new one PANEL_DELAY_MS after it begins, the next one at
  // once when a panel is already up ("Nghe lại", "Trò chuyện nhanh"); a linked one as soon as the town is drawn
  const [openTalk, setOpenTalk] = useState<number | null>(() => (linked ? 0 : null));
  const openTimer = useRef(0);
  /** A conversation's panel is on the page now / the page has no world: read by startTalk. */
  const panelUp = useRef(false);
  const flatNow = useRef(false);
  useEffect(() => () => window.clearTimeout(openTimer.current), []);
  // a link to talk at a place that is still an empty lot lands on the build panel, on that lot
  const [build, setBuild] = useState<{ wanted: string | null } | null>(() => {
    if (params.build) return { wanted: isPlaceId(params.build) ? params.build : null };
    return isPlaceId(params.talk) && !linked ? { wanted: params.talk } : null;
  });
  /** An order for Emma in hand (docs/town.md §18). */
  const carried = useCarrying();
  const [near, setNear] = useState<Near>(null);
  /** The resident beside the player stands out in the town (docs/town.md §14), read when they came near. */
  const [nearStreet, setNearStreet] = useState(false);
  const onNear = useCallback((n: Near) => {
    setNear(n);
    setNearStreet(n?.kind === 'resident' ? metOutside(stage.current, overviewRef.current.places, n.placeId) : false);
  }, []);
  // an activity's panel is open (the pier, the farm field, the egg kiosk, the wardrobe, the album)
  // (the bus is there to take only once the bus station is built)
  const [listenLink] = useState<string | null>(() => (LISTEN_LINK.test(params.listen ?? '') && (params.listen !== BUS_THING || overview.places.some((p) => p.place.id === 'station' && p.built)) ? (params.listen ?? null) : null));
  // ?activity=<id> (e.g. Ôn tập's "Về nông trại") opens that panel once the town is drawn
  // ?listen=thing:radio | thing:bench-3 | event:games opens that scene's panel (a link to a thing or to a get-together)
  const [activity, setActivity] = useState<ActivityId | null>(() => ACTIVITIES.find((a) => a.id === params.activity)?.id ?? (listenLink ? (listenLink.startsWith('season:') ? 'season' : 'listen') : null));
  /** The Sổ tay opens at this resident's page (their hearts in a conversation's header, the map card); null: the list. */
  const [journalFor, setJournalFor] = useState<string | null>(() => (ADMIN ? (params.love ?? null) : null)); // (admin: ?love=max:s8 opens the page on a scene, to look at it)
  /** What the "listen" panel is about: a thing used in the world ('thing:bench-3', 'thing:radio') or 'event:<id>'. */
  const [listenAt, setListenAt] = useState<string | null>(listenLink);
  /** The resident whose "Nhờ việc" is open (activities/RequestPanel). */
  const [requestFor, setRequestFor] = useState<string | null>(null);
  /** "Tặng quà" standing next to a resident: the gift sheet for them. */
  const [gifting, setGifting] = useState<PlaceId | null>(null);
  // the gift sheet's place is the making up with them (./MakeUpSheet)
  const [mending, setMending] = useState(false);
  /** Where focus goes back to when the activity's panel closes: the HUD's "Chơi" when it was opened from there. */
  const activityFrom = useRef<'hud' | 'stage'>('stage');
  // who speaks now in a conversation: the resident's place id, 'player' (an episode's own lines), or null
  const [speaking, setSpeaking] = useState<string | null>(null);
  // an episode's neighbour who drops in is in the room (Episode.tsx: from their first line of each pass)
  const [visitorIn, setVisitorIn] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  /** The line said after a "Thân mật" act (the bubble over the one who says it). */
  const [affSay, setAffSay] = useState<AffectionSaySpeech | null>(null);
  const clearToast = useCallback(() => setToast(null), []);
  const soundRef = useRef(ui.sound);
  useEffect(() => {
    soundRef.current = ui.sound;
  }, [ui.sound]);
  const sfx = useCallback((name: Parameters<typeof playSfx>[0]) => playSfx(name, soundRef.current), []);

  const overviewRef = useRef(overview);
  useEffect(() => {
    overviewRef.current = overview;
  }, [overview]);
  // what the player wears (Tủ đồ) and what the town projects added (engine/extraDecor.ts)
  const game = useTownGame();
  const hat = game.look.hat?.id;
  const outfit = game.look.outfit?.id;
  const pet = game.look.pet?.id;
  // the learner's house ("Nhà riêng", core/town/home): its lot for sale, or the house, as one of the projects drawn
  const homeOwned = ownsHome(progressNow.bought);
  // "Học xây phố" and "Thử thách tuần" (docs/motivation.md): what the lessons and practice pages owe the town is paid
  // as it opens (a line says so), a sky lantern hangs over the square for each day of study lately, and the statue of
  // the week's challenge stands south of it in the metal of the best score
  const [study] = useState(() => ({ paid: settleStudy(), lanterns: studyLanterns() }));
  const weekly = useWeekly();
  const statueTier = tierOf(bestEver(weekly));
  const extraDecor = useMemo(
    () => [...game.decorations, homeOwned ? HOME_BUILT : HOME_FOR_SALE, ...lanternIds(study.lanterns), ...(statueTier ? [statueId(statueTier)] : [])],
    [game.decorations, homeOwned, study.lanterns, statueTier],
  );
  useEffect(() => {
    if (study.paid > 0) setToast(tl`Bài học góp ${study.paid} xu cho thị trấn`);
  }, [study.paid]);
  // (the first time there are xu enough for the house, "Nhà của bạn" opens in "Chơi" with its card: core/town/playMenu)
  const look = useMemo(() => ({ hat, outfit, pet }), [hat, outfit, pet]);
  // the learner's own character (docs/town.md §15): the player's model, room and portrait use it. Set while rendering
  // (it only changes a module's look, idempotent): the stage, a child, applies its state before this page's effects.
  // married life (docs/marriage-plan.md §3): a day the town was opened is a day seen (a day away is never neglect)
  useEffect(() => markSeenToday(), []);
  // the clock of the page's day-bound things, re-read every minute (the Saturday's guest, the children's ages)
  const [minute, setMinute] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setMinute(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  // a spouse of Westbay down for the Saturday (core/town/westbayVisit, docs/marriage-plan.md §7): a guest of the world in
  // their Westbay look (./city/cityLooks, imported above: 5 kB). The world is made once when the page opens (a world that
  // changes makes the stage build the 3D town again: a second WebGL context, which failed on the software renderer), so
  // the spouse of Westbay is in it for the whole visit, away on the other days, here on Saturday, and the day turning
  // brings them or sends them off without building anything again (QA NEW-H1: they had been decided once)
  const [westbay] = useState(() => westbaySpouse(loadTownLife(), Date.now()));
  const [townWorld] = useState(() => (westbay ? { ...TOWN_WORLD, guests: [visitPlace(westbay, saturdayGuest(loadTownLife(), Date.now()) !== westbay)] } : TOWN_WORLD));
  const visitor = westbay && saturdayGuest(life, minute) === westbay ? westbay : null;
  useEffect(() => {
    if (westbay) stage.current?.setAway?.(westbay, visitor !== westbay);
  }, [westbay, visitor]);
  const profile = life.profile;
  useMemo(() => setPlayerLook(profile ? profileLook(profile) : null), [profile]);
  // the look the player wears now: the saved one, or the one being made in "Nhân vật" (it follows the choice live)
  const body = useSyncExternalStore(subscribePlayerLook, playerLookKey);
  // the farm field in the world shows the learner's review cards (the same field the farm's panel reads)
  const farmField = useTownFarm().field;
  // the "Chơi" menu opening bit by bit (core/town/playMenu, docs/town.md §10b): its tiles, dots and the card waiting
  const playMenu = usePlayMenu(farmField.ripe + farmField.wilting + farmField.growing + farmField.seedlings + farmField.resting, minute);
  // a link to an activity still to open (?activity=…) does not open it: one line says when it opens
  const [lockedLink] = useState(() => (params.activity ? playMenu.lockedLine(params.activity as ActivityId) : null));
  useEffect(() => {
    if (!lockedLink) return;
    setActivity(null);
    setToast(lockedLink);
    try {
      window.history.replaceState(window.history.state, '', hrefFor('town'));
    } catch {
      // history unavailable: the line is said again on a reload
    }
  }, [lockedLink]);
  const farmKey = fieldLook(farmField, FARM_LOOK_SLOTS).slots.join(',');
  const farm = useMemo(() => farmKey.split(',') as CropStage[], [farmKey]);
  // the children old enough to walk follow the player (docs/town.md §15): the player's skin, the other parent's hair.
  // Read from the book (core/town/home kidsOut: on the learner's days, after a divorce too; QA NEW-M1) on today's date,
  // which turns with the day (QA NEW-M3: it had been the page's opening time)
  const out = profile ? kidsOut(life, minute) : [];
  const kidsKey = out.map((k) => `${k.id}:${k.toddler ? 't' : 'c'}:${k.parent ?? ''}`).join(',');
  const kids = useMemo<StageKid[]>(() => {
    if (!kidsKey || !profile) return [];
    return kidsKey.split(',').map((row, i) => {
      const [id, age, parent] = row.split(':');
      const other = parent ? castLook(parent).hair.color : profile.hairColor;
      return { id, skin: profile.skin, hair: i % 2 === 0 ? other : profile.hairColor, toddler: age === 't' };
    });
  }, [kidsKey, profile]);
  const deliveringTo = carried?.state === 'carrying' ? carried.order.to : null;
  // how they feel about the learner, where it shows from outside (docs/mood.md): a sign over the name, the resting face
  const feelings = useMoods(PLACE_IDS);
  const signKey = PLACE_IDS.map((id) => `${moodSign(feelings[id]) ?? ''}:${restFace(feelings[id]) ?? ''}`).join(',');
  const moods = useMemo(() => {
    const signs: Record<string, MoodSign> = {};
    const faces: Record<string, FaceMood> = {};
    signKey.split(',').forEach((row, i) => {
      const [sign, face] = row.split(':');
      if (sign) signs[PLACE_IDS[i]] = sign as MoodSign;
      if (face) faces[PLACE_IDS[i]] = face as FaceMood;
    });
    return { signs, faces };
  }, [signKey]);
  useEffect(() => {
    setRestFaces(moods.faces);
    return () => setRestFaces({});
  }, [moods]);
  // who has a golden key over their head tonight (docs/town.md §45): read again every game-minute tick of the page
  // (a game hour is two real minutes: read every ten seconds)
  const [goldAt, setGoldAt] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setGoldAt(Date.now()), 10_000);
    return () => window.clearInterval(id);
  }, []);
  const golds = useMemo(() => goldKeys(overview.places.map((p) => p.place.id), goldAt), [overview, goldAt]);
  const state = useMemo(() => ({ ...stageStateOf(overview, theme, deliveringTo, golds), moods: moods.signs, look, extraDecor, farm, body, playerName: profile?.name, kids }), [overview, theme, deliveringTo, golds, moods, look, extraDecor, farm, body, profile?.name, kids]);
  const lotLabels = useMemo(() => lotLabelsOf(overview), [overview]);
  const suggested = useMemo(() => suggestedPlace(overview.places), [overview.places]);
  // today's chapter of a long story of Westbay that is played here in the town (docs/town.md §21): the stories are the
  // city's data, loaded only for somebody who has been there
  const [townStory, setTownStory] = useState<{ id: string; text: string; at: string; title: string; n: number; main: boolean } | null>(null);
  useEffect(() => {
    let gone = false;
    const find = async () => {
      const store = await import('../../core/town/cityStore');
      if (gone || !store.loadTownCity().first) return;
      const [rules, data] = await Promise.all([import('../../core/town/city'), import('../../data/city/seasons')]);
      const city = store.loadTownCity();
      if (gone || !city.first) return;
      const ch = rules.chaptersToday(data.CITY_SEASONS, city, Date.now()).find((c) => c.chapter.where === 'town');
      setTownStory(
        ch
          ? {
              id: ch.chapter.id,
              text: tl`${ch.season.title}: chương hôm nay ở chỗ ${overviewRef.current.places.find((p) => p.place.id === ch.chapter.at)?.place.resident ?? ''}.`,
              at: ch.chapter.at,
              title: ch.season.title,
              n: ch.chapter.n,
              main: !!ch.season.free,
            }
          : null,
      );
    };
    // (a file that does not come, offline: no story line, asked again when a panel closes)
    find().catch(() => undefined);
    return () => {
      gone = true;
    };
    // when the page opens, and again when a panel closes (the chapter may just have been heard)
  }, [activity]);
  // the quests (quests.ts): the one followed shows at the top with its way on the ground; the main button goes there
  const [questPick, setQuestPick] = useState<string | null>(null);
  // the day's games as quests too: a café shift that still pays, Emma's orders, today's chapter of a case (its data
  // loaded only when the page opens or a panel closes)
  const cafeDay = useTownCafe();
  const [caseToday, setCaseToday] = useState<{ title: string; n: number } | null>(null);
  useEffect(() => {
    let gone = false;
    void Promise.all([import('../../core/town/cases'), import('../../core/town/casesStore'), import('../../data/cases')]).then(([rules, store, data]) => {
      if (gone) return;
      const at = rules.caseNow(data.TOWN_CASES, store.loadTownCases(), Date.now());
      setCaseToday(at.kind === 'open' ? { title: at.case.title, n: at.chapter + 1 } : null);
    });
    return () => {
      gone = true;
    };
  }, [activity]);
  const carrying = carried?.state === 'carrying';
  // (read again whenever the café's days or the order in hand change)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const deliveriesLeft = useMemo(() => deliveriesLeftNow(), [cafeDay, carried]);
  // (Emma's orders and the cases make no quest before they are open in "Chơi")
  const deliveryOn = playMenu.shown.includes('delivery');
  const caseOn = playMenu.shown.includes('case');
  const jobs = useMemo(
    () => ({ cafe: cafeXuLeft(cafeDay, townDay(Date.now())) > 0, carrying, deliveries: deliveryOn ? deliveriesLeft : 0, caseToday: caseOn ? caseToday : null }),
    [cafeDay, carrying, deliveriesLeft, caseToday, deliveryOn, caseOn],
  );
  const quests = useMemo(() => {
    // the re-listens that have come due (practice: their own quests, never the story's next step)
    const progressNow = loadTownProgress();
    const now = Date.now();
    const relistens = overview.places.flatMap((p) => {
      const due = dueRelisten(progressNow, p.place.id, now);
      return due ? [{ placeId: p.place.id, order: due.episode.order, title: due.episode.title }] : [];
    });
    const list = [...townQuests(overview.places, suggested?.place.id ?? null, townStory, jobs, relistens), ...requestQuests(openRequestsNow(now))];
    // nothing open: say what would open the next story (quests.ts waitingQuest), so the learner knows what to do
    if (list.length === 0) {
      const hint = waitingQuest(loadTownProgress(), overview.places);
      if (hint) return [hint];
    }
    return list;
    // (`activity`: a request answered in its panel leaves the list as the panel closes)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overview.places, suggested, townStory, jobs, activity]);
  // an order of Emma's in hand with its clock running is THE quest (its card counts down; who it is for stays the puzzle)
  const quest = carried?.state === 'carrying' && carried.until !== null ? (quests.find((q) => q.id === 'job:carry') ?? followed(quests, questPick)) : followed(quests, questPick);
  // the clock starts as the learner sets off: Emma's panel closed with the order in hand
  useEffect(() => {
    if (activity || carried?.state !== 'carrying' || carried.until !== null) return;
    const me = stage.current?.mapSnapshot()?.player;
    const door = TOWN_WORLD.places.find((p) => p.id === carried.order.to)?.door;
    startDeliveryClock(deliverySeconds(me && door ? Math.hypot(door.x + 0.5 - me.x, door.y + 0.5 - me.y) : 30));
  }, [activity, carried]);
  const questTarget = quest?.target ?? null;
  const lead = (questTarget?.kind === 'resident' ? overview.places.find((p) => p.place.id === questTarget.id) : undefined) ?? suggested;

  // ───────────────────────── a conversation ─────────────────────────

  /**
   * Talk to a resident (a click on them or their house, E beside them, the main button, the hidden list): what the
   * talk is decides where it happens (talkSetting), the stage takes both there (docs/town.md §7 "Staging": a walk to
   * the room's door and a dip into the room, or a walk to the place's front), and the panel opens once they are in
   * place. Until then a click elsewhere or the keys give the talk up (onTalkCancel), Esc too.
   *
   * `how`: 'person' when the resident themself was clicked (or E beside them): met out in the town, away from where
   * their talk would happen, they are talked to right there (docs/town.md §14) — unless an episode waits: then the
   * episode starts and both walk to where it belongs (owner 2026-12-01: quest NPC stays at that door; never street).
   * 'street' keeps a chat in the street ("Nói chuyện tiếp"); 'place' goes to where the talk belongs.
   */
  const maxTalkRef = useRef<(placeId: string) => boolean>(() => false);
  const turnedAwayRef = useRef<(placeId: string, why: DeclineWhy) => void>(() => {});
  const turnedAway = (placeId: string, why: DeclineWhy) => turnedAwayRef.current(placeId, why);
  const startTalk = useCallback((placeId: string, quick = false, how: 'place' | 'person' | 'street' = 'place', relisten = false, goldPlay: GoldPlay | null = null) => {
    // carrying an order for Emma (docs/town.md §18): whoever is walked up to is offered it, instead of a talk
    if (getCarrying()?.state === 'carrying') {
      const give = () => void handDelivery(placeId);
      // handed over only once the player is beside them (indoors they come out); no way there is no hand (QA BUG-07)
      const s = stage.current;
      const how = approachForDelivery(!!s?.mapSnapshot(), (then) => !!s?.walkTo(placeId as PlaceId, then), give);
      if (how === 'unreachable') {
        const who = overviewRef.current.places.find((p) => p.place.id === placeId)?.place.resident ?? '';
        setToast(tl`Chưa tìm được đường tới ${who}. Thử đi lại gần rồi trao.`);
      }
      return;
    }
    // Max (docs/town.md §43): the shop is shut to the learner, or a scene waits at his counter
    // the golden episode (docs/town.md §45): asked for from the Sổ tay, only while the invitation is open (the admin's replay is not asked)
    if (goldPlay && !goldPlay.preview) {
      const g = goldNow(placeId);
      if (g?.status.status !== 'open') {
        setToast(goldWhy(g?.status, townPlace(placeId)?.resident ?? ''));
        return;
      }
    }
    if (placeId === MAX && !relisten && !goldPlay && maxTalkRef.current(placeId)) return;
    // angry with the learner (a quarrel not made up, the texts): a cold word instead of a cheerful talk
    const why = relisten || goldPlay ? null : upsetNow(placeId);
    if (why) {
      turnedAway(placeId, why);
      return;
    }
    talkCount.current += 1;
    const waiting = overviewRef.current.places.find((p) => p.place.id === placeId)?.episode;
    // waiting episode = main story: never a street chat (NPC is kept at the door; talkAt walks them there if needed)
    const street =
      how === 'street' || (how === 'person' && !waiting && metOutside(stage.current, overviewRef.current.places, placeId));
    const next = beginTalk(placeId, talkCount.current, quick, street, relisten, goldPlay);
    if (!next) {
      // an unknown place, or one with nothing to say: just walk up to them
      stage.current?.walkTo(placeId as PlaceId);
      return;
    }
    setActivity(null);
    setBuild(null);
    setToast(null);
    // just talked with them: no greeting from them for a while after (friends/useGreeting)
    const ui0 = getTownUi();
    setTownUi({ welcomed: true, hi: { ...ui0.hi, [placeId]: { id: ui0.hi[placeId]?.id ?? 'talk', at: Date.now() } } });
    setGifting(null);
    setTalk(next);
    window.clearTimeout(openTimer.current);
    // the portrait is drawn while they walk, not in the frame they arrive
    warmPortrait(placeId as PlaceId);
    const setting = talkSetting(next, overviewRef.current.places);
    const key = next.key;
    const open = () => {
      setArrived(key);
      window.clearTimeout(openTimer.current);
      stage.current?.act('player', 'wave');
      // rendered in slices between frames (a transition): in a room from the dark of the dip (it comes in as the room
      // fades in), outside a moment after the camera starts towards the two (never in the camera's first step)
      if (panelUp.current || flatNow.current) setOpenTalk(key);
      else if (setting.kind === 'inside') startTransition(() => setOpenTalk(key));
      else openTimer.current = window.setTimeout(() => startTransition(() => setOpenTalk(key)), PANEL_DELAY_MS);
    };
    // a golden episode is a private scene: nobody else in the room, the two close, framed in what the panel leaves free from the first moment
    const privateScene = next.kind === 'episode' && !!next.start.gold;
    if (privateScene) stage.current?.sceneBeat({ close: false, away: false });
    // a golden episode of two who are dating, engaged or married: the date clothes (core/town/outfit goldWear); in a room the
    // room made at the dark dresses them, outside they change as the two meet
    const wear = next.kind === 'episode' && next.start.gold ? goldWear(next.start.gold.rel) : null;
    const dress = () => {
      if (wear) stage.current?.dressFor?.({ [placeId]: wear });
    };
    const opened = () => {
      if (setting.kind !== 'inside') dress();
      open();
    };
    if (!stage.current?.talkAt(placeId as PlaceId, setting, { visitor: talkVisitor(next), ...(privateScene ? { alone: true } : {}) }, opened)) open();
    else if (setting.kind === 'inside') dress();
  }, []);

  /** The talk being walked to was given up (a click elsewhere, the keys, Esc): nothing opens. */
  const dropTalk = useCallback(() => {
    window.clearTimeout(openTimer.current);
    stage.current?.sceneBeat(null);
    setTalk(null);
    setArrived(null);
    setSpeaking(null);
  }, []);

  const endTalk = useCallback(() => {
    setTalk(null);
    setArrived(null);
    setSpeaking(null);
    // a guest's talk in the house ("Nhà riêng"): the learner stays in, the house's panel comes back
    if (homeTalk.current) {
      homeTalk.current = false;
      setActivity('home');
      return;
    }
    stage.current?.endTalk();
    stage.current?.focus();
    // a link that opened the conversation is used up: a reload shows the town
    if (parseHash(window.location.hash).params.talk) {
      try {
        window.history.replaceState(null, '', '#/town');
      } catch {
        // the address stays as it was
      }
    }
  }, []);

  // a linked conversation was begun with the first render; it shows (and the stage leans in) once the town is drawn
  const townReady = flat || drawn;

  // once the town is drawn, the residents' conversation portraits are drawn ahead in idle time (the suggested first)
  const portraitIds = useMemo(() => {
    const ids = overview.places.map((p) => p.place.id as PlaceId);
    const first = suggestedPlace(overview.places)?.place.id;
    return first ? [first as PlaceId, ...ids.filter((id) => id !== first)] : ids;
  }, [overview.places]);
  const portraitKey = portraitIds.join(',');
  useEffect(() => {
    if (!drawn || flat) return;
    return prewarmPortraits(portraitKey.split(',').filter(Boolean) as PlaceId[]);
  }, [drawn, flat, portraitKey]);
  // the sound effects' audio context too (with sound on): making it would otherwise stall the first right answer
  const soundOn = ui.sound;
  useEffect(() => {
    if (!townReady || !soundOn) return;
    const w = window as Window & { requestIdleCallback?: (run: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(warmSfx, { timeout: 3000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(warmSfx, 1000);
    return () => window.clearTimeout(id);
  }, [townReady, soundOn]);
  // a linked conversation was begun with the first render: the stage puts the two where it happens at once (before
  // its first frame); the panel shows once the town is drawn
  const linkedTalk = useRef(talk);
  useEffect(() => {
    const t = linkedTalk.current;
    if (!linked || !t) return;
    linkedTalk.current = null;
    setTownUi({ welcomed: true });
    const ready = () => setArrived(t.key);
    const privateScene = t.kind === 'episode' && !!t.start.gold;
    if (privateScene) stage.current?.sceneBeat({ close: false, away: false });
    const wear = t.kind === 'episode' && t.start.gold ? goldWear(t.start.gold.rel) : null;
    const setting = talkSetting(t, overviewRef.current.places);
    const dressed = () => {
      if (wear && setting.kind !== 'inside') stage.current?.dressFor?.({ [linked]: wear });
      ready();
    };
    if (!stage.current?.talkAt(linked, setting, { visitor: talkVisitor(t), instant: true, ...(privateScene ? { alone: true } : {}) }, dressed)) ready();
    else if (wear && setting.kind === 'inside') stage.current?.dressFor?.({ [linked]: wear });
  }, [linked]);

  // Esc while walking to a talk gives it up (the panel's own Esc ends a talk once it is open)
  const walkingTo = talk && arrived !== talk.key ? talk.key : null;
  useEffect(() => {
    if (walkingTo === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      e.preventDefault();
      stage.current?.endTalk();
      dropTalk();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [walkingTo, dropTalk]);

  /** Talk to a resident: the stage takes both where the talk happens. */
  const goTalk = startTalk;

  /**
   * A courtship scene (docs/town.md §15): a dip to where it happens (a place's door, the pier, a part of town), the one
   * courted beside the player, the camera on the two; a wedding brings the whole town round.
   */
  // a get-together staged with everybody who speaks in it (scenes/eventStaging.ts), ended with the scene
  const eventStaged = useRef(false);
  const [loveRun] = useState(sceneRun);
  const builtNow = useRef<readonly string[]>([]);
  builtNow.current = overview.places.filter((p) => p.built).map((p) => p.place.id);
  const onScene = useCallback(({ placeId, spot, wedding, event, who, guests, here: streetScene, wear }: { placeId: string; spot: SceneSpot | null; wedding: boolean; event?: string; who?: readonly string[]; guests?: readonly string[]; here?: boolean; wear?: 'date' | 'home' }) => {
    const st = stage.current;
    if (!st) return;
    const id = placeId as PlaceId;
    const scene = loveRun.begin();
    if (event) {
      const speakers = (who ?? []).filter((w): w is PlaceId => (PLACE_IDS as readonly string[]).includes(w));
      eventStaged.current = stageTownEvent(st, event, speakers, builtNow.current);
      if (eventStaged.current) return;
    }
    const here = () => {
      if (!scene.on()) return;
      st.meet(id, () => {});
      // the clothes of the scene's drawn portrait (docs/town.md "Đồ hẹn hò và đồ ở nhà")
      if (wear) st.dressFor?.({ [id]: wear });
      if (wedding) st.crowd([id]);
      // the ones dated at once (M5 group scene), or whoever else speaks on a date: ended by endListen
      else if (!event && comeRound(st, id, who, scene.still(guests))) eventStaged.current = true;
    };
    // a scene kept at home (the wedding anniversary, docs/town.md "Nhà riêng"): into the house with the spouse there
    if (spot?.kind === 'place' && spot.id === HOME_ID) {
      const now = Date.now();
      const f = atHome(loadTownLife(), now, gameHour(now));
      // already in the house (by day, without them): they come home for it (QA NEW-H2)
      if (homeIn.current) {
        homeHooksRef.current?.refresh?.({ spouse: placeId, kids: f.kids, guest: null });
        if (wear) st.dressFor?.({ [id]: wear });
        return;
      }
      if (homeHooksRef.current?.enter({ spouse: placeId, kids: f.kids, guest: null }, () => {})) {
        // (the house dressed them in home clothes; the scene's own clothes win: an anniversary dinner is the date dress)
        if (wear) st.dressFor?.({ [id]: wear });
        return;
      }
    }
    // (the ones dated at once stop the learner where they stand: a dip to dark, and they are all there)
    const target = spotTarget(spot) ?? (!event && (who?.length || streetScene) ? rightHere(st) : null);
    if (!target || !st.travelTo(target, 'warp', here)) here();
  }, [loveRun]);
  const onGuestLeave = useCallback(
    (who: string) => {
      loveRun.leave(who);
      stage.current?.leaveTalk(who as PlaceId);
    },
    [loveRun],
  );
  // a blow of Max's drama (ChatLine.shot): the host strikes; the learner is hit, or the fist goes into the shutter beside them
  const onShot = useCallback(
    ({ placeId, kind }: { placeId: string; kind: 'punch' | 'wall' }) => {
      const st = stage.current;
      if (!st) return;
      st.act(placeId as PlaceId, 'punch');
      if (kind === 'wall') {
        window.setTimeout(() => sfx('wrong'), 200);
        return;
      }
      window.setTimeout(() => {
        stage.current?.act('player', 'hit');
        sfx('wrong');
      }, 280);
    },
    [sfx],
  );
  const onBeat = useCallback((b: { close: boolean; away: boolean } | null) => stage.current?.sceneBeat(b), []);
  const onSceneEnd = useCallback(
    ({ placeId, celebrate }: { placeId: string; celebrate: boolean }) => {
      loveRun.end();
      const st = stage.current;
      if (!st) return;
      st.sceneBeat(null);
      if (celebrate) {
        st.burst('confetti', placeId as PlaceId);
        st.burst('confetti', 'player');
        st.emote(placeId as PlaceId, 'heart');
        st.emote('player', 'heart');
        sfx('task');
      }
      if (eventStaged.current) st.endListen();
      eventStaged.current = false;
      // (out of the house too, when the scene was kept there)
      homeIn.current = false;
      st.endTalk();
    },
    [sfx, loveRun],
  );
  /** Where the xu counter is, in the stage's own pixels: coins fly there. */
  const xuPoint = useCallback(() => {
    const box = stage.current?.rect();
    const pill = xuRef.current?.getBoundingClientRect();
    if (!box || !pill) return undefined;
    return { x: pill.left - box.left + 18, y: pill.top - box.top + pill.height / 2 };
  }, []);

  const timers = useRef<number[]>([]);
  const later = useCallback((ms: number, run: () => void) => {
    timers.current.push(window.setTimeout(run, ms));
  }, []);
  useEffect(
    () => () => {
      for (const id of timers.current) window.clearTimeout(id);
    },
    [],
  );

  const talkPlace = talk?.place.id;
  const onAnswered = useCallback(
    (r: TownAnswerResult, v: Verdict) => {
      const s = stage.current;
      const id = talkPlace as PlaceId | undefined;
      if (!s || !id) return;
      s.emote(id, v.emote);
      s.act(id, v.tone === 'ok' ? 'yes' : 'no');
      sfx(v.sfx);
      if (r.reward > 0) {
        s.float(id, `+${r.reward}`);
        s.burst('coins', id, xuPoint());
        later(520, () => sfx('coin'));
      }
      if (r.leveledUp || r.tasksPaid.length > 0) {
        later(350, () => stage.current?.burst('confetti', id));
        later(900, () => sfx(r.leveledUp ? 'level' : 'task'));
      }
    },
    [talkPlace, sfx, xuPoint, later],
  );

  const onFinished = useCallback(
    (results: readonly TownAnswerResult[]) => {
      const id = talkPlace as PlaceId | undefined;
      if (!id || results.length === 0 || results.some((r) => r.outcome === 'wrong')) return;
      // every line understood: the bonus deserves a little party
      stage.current?.burst('confetti', id);
      stage.current?.emote(id, 'heart');
    },
    [talkPlace],
  );

  const onSpeaking = useCallback((on: boolean) => setSpeaking(on ? (talkPlace ?? null) : null), [talkPlace]);
  const onStorySpeaking = useCallback((who: string | null) => setSpeaking(who), []);

  const onGist = useCallback(
    (r: TownEpisodeGistResult, v: Verdict) => {
      const s = stage.current;
      const id = talkPlace as PlaceId | undefined;
      if (!s || !id) return;
      s.emote(id, v.emote);
      s.act(id, v.tone === 'ok' ? 'yes' : 'no');
      sfx(v.sfx);
      if (r.reward > 0) {
        s.float(id, `+${r.reward}`);
        s.burst('coins', id, xuPoint());
        later(520, () => sfx('coin'));
      }
      // the honest win: the main point understood on the very first listen
      if (r.firstWin) later(350, () => stage.current?.burst('confetti', id));
      if (r.tasksPaid.length > 0) later(900, () => sfx('task'));
    },
    [talkPlace, sfx, xuPoint, later],
  );

  const onEpisodeFinished = useCallback(
    (r: TownEpisodeResult) => {
      const s = stage.current;
      const id = talkPlace as PlaceId | undefined;
      if (!s || !id) return;
      if (r.finishXu > 0) {
        s.float(id, `+${r.finishXu}`);
        s.burst('coins', id, xuPoint());
        later(520, () => sfx('coin'));
      }
      if (r.firstFinish || r.levelTitle) {
        s.burst('confetti', id);
        s.emote(id, 'heart');
        later(400, () => sfx(r.levelTitle ? 'level' : 'task'));
      }
    },
    [talkPlace, sfx, xuPoint, later],
  );

  // ───────────────────────── activities ─────────────────────────

  /** Who was led by the hand to the house as its panel opened (home/HomePanel.tsx). */
  const ledHome = useRef<string | null>(null);
  const openActivity = useCallback((id: ActivityId, from: 'hud' | 'stage' = 'stage') => {
    activityFrom.current = from;
    // led to the house by the hand: they come in too (the hand itself is let go in the dark of the door)
    ledHome.current = id === 'home' ? (stage.current?.affectionNow?.().hands ?? null) : null;
    if (id === 'fish') preloadFishPanel();
    setTownUi({ welcomed: true });
    setBuild(null);
    setGifting(null);
    setToast(null);
    setActivity(id);
  }, []);
  // somebody who would rather not talk now: walked up to, they say one cold line over their head, then why and what helps
  // (making up, when a scene for it is open now)
  turnedAwayRef.current = (placeId, why) => {
    const name = overviewRef.current.places.find((p) => p.place.id === placeId)?.place.resident ?? '';
    const voice = CAST_VOICES[placeId];
    setActivity(null);
    setBuild(null);
    setToast(null);
    const after = () => {
      if (canMend(placeId)) {
        setMending(true);
        setGifting(placeId as PlaceId);
        return;
      }
      setToast(upsetText(placeId, why, name));
      if (!canMakeUp(placeId, why)) return;
      setJournalFor(placeId);
      openActivity('love', 'stage');
    };
    const said = () => {
      stage.current?.emote(placeId as PlaceId, 'frown');
      const line = declineSay(why, Math.random(), null, placeId);
      setAffSay({ key: Date.now(), en: line.en, vi: line.vi, voice, targetId: placeId });
      window.clearTimeout(openTimer.current);
      openTimer.current = window.setTimeout(after, AFFECTION_SAY_MS);
    };
    if (!voice || flatNow.current || !stage.current?.walkTo(placeId as PlaceId, said)) after();
  };
  // Max's shop (core/town/maxDrama maxShopNow): shut, he says one cold line over his head; open with a scene waiting, it plays
  maxTalkRef.current = (placeId) => {
    const shop = maxShopNow(loadTownLife(), Date.now(), liveMaxClock());
    if (shop.kind === 'open') return false;
    setActivity(null);
    setBuild(null);
    setToast(null);
    if (shop.kind === 'play') {
      setJournalFor(maxFocus(shop.scene));
      openActivity('love', 'stage');
      return true;
    }
    const line = maxClosedLine(shop.set, talkCount.current);
    const voice = CAST_VOICES[placeId];
    const after = () => setToast(tr('Max không muốn nói chuyện với bạn lúc này.'));
    if (line && voice && !flatNow.current && stage.current?.walkTo(placeId as PlaceId, () => {
      stage.current?.emote(placeId as PlaceId, 'frown');
      setAffSay({ key: Date.now(), en: line.text, vi: line.vi, voice, targetId: placeId });
      window.clearTimeout(openTimer.current);
      openTimer.current = window.setTimeout(after, AFFECTION_SAY_MS);
    })) return true;
    after();
    return true;
  };
  /** The stage: a resident clicked (in person: maybe met in the street) or their house. */
  const onStageTalk = useCallback(
    (id: string, inPerson: boolean) => {
      // the Westbay spouse down for the day: married life with them, here
      if (id === visitor) {
        setJournalFor(id);
        openActivity('love', 'stage');
        return;
      }
      startTalk(id, false, inPerson ? 'person' : 'place');
    },
    [startTalk, visitor, openActivity],
  );
  // the house ("Nhà riêng", home/HomePanel.tsx): into its room through the dark with who is home; a guest asked round
  // tells one of their street talks there (docs/town.md §14, paid as the day's street meeting), the learner staying in
  const homeIn = useRef(false);
  const homeHooksRef = useRef<HomeHooks | null>(null);
  const homeTalk = useRef(false);
  // who the room was entered with: the spouse at the host's mark, or waiting at the visitor's mark (not in yet), a guest
  const homeCast = useRef<RoomCast>({ host: null, visitor: null, visitorIn: false });
  const homeHooks = useMemo<HomeHooks>(() => {
    // the room as it is now: who is home, what was bought (the 3D room is built from it), the wedding photo, a bed a child.
    // A spouse of the town not home yet (the game's day) waits at the visitor's mark, unseen, so the evening (or a sleep
    // till evening) brings them in through the room's open side without going out and in again (QA NEW-H2)
    const castOf = (cast: Parameters<HomeHooks['enter']>[0]) => {
      const now = Date.now();
      const room = roomCast(life, now, cast.spouse, cast.guest);
      homeCast.current = room;
      return {
        ...(room.host ? { host: room.host } : {}),
        ...(room.visitor ? { visitor: room.visitor } : {}),
        // always given (even empty): without it the room puts three passers-by in the house
        more: [...cast.kids],
        home: furnishNow(),
      };
    };
    /** The house as it is now: what was bought, the wedding photo, the children's beds, the learner's arrangement. */
    const furnishNow = (pick: HomeFurnish['pick'] = null): HomeFurnish => {
      const now = Date.now();
      return { owned: new Set(loadTownProgress().bought), married: atHome(life, now, gameHour(now)).married, kids: kidsOf(life).length, look: loadTownHome(), pick };
    };
    /**
     * At home, in home clothes: the spouse, a guest brought home (docs/town.md "Đồ hẹn hò và đồ ở nhà"); the room made at the
     * dark takes them. `own`: somebody in a scene's clothes instead.
     */
    const dress = (own: Record<string, 'date' | 'home'> = {}) => {
      const at = [homeCast.current.host, homeCast.current.visitor].filter((w): w is string => !!w);
      stage.current?.dressFor?.({ ...Object.fromEntries(at.map((w) => [w, 'home' as const])), ...own });
    };
    const enter: HomeHooks['enter'] = (cast, ready) => {
      // already in (back from a guest's talk): nothing to enter again
      if (homeIn.current) {
        ready();
        return true;
      }
      // (hand in hand: in the room as it fades in; somebody else waits unseen at the visitor's mark)
      const together = !!cast.together && !!cast.guest;
      setVisitorIn(together);
      const cast2 = castOf(cast);
      const ok = !!stage.current?.enterOwnRoom(HOME_ROOM_ID, HOME_SITE.door, 0, ready, cast2);
      if (ok) {
        dress();
        homeIn.current = true;
        homeCast.current.visitorIn = together;
      }
      return ok;
    };
    /** Who should be home has changed while the learner is in (the hour, a sleep, the anniversary): the room follows. */
    const refresh: NonNullable<HomeHooks['refresh']> = (cast) => {
      if (!homeIn.current) return;
      const c = homeCast.current;
      const how = roomFollow(c, cast.spouse);
      if (how === 'walk-in') {
        // waiting at the visitor's mark: they come in now
        c.visitorIn = true;
        setVisitorIn(true);
      } else if (how === 'again') {
        // not in the room's cast (a guest holds the visitor's mark): the room again with them at the host's (a dip),
        // a guest who is in stays in
        homeIn.current = false;
        enter({ spouse: cast.spouse, kids: cast.kids, guest: c.visitor, together: c.visitorIn }, () => {});
      }
    };
    return {
      enter,
      refresh,
      // (not on the way out: what is worn there goes with the room)
      wear: (id, outfit) => {
        if (homeIn.current) dress({ [id]: outfit });
      },
      led: () => ledHome.current,
      guestComes: () => {
        homeCast.current.visitorIn = true;
        setVisitorIn(true);
      },
      guestLeaves: () => {
        ledHome.current = null;
        homeCast.current.visitorIn = false;
        setVisitorIn(false);
      },
      stand: (itemId) => {
        // the mark by the thing where the learner put it (home/homeArrange.ts)
        const f = furnishNow();
        const at = arrange(f.owned, f.married, f.kids, f.look ?? null).uses[itemId];
        if (at) stage.current?.standInRoom?.('player', at);
      },
      // arranging the house (home/HomePanel.tsx "Sắp xếp"): the room built again as it is now, the thing picked up
      // drawn where it would go; a click on a thing of the room picks it
      redraw: (pick) => {
        stage.current?.refreshHome?.(furnishNow(pick ?? null));
      },
      onClick: (fn) => stage.current?.onHomeClick?.(fn),
      pickAt: (x, y, spots) => stage.current?.pickInHome?.(x, y, spots) ?? null,
      guest: (placeId) => {
        const why = upsetNow(placeId);
        if (why) {
          setToast(upsetText(placeId, why, overviewRef.current.places.find((p) => p.place.id === placeId)?.place.resident ?? ''));
          return;
        }
        const next = beginTalk(placeId, (talkCount.current += 1), false, true);
        if (!next) return;
        setActivity(null);
        // (the guest takes the visitor's place in the room)
        ledHome.current = null;
        homeTalk.current = true;
        setTalk(next);
        const open = () => {
          setArrived(next.key);
          setOpenTalk(next.key);
        };
        // the guest comes in: the room with them at its visitor's mark, not shown yet; then they walk in from the
        // room's open side (the episodes' neighbour who drops in) and their talk opens
        const now = Date.now();
        const family = atHome(life, now, gameHour(now));
        const came = () => {
          setVisitorIn(true);
          window.setTimeout(open, 1200);
        };
        // (a friend who dropped in is in the room already: the two just talk)
        if (homeIn.current && homeCast.current.visitor === placeId && homeCast.current.visitorIn) {
          open();
          return;
        }
        setVisitorIn(false);
        const ok = !!stage.current?.enterOwnRoom(HOME_ROOM_ID, HOME_SITE.door, 0, came, castOf({ spouse: family.spouse, kids: family.kids, guest: placeId }));
        if (ok) {
          homeIn.current = true;
          homeCast.current.visitorIn = true;
        } else open();
      },
    };
  }, [life]);
  homeHooksRef.current = homeHooks;
  /** A spot of the world reached (clicked and walked to, or E beside it): an activity's own, or a thing to use. */
  const openSpot = useCallback(
    (id: ActivitySpotId) => {
      // the house's lot, its board, the house itself (data/townHomeSite.ts HOME_THING): "Nhà của bạn"
      // carrying an order for somebody who lodges at the boarding house (their own house not built yet): the inn is
      // their door, so a click there hands it over, not the wardrobe (owner, 2026-12-12: "delivery người trong nhà
      // trọ mà tao nhấn vào thì nó là wardrobe?")
      const carrying = getCarrying();
      const to = carrying?.state === 'carrying' ? carrying.order.to : null;
      if (id === 'wardrobe' && to && overviewRef.current.places.some((p) => p.place.id === to && !p.built)) {
        startTalk(to, false, 'person');
        return;
      }
      if (id === HOME_THING) openActivity('home');
      // harbour jetty: same Câu cá panel as the lake pier (data/townWorld SEA_FISH_THING)
      else if (id === SEA_FISH_THING) openActivity('fish');
      else if (id.startsWith('thing:')) {
        if (id === BUS_THING) warmCityPage();
        setListenAt(id);
        openActivity('listen');
      } else openActivity(id as ActivityId);
    },
    [openActivity, startTalk],
  );
  // who may be asked along on the no. 9: friends from CITY_INVITE_HEARTS hearts (the partner comes along anyway)
  const partnerNow = partnerOf(life);
  const busCompanions = useMemo(
    () => overview.places.filter((p) => p.friend.hearts >= CITY_INVITE_HEARTS && p.place.id !== partnerNow).map((p) => ({ id: p.place.id, name: p.place.resident })),
    [overview.places, partnerNow],
  );
  /** Bus no. 9 sets off for Westbay (docs/town.md §20): the route's other page (TownRoute). */
  const toCity = useCallback((withId?: string) => navigate('town', { at: 'city', with: withId }), []);
  /** A "cảnh nghe" at a thing: the player sits down on it, the two who are overheard come and talk nearby. */
  const [listenSpeaking, setListenSpeaking] = useState<string | null>(null);
  // (the thing is read from this render's listenAt: ListenPanel calls this from its first effect, which runs BEFORE an
  // effect of this page could copy listenAt into a ref, so a ref held the bench of the scene before and the player was
  // sat down on that one: "ngồi ở ghế này bị teleport tới ghế khác?", 2026-11-28)
  const onListen = useCallback(
    (who: readonly string[] | null) => {
      const s = stage.current;
      if (!who) {
        setListenSpeaking(null);
        s?.endListen();
        return;
      }
      if (s && listenAt?.startsWith('thing:')) s.listenFrom(listenAt as ActivitySpotId, who.filter((id): id is PlaceId => (PLACE_IDS as readonly string[]).includes(id)));
    },
    [listenAt],
  );
  /** Today's get-together (the day's list): its scene opens. */
  const openEvent = useCallback(
    (eventId: string) => {
      setListenAt('event:' + eventId);
      openActivity('listen', 'hud');
    },
    [openActivity],
  );
  const openStory = useCallback(
    (id: string) => {
      setListenAt('season:' + id);
      openActivity('season', 'hud');
    },
    [openActivity],
  );
  const closeActivity = useCallback(() => {
    setActivity(null);
    setJournalFor(null);
    // out of the house through the dark (it was entered by its panel)
    if (homeIn.current) {
      homeIn.current = false;
      stage.current?.endTalk();
    }
    // a panel opened from the address (?activity=farm) must not reopen on a reload
    if (parseHash(window.location.hash).params.activity || parseHash(window.location.hash).params.listen) {
      try {
        window.history.replaceState(window.history.state, '', hrefFor('town'));
      } catch {
        // history unavailable: harmless, the panel only reopens on a reload
      }
    }
    if (activityFrom.current === 'hud') focusOnceClosed(() => stage.current?.box()?.querySelector<HTMLButtonElement>('.town-play button'));
    else stage.current?.focus();
  }, []);
  /** From the HUD's menu: walk there, then open it (at once when there is no way there). */
  const goActivity = useCallback(
    (id: ActivityId) => {
      setJournalFor(null);
      // đã đứng chỗ câu (bến hồ, cầu cảng, ván cầu): mở bảng tại chỗ, không kéo đi chỗ khác
      if (id === 'fish') {
        const me = stage.current?.mapSnapshot()?.player;
        if (me) {
          const sea = TOWN_WORLD.activities?.[SEA_FISH_THING];
          const lake = TOWN_WORLD.activities?.fish;
          const atSea = onDeck(TOWN_WORLD, me.x, me.y) || (sea != null && Math.hypot(sea.stand.x + 0.5 - me.x, sea.stand.y + 0.5 - me.y) < 0.8);
          const atLake = lake != null && Math.hypot(lake.stand.x + 0.5 - me.x, lake.stand.y + 0.5 - me.y) < 0.8;
          if (atSea || atLake) {
            openActivity('fish', 'hud');
            return;
          }
        }
      }
      // the gift shop and the Sổ tay have no spot in the world: they open where the player is
      if (!hasSpot(id) || !stage.current?.walkToActivity(id, () => openActivity(id, 'hud'))) openActivity(id, 'hud');
    },
    [openActivity],
  );
  /** "Nhờ việc": to the resident, then their request opens. */
  const goRequest = (id: PlaceId) => {
    setRequestFor(id);
    if (!stage.current?.walkTo(id, () => openActivity('request', 'hud'))) openActivity('request', 'hud');
  };
  /** Open the Sổ tay at a resident: from a conversation, the talk ends first (its answered lines are saved). */
  const journalFromTalk = useCallback(
    (placeId: string) => {
      endTalk();
      setJournalFor(placeId);
      openActivity('journal', 'hud');
    },
    [endTalk, openActivity],
  );
  const onReward = useCallback(
    (r: { label: string; xu?: number }) => {
      setToast(r.label);
      if (r.xu && r.xu > 0) {
        stage.current?.float('player', `+${r.xu}`);
        stage.current?.burst('coins', 'player', xuPoint());
        later(520, () => sfx('coin'));
      } else sfx('right');
    },
    [xuPoint, later, sfx],
  );

  /** A gift was given (the sheet, a result card): the resident shows how they take it, the points rise over them. */
  const onGiven = useCallback(
    (r: Extract<TownGiftGive, { ok: true }>, view: GiftReactionView, placeId: string) => {
      const s = stage.current;
      const id = placeId as PlaceId;
      if (!s) return;
      s.emote(id, view.emote);
      if (r.taste !== 'dislikes') s.act(id, 'yes');
      if (r.points !== 0) s.float(id, r.points > 0 ? `+${r.points}` : `${r.points}`);
      if (r.taste === 'loves') later(200, () => stage.current?.burst('sparkle', id));
      sfx(r.taste === 'dislikes' ? 'wrong' : r.taste === 'loves' ? 'first' : 'right');
      setToast(view.title + (r.points !== 0 ? ` ${pointsText(r.points)}.` : ''));
    },
    [later, sfx],
  );
  const closeGift = useCallback(() => {
    setGifting(null);
    setMending(false);
    stage.current?.focus();
  }, []);
  const giftToShop = useCallback(() => {
    setGifting(null);
    openActivity('gifts', 'hud');
  }, [openActivity]);

  /** The fishing panel's phase, shown in the world (the player at the end of the pier). */
  const onFish = useCallback((phase: FishStagePhase | null, tier: string | null) => stage.current?.fishing(phase, tier), []);

  /** A new achievement, a town project done, an egg given (activities/album/Celebrations.tsx shows the words). */
  const onCelebrate = useCallback(
    (c: TownCelebration) => {
      stage.current?.burst('confetti', 'player');
      later(250, () => sfx(c.kind === 'egg' ? 'task' : 'level'));
    },
    [later, sfx],
  );

  // ───────────────────────── building ─────────────────────────

  const openBuild = useCallback((wanted: string | null) => {
    setTownUi({ welcomed: true });
    setActivity(null);
    setBuild({ wanted });
  }, []);
  const closeBuild = useCallback(() => {
    setBuild(null);
    focusOnceClosed(() => buildBtnRef.current);
  }, []);

  // ───────────────────────── the map ─────────────────────────

  /** "Bản đồ" is open ('leaving': it dissolves while a warp dips the town to dark). */
  const [map, setMap] = useState<'open' | 'leaving' | null>(null);
  /** The stage as it was when the map opened (the camera's turn, where the player stands). */
  const [mapStart, setMapStart] = useState<MapSnapshot | null>(null);
  /** Where focus goes back to when the map closes: the HUD's button when it was opened from there. */
  const mapTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(mapTimer.current), []);
  // cinema: the panels go, the camera is free high over the city (Esc or the button brings them back)
  const [cinema, setCinema] = useState(false);
  const openMap = useCallback(
    () => {
      // (under cinema nothing but the picture is drawn: the map would open unseen and hold the town still)
      if (flat || !townReady || cinema) return;
      // in a conversation the map waits; a talk still being walked to is given up
      if (talk && arrived === talk.key) return;
      if (talk) {
        stage.current?.endTalk();
        dropTalk();
      }
      setTownUi({ welcomed: true });
      setBuild(null);
      setActivity(null);
      setToast(null);
      setMapStart(stage.current?.mapSnapshot() ?? null);
      setMap('open');
    },
    [flat, townReady, cinema, talk, arrived, dropTalk],
  );
  const closeMap = useCallback(() => {
    window.clearTimeout(mapTimer.current);
    setMap(null);
    stage.current?.focus();
  }, []);
  /** "Đi tới": the map closes and the player walks there; "Đến ngay": the map dissolves as the town dips to dark. */
  const travel = useCallback((target: TravelTarget, mode: TravelMode) => {
    const s = stage.current;
    if (!s) return;
    window.clearTimeout(mapTimer.current);
    // sent to an activity's spot: its panel opens on arrival (as from the HUD's menu)
    const then = target.kind === 'activity' ? () => openSpot(target.id) : undefined;
    const warped = mode === 'warp' && s.travelTo(target, 'warp', then);
    if (!warped) s.travelTo(target, 'walk', then);
    if (warped && !prefersReducedMotion()) {
      setMap('leaving');
      mapTimer.current = window.setTimeout(() => setMap(null), 320);
    } else setMap(null);
    s.focus();
  }, [openSpot]);
  // M opens the map (and closes it: the map's own keys)
  const mapKey = useRef(openMap);
  useEffect(() => {
    mapKey.current = openMap;
  }, [openMap]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'KeyM' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const t = e.target instanceof HTMLElement ? e.target : null;
      // (./stageKeys: a greeting's bubble or an order's card is not a sheet)
      if (isTypingTarget(t) || blockingOpen()) return;
      e.preventDefault();
      mapKey.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const onBuy = useCallback(
    (id: string) => {
      const r = buyTownItem(id);
      if (!r.ok) return;
      // the stage hears of it before the new state arrives, so the thing can pop out of the ground
      const wait = stage.current?.celebrate(id) ?? 0;
      sfx('build');
      later(wait * 1000, () => sfx('pop'));
      const place = overview.places.find((p) => p.place.id === id)?.place;
      // said when it is there to see, not while the dust is still rising
      const said = place ? tl`Đã xây ${place.name}. ${place.resident} vừa dọn tới!` : tl`Đã thêm ${r.item.name} cho thị trấn.`;
      later(wait * 1000, () => setToast(said));
      if (narrowStage()) setBuild(null);
      else setBuild((b) => (b ? { wanted: null } : b));
    },
    [overview.places, sfx, later],
  );


  // ───────────────────────── today in the town (docs/town.md §19) ─────────────────────────

  const [todayIs] = useState(() => townToday());
  const day = useMemo(() => {
    const ev = todayIs.event;
    const host = ev ? overview.places.find((q) => q.place.id === ev.host) : undefined;
    return {
      weather: WEATHER_NAME[todayIs.weather],
      event: ev ? { id: ev.id, name: ev.name, blurb: ev.blurb } : null,
      needs: ev && host && !host.built ? host.place.name : null,
      done: !!ev && scenesHeard(progressNow, todayIs.day).some((id) => id.startsWith(`ev-${ev.id}-`)),
    };
  }, [todayIs, overview.places, progressNow]);

  // ───────────────────────── what the one button at the bottom offers ─────────────────────────

  const nearPlace = near && near.kind !== 'activity' ? overview.places.find((p) => p.place.id === near.placeId) : undefined;
  // beside somebody with no episode: street chat label; an episode waiting keeps "Tập N" (they stand at that door)
  const nearShown = nearPlace && nearStreet && !nearPlace.episode ? { ...nearPlace, episode: null } : nearPlace;
  const nearActivity = near?.kind === 'activity' ? ACTIVITIES.find((a) => a.id === near.id) : undefined;
  // harbour jetty shares the fish panel (SEA_FISH_THING), not a listen bench
  const nearSeaFish = near?.kind === 'activity' && near.id === SEA_FISH_THING;
  // warm the fish chunk while the prompt is up so "Đang mở…" is not waiting on a cold import
  useEffect(() => {
    if (nearSeaFish || nearActivity?.id === 'fish') preloadFishPanel();
  }, [nearSeaFish, nearActivity?.id]);
  // a bench, the radio (data/townWorld WORLD_THINGS): "Ngồi xuống nghe", "Nghe radio"
  const nearThing = near?.kind === 'activity' && !nearSeaFish ? thingPrompt(near.id) : null;
  // phone: keep "Tới gặp …" so the stage walks there (hard to steer by thumb); desktop: walk yourself (owner 2026-12-01)
  const phonePrompt = narrowStage();
  const prompt: { icon: typeof Hammer; text: string; build: boolean; id: string; activity?: ActivityId; person?: boolean; spot?: ActivitySpotId } | null = nearActivity
    ? { icon: Sparkles, text: nearActivity.name, build: false, id: nearActivity.id, activity: nearActivity.id }
    : nearSeaFish
      ? { icon: Sparkles, text: 'Câu cá', build: false, id: SEA_FISH_THING, activity: 'fish' }
      : near?.kind === 'activity' && near.id === HOME_THING && homeOwned
      ? { icon: Home, text: 'Vào nhà', build: false, id: near.id, spot: near.id }
      : nearThing && near?.kind === 'activity'
      ? { icon: Ear, text: nearThing, build: false, id: near.id, spot: near.id }
      : near?.kind === 'resident' && near.placeId === visitor
        ? { icon: Heart, text: tl`Gặp ${cityPerson(visitor)?.name ?? ''}`, build: false, id: visitor, activity: 'love' as ActivityId }
      : near?.kind === 'resident' && nearPlace
        ? { icon: MessageCircle, text: talkPrompt(nearShown ?? nearPlace, true), build: false, id: nearPlace.place.id, person: true }
        : near?.kind === 'lot' && nearPlace && !nearPlace.built
          ? { icon: Hammer, text: tl`Xây ${nearPlace.place.name} · ${xu(nearPlace.cost)}`, build: true, id: nearPlace.place.id }
          : phonePrompt && lead
            ? { icon: Footprints, text: talkPrompt(lead, false), build: false, id: lead.place.id, person: false }
            : null;
  const promptId = prompt?.id;
  const promptBuilds = prompt?.build ?? false;
  const promptActivity = prompt?.activity ?? null;
  const promptPerson = prompt?.person ?? false;
  const promptSpot = prompt?.spot ?? null;
  const runPrompt = useCallback(() => {
    if (!promptId) return;
    if (promptSpot) openSpot(promptSpot);
    else if (promptActivity) openActivity(promptActivity);
    else if (promptBuilds) openBuild(promptId);
    else goTalk(promptId, false, promptPerson ? 'person' : 'place');
  }, [promptId, promptBuilds, promptActivity, promptPerson, promptSpot, openActivity, openSpot, openBuild, goTalk]);
  const onIdleAct = useCallback(() => {
    if (lead) goTalk(lead.place.id);
  }, [lead, goTalk]);

  const hasPlayed = overview.totals.understood > 0 || overview.playedToday || overview.earned > 0;
  // Until the town's first frame is drawn it is on hold: no conversation or build panel over an empty sky (a link to
  // one opens once it is there), no input; the stage shows its own "Đang dựng thị trấn…".
  const shownTalk = townReady && talk && openTalk === talk.key ? talk : null;
  useEffect(() => {
    panelUp.current = !!shownTalk;
    flatNow.current = flat;
  });
  const shownBuild = townReady && !talk ? build : null;
  const shownActivity = townReady && !talk && !build ? activity : null;
  // whatever the way in (the menu, its card, another panel, a link, its spot in the world): no dot, no card, open for good
  useEffect(() => {
    if (shownActivity) notePlayUsed(shownActivity);
  }, [shownActivity]);
  // the vehicle's radio (scenes/rideRadio.ts): its panel stays at the side while the learner drives on; off the vehicle,
  // the radio goes off with it
  const radioOnTheMove = shownActivity === 'listen' && listensOnTheMove(listenAt);
  useRadioOffWhenParked(stage, radioOnTheMove, closeActivity);
  // rain/thunder out for the whole talk or listen (not only while a line is sounding)
  const listening = !!shownTalk || shownActivity === 'listen' || shownActivity === 'season' || shownActivity === 'case' || shownActivity === 'cafe';
  useEffect(() => {
    holdWeatherSound(listening);
    return () => holdWeatherSound(false);
  }, [listening]);
  // and no passer-by's voice (a keeper's shout, a greeting) over it, from the moment the talk is opened (core/ambientSpeech.ts)
  const sceneOpen = listening || !!talk;
  useEffect(() => {
    setListeningScene(sceneOpen);
    return () => setListeningScene(false);
  }, [sceneOpen]);
  // screen stays on the whole time the town is open (walking, talking, quiet — same as other games)
  useWakeLock(townReady || flat);
  const shownGift = townReady && !talk && !build && !activity && !map ? gifting : null;
  // Leo's first words are about walking up to people: not on the page without the world
  const showWelcome = townReady && !flat && !ui.welcomed && !hasPlayed && !talk && !build && !activity && !map;
  const stageBox = useCallback(() => stage.current?.box() ?? null, []);
  const fullStage = useFullStage(stageBox);
  useEffect(() => {
    if (!cinema) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCinema(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cinema]);
  // a phone: a conversation makes the stage as tall as the screen between its bars (town.css .is-talking) and brings
  // it up under the top bar, so the room or the two in town get a real strip above the panel, not a sliver
  // (an activity or a build sheet too: its last row must not end up behind the tab bar)
  const talkShownKey: string | number | null = shownTalk?.key ?? (radioOnTheMove ? null : shownActivity ? 'act:' + shownActivity : shownBuild ? 'build' : null);
  useEffect(() => {
    if (talkShownKey === null || fullStage.full) return;
    let narrow = false;
    try {
      narrow = window.matchMedia('(max-width: 720px)').matches;
    } catch {
      return;
    }
    if (!narrow) return;
    // (at once: the panel takes the focus as it opens, which would stop a smooth scroll half way)
    const id = requestAnimationFrame(() => stage.current?.box()?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(id);
  }, [talkShownKey, fullStage.full]);
  // (the card that ends a delivery has its own main button: the town's waits behind it)
  const deliveryEnded = !!carried && carried.state !== 'carrying';
  const showPrompt = townReady && !talk && !build && !activity && !map && !gifting && !!prompt && !deliveryEnded;
  // "Tặng quà" beside the main button, standing next to a resident with a gift in hand (one a day each)
  const nearResident = near?.kind === 'resident' ? near.placeId : null;
  const giftState = useGiftState(nearResident);
  const canGiftNear = giftState === 'ready';
  // a gift in hand beside a resident: offered on its own (the prompt may be for something else right here)
  const giftHintOk = townReady && !talk && !build && !activity && !map && !gifting && !!nearResident && giftState === 'none' && near?.kind === 'resident';
  const giftNearOk = townReady && !(nearResident === MAX && maxShopNow(life, Date.now(), liveMaxClock()).kind === 'closed') && !talk && !build && !activity && !map && !gifting && !!nearResident && canGiftNear && near?.kind === 'resident';
  // beside somebody this character can court (or the spouse): "Hẹn hò" opens their page (docs/town.md §15)
  const canLoveNear = playMenu.shown.includes('love') && !!nearResident && !!profile && townRomanceSteps(nearResident).length > 0;
  // "Thân mật" (./affection): beside the partner, or with a child walking along: a wheel of hugs and kisses (Q)
  const partnerIds = profile ? relationsOf(life, minute).active.map((u) => u.who) : [];
  const partnerNear = usePartnerNear(stage, partnerIds, townReady && !flat && !talk);
  // the partners still cross with the learner (a quarrel, a cold day, texts): near the learner they keep a light sulk on
  // the stage until they make up (three/scene/engine3d.ts updateSulks)
  const partnerKey = partnerIds.join(',');
  useEffect(() => {
    if (!townReady || flat) return;
    const feed = () => {
      const m: Record<string, DeclineWhy> = {};
      for (const id of partnerKey ? partnerKey.split(',') : []) {
        const why = upsetNow(id);
        if (why) m[id] = why;
      }
      stage.current?.setUpset?.(m);
    };
    feed();
    const t = window.setInterval(feed, 4000);
    return () => window.clearInterval(t);
  }, [townReady, flat, partnerKey, life, minute]);
  const affPeople = profile ? affectionPeople(life, partnerNear, overview.places.find((p) => p.place.id === partnerNear)?.place.resident ?? cityPerson(partnerNear ?? '')?.name ?? '', kids, minute) : [];
  // nothing hides or holds the town: what comes by itself, or by a key of the page, may (under cinema it would be unseen)
  const streetFree = townReady && !flat && !talk && !build && !activity && !map && !gifting && !showWelcome && !cinema;
  const canAffect = streetFree && affPeople.length > 0;
  const [wheel, setWheel] = useState(false);
  const keyPrefs = useShortcutPrefs(); // the "Chơi" menu's key (F unless changed in Cài đặt → Phím tắt)
  const wheelOpen = wheel && canAffect;
  const toggleWheel = useCallback(() => setWheel((w) => !w), []);
  const closeWheel = useCallback(() => {
    setWheel(false);
    stage.current?.focus();
  }, []);
  useAffectionKey(canAffect, toggleWheel);
  // what has just opened in "Chơi" (PlayTour): one card a visit, in free play only, a moment after things settle, not
  // while the player stands beside somebody or something; the main button waits while it is up (one main button on the
  // screen: on a phone that is the button to the one suggested, up nearly all the time)
  const [tourNow, setTourNow] = useState<PlayTile | null>(null);
  const tourDone = useRef(false);
  // on a phone every line of text above the town costs a row of the town
  const [narrow] = useState(narrowStage);
  // (cards come one at a time: the tour waits while a celebration's card is up; under cinema neither it nor the toast
  // naming what has just risen would be seen)
  const cheerPaused = !townReady || !!shownActivity || (narrow && !!shownTalk);
  const cheerUp = useTownCelebrations().length > 0 && !cheerPaused;
  const tourFree = townReady && !talk && !build && !activity && !map && !gifting && !showWelcome && !cinema && !deliveryEnded && !wheelOpen && !cheerUp;
  const tourNext = playMenu.tour;
  const besideSomething = !!near;
  useEffect(() => {
    if (!tourFree || tourDone.current || !tourNext || besideSomething) return;
    // (nor beside a vehicle or on one: on a phone the ride's buttons sit in the card's row, and they wait while it is
    // up; 1.5 s of calm first)
    let calm = 0;
    const t = window.setInterval(() => {
      const ride = stage.current?.rideState();
      calm = ride?.near || ride?.riding ? 0 : calm + 1;
      if (calm < 3) return;
      window.clearInterval(t);
      tourDone.current = true;
      setTourNow(tourNext);
    }, 500);
    return () => window.clearInterval(t);
  }, [tourFree, tourNext, besideSomething]);
  const shownTour = tourFree && tourNow && tourNow === tourNext ? tourNow : null;
  // the town grows with the xu earned (docs/town.md §49): a step reached comes up out of the ground when nothing else is
  // on the screen, then a toast names it (the village also tells of Westbay's new districts once the bus goes there)
  const stationBuilt = overview.places.some((p) => p.place.id === 'station' && p.built);
  const onGrown = useCallback(
    (line: string, wait: number) => {
      if (wait > 0) {
        sfx('build');
        later(wait * 1000, () => sfx('pop'));
      }
      later(wait * 1000, () => setToast(line));
    },
    [sfx, later],
  );
  const growth = useTownGrow('town', overview.earned, tourFree && !shownTour, stage, onGrown, stationBuilt);
  const stageState = useMemo(() => ({ ...state, grown: growth.grown, risen: growth.risen }), [state, growth.grown, growth.risen]);
  // a card at the bottom (Leo's welcome, a tour, how a delivery ended): the ride's buttons, its radio and a keeper's
  // shout wait (they would sit on the card's buttons on a phone); nothing at the bottom ever covers a card
  const bottomCard = showWelcome || !!shownTour || deliveryEnded;
  const menuHidden = useMemo(() => ACTIVITIES.filter((a) => isPlayTile(a.id) && !playMenu.shown.includes(a.id)).map((a) => a.id), [playMenu.shown]);
  // Nhắn tin's signs and the partner who texts first (docs/chat.md §10, §12): the text is written when it comes due while
  // the learner is here (one request), a toast says so, and a dot stays on "Chơi" / Nhắn tin until it is read
  const aiReady = useAiStatus().configured;
  const chatOn = aiReady && playMenu.shown.includes('chat');
  const chatPings = useChatPings(progressNow, life, chatOn);
  usePartnerTextRunner(
    progressNow,
    life,
    chatOn && townReady,
    useCallback((who: string, text: string) => {
      const first = text.length > 60 ? `${text.slice(0, 57).trimEnd()}…` : text;
      setToast(tl`${chatName(who)} nhắn: “${first}” · Chơi → Nhắn tin`);
    }, []),
  );
  const pinged = useMemo(() => {
    if (!anyPing(chatPings)) return undefined;
    const names = [...new Set([...chatPings.unread, ...chatPings.due])].map(chatName).filter(Boolean);
    return { chat: tl`${names.join(', ')} nhắn cho bạn` };
  }, [chatPings]);
  // a close friend drops in at the learner's house today (core/town/home visitorToday): said once a day on this browser
  const dropFree = townReady && !talk && !build && !activity && !map && !gifting && !showWelcome && !cinema && !toast;
  useEffect(() => {
    const now = Date.now();
    if (!dropFree || getTownUi().visitTold === townDay(now)) return;
    const visit = dropIn(progressNow, life, now);
    if (!visit) return;
    const id = window.setTimeout(() => {
      setTownUi({ visitTold: townDay(Date.now()) });
      setToast(tl`Hôm nay ${overviewRef.current.places.find((p) => p.place.id === visit.placeId)?.place.resident ?? ''} ghé nhà bạn chơi. Về nhà là gặp.`);
    }, 2500);
    return () => window.clearTimeout(id);
  }, [dropFree, progressNow, life]);
  // the ones dated at the same time stop the learner in the street (romance/useAmbush)
  useAmbush(
    life,
    stage,
    streetFree && !carried && !wheelOpen && !affSay,
    useCallback(
      (who: string) => {
        sfx('wrong');
        setJournalFor(ambushFocus(who));
        openActivity('love', 'stage');
      },
      [openActivity, sfx],
    ),
  );
  // a resident greets the player who stops beside them, in free play only (friends/useGreeting)
  const greetFree = streetFree && ui.greet && ui.sound;
  const greet = useGreeting(near, greetFree, useCallback((id: PlaceId) => {
    stage.current?.act(id, 'wave');
    if (isGlad(moodNow(id))) stage.current?.emote(id, 'heart');
  }, []));
  // Max's drama: the scenes that come to the learner in the street (romance/useMaxDrama)
  useMaxDrama(
    life,
    stage,
    streetFree && !carried && !wheelOpen && !affSay,
    near?.kind === 'resident' && near.placeId === 'cinema',
    useCallback(
      (key, late, other) => {
        sfx('wrong');
        setJournalFor(maxFocus(key, late, other));
        openActivity('love', 'stage');
      },
      [openActivity, sfx],
    ),
  );
  const greetSpeaking = greet.greeting && greet.sounding ? greet.greeting.placeId : null;
  const insets = useStageInsets(stageBox, `${shownTalk?.key ?? '-'}|${shownBuild ? 'b' : shownActivity ? 'a' + shownActivity : '-'}|${fullStage.full ? 'f' : '-'}|${showPrompt ? 'p' : '-'}|${showWelcome ? 'w' : shownTour ? 't' : '-'}|${shownGift ?? '-'}|${townReady ? 'r' : '-'}|${flat ? 'flat' : '3d'}`);
  const talkView = talk ? overview.places.find((p) => p.place.id === talk.place.id) : undefined;
  // met in the street: what you see of them there, and what they say before you part (docs/town.md §14)
  const streetKey = shownTalk?.kind === 'quick' && shownTalk.street ? shownTalk.key : null;
  const streetView = useMemo(() => {
    if (streetKey === null || !talkView) return null;
    return streetTalkView(talkView, overview.places, (fact) => knowsFact(progressNow, fact) && !pastFact(loadTownLife(), fact, Date.now()), Date.now(), streetKey);
    // the scene is drawn once per meeting: not again when the hearts move during it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streetKey]);
  // the panel names where the talk happens ("Grace · Nhà trọ" while she lodges there, "Ben · Quảng trường" at his stall)
  const shownPlace = shownTalk?.place;
  const panelPlace = useMemo(() => {
    if (!talk || !shownPlace) return undefined;
    const setting = talkSetting(talk, overview.places);
    if (setting.kind === 'here') return { ...shownPlace, name: 'Gặp trên đường' };
    const at = setting.kind === 'inside' ? setting.room : setting.at;
    if (at === shownPlace.id) return shownPlace;
    const name = at === 'inn' ? 'Nhà trọ' : (overview.places.find((p) => p.place.id === at)?.place.name ?? shownPlace.name);
    return { ...shownPlace, name };
  }, [talk, shownPlace, overview.places]);

  const playKeyName = townPlayKeyOf(keyPrefs)?.toUpperCase();
  return (
    <div className="stack-lg page-browse town-page">
      <PageHeader
        title="Thị trấn"
        subtitle={narrow ? undefined : 'Nghe người dân nói, hiểu là có xu để xây thêm thị trấn.'}
        help={
          <ShortcutsHelp
            shared={['replay', 'slow', 'skip']}
            labels={SKIP_AFTER_ANSWER}
            aliases={false}
            items={[
              ...(flat
                ? []
                : [
                    { keys: ['← ↑ ↓ →'], text: 'Đi quanh thị trấn (W A S D cũng được)' },
                    { keys: ['Shift'], text: 'Giữ khi đi để chạy' },
                    { keys: ['E'], text: 'Bắt chuyện, hoặc mở trò chơi ở chỗ đang đứng (Enter cũng được)' },
                  ]),
              { keys: ['1–3'], text: 'Chọn nghĩa của câu, hoặc ý chính của cả đoạn' },
              { keys: ['Enter'], text: 'Câu tiếp (sau khi trả lời; Enter ở ô gõ vẫn gửi)' },
              ...(flat ? [] : [{ keys: ['M'], text: 'Mở / đóng bản đồ cả thị trấn' }]),
              ...(playKeyName ? [{ keys: [playKeyName], text: 'Mở menu Chơi' }] : []),
              ...(flat
                ? []
                : [
                    { keys: ['Q'], text: 'Thân mật: ôm, hôn, nắm tay người thương hoặc con (khi đứng cạnh)' },
                    { keys: ['Ctrl', 'Lăn chuột'], text: 'Phóng to, thu nhỏ (đã bấm vào thị trấn thì chỉ cần lăn chuột)' },
                    { keys: ['Chuột trái', 'Kéo'], text: 'Xoay góc nhìn (nút giữa / phải cũng được; click một cái vẫn đi)' },
                  ]),
              { keys: ['Esc'], text: 'Rời cuộc trò chuyện, đóng bảng xây, bảng trò chơi, bản đồ' },
            ]}
          />
        }
      />

      <TownStage3D
        softCheck={softCheckFor(stageMode, 'town')}
        world={townWorld}
        flat={flat}
        ref={stage}
        state={stageState}
        onTalk={onStageTalk}
        onTalkCancel={dropTalk}
        onLot={openBuild}
        onNear={onNear}
        onIdleAct={onIdleAct}
        onActivity={openSpot}
        onReady={onStageReady}
        onFail={onStageFail}
        speaking={shownTalk ? speaking : shownActivity === 'listen' ? listenSpeaking : greetSpeaking}
        visitorIn={visitorIn}
        inset={insets.panel}
        safe={insets.safe}
        hint={!talk && lead ? (lead.place.id as PlaceId) : null}
        guide={!talk && !build && !activity ? questTarget : null}
        full={fullStage.full}
        cinema={cinema}
        paused={stageHeld({ ready: townReady, talk: !!talk && arrived === talk.key, map: !!map, panel: shownActivity ? { listen: shownActivity === 'listen', focus: listenAt } : null })}
        lotLabels={lotLabels}
        startAt={startAt}
        startSpot={startSpot}
        className={[shownTalk ? 'is-talking' : shownBuild || shownActivity ? 'is-building' : '', fullStage.full ? 'is-full' : ''].filter(Boolean).join(' ') || undefined}
        label={flat ? 'Thị trấn' : 'Thị trấn nhìn từ trên cao. Dùng danh sách nút ngay sau đây để tới gặp từng người hoặc xây từng nơi.'}
      >
        {flat ? (
          !talk && !build && !activity && <FlatTown places={overview.places} suggested={suggested?.place.id ?? null} offer={stageMode === 'offer' && !failed} onTalk={goTalk} />
        ) : (
          <ul className="town-actions" aria-label="Việc làm được trong thị trấn">
            {overview.places.map((p) => (
              <li key={p.place.id}>
                <button type="button" className="town-action" onClick={() => goTalk(p.place.id)} disabled={!!talk || !townReady}>
                  {talkLabel(p)}
                </button>
                {!p.built && (
                  <button type="button" className="town-action" onClick={() => openBuild(p.place.id)} disabled={!!talk || !townReady}>
                    {lotLabel(p)}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {/* the quest followed and the order carried: one column under the HUD's top row, never on each other */}
        <div className="town-topleft">
          {!flat && townReady && !talk && !build && !activity && !map && !showWelcome && (
            <QuestTracker
              quests={quests}
              current={quest}
              stage={stage}
              deadline={quest?.id === 'job:carry' && carried?.state === 'carrying' ? carried.until : null}
              onPick={(q) => {
                setQuestPick(q.id);
                // the day's games: to Emma's door first when it is somewhere to go, then the game's panel
                const game = q.id === 'job:cafe' ? 'cafe' : q.id === 'job:delivery' || q.id === 'job:carry' ? 'delivery' : q.id === 'job:case' ? 'case' : null;
                if (game) {
                  if (!q.target || !stage.current?.travelTo(q.target, 'walk', () => openActivity(game, 'hud'))) openActivity(game, 'hud');
                  return;
                }
                if (q.id.startsWith('request:') && q.target?.kind === 'resident') {
                  goRequest(q.target.id);
                  return;
                }
                if (q.id.startsWith('relisten:') && q.target?.kind === 'resident') {
                  // a re-listen: to the resident, then that re-listen opens (talking to them would start the next episode)
                  const id = q.target.id;
                  if (!stage.current?.walkTo(id, () => goTalk(id, false, 'place', true))) goTalk(id, false, 'place', true);
                } else if (q.id.startsWith('season:') && townStory && q.target?.kind === 'resident') {
                  const id = townStory.id;
                  void stage.current?.walkTo(q.target.id, () => openStory(id));
                } else if (q.target?.kind === 'resident') {
                  // walk only: talk when you are beside them (no "Đến ngay" / auto-open from afar)
                  void stage.current?.walkTo(q.target.id);
                }
              }}
            />
          )}
          {carried && carried.state === 'carrying' && !talk && !shownActivity && (
            <Suspense fallback={null}>
              <DeliveryChip onOpen={(id) => openActivity(id, 'hud')} />
            </Suspense>
          )}
        </div>
        {!flat && townReady && !talk && !build && !activity && !map && !bottomCard && !cinema && <RideButton stage={stage} />}
        {!flat && townReady && !talk && !build && !activity && !map && !bottomCard && <CarRadio stage={stage} onOpen={() => { setListenAt(CAR_RADIO); openActivity('listen', 'hud'); }} />}
        <TownHud
          overview={overview}
          sound={ui.sound}
          onBuild={() => (build ? closeBuild() : townReady && openBuild(null))}
          buildOpen={!!shownBuild}
          onPlay={(id) => {
            if (townReady && !talk) goActivity(id);
          }}
          playOpen={shownActivity}
          hidden={menuHidden}
          fresh={playMenu.fresh}
          pinged={pinged}
          waiting={playMenu.waiting}
          playKey={townReady && !talk && !build && !activity && !map && !gifting && !showWelcome && !wheelOpen ? townPlayKeyOf(keyPrefs) : null}
          xuRef={xuRef}
          buildRef={buildBtnRef}
          full={fullStage.full}
          onFull={fullStage.toggle}
          onCinema={flat ? undefined : () => setCinema(true)}
          today={day}
          onEvent={(id) => {
            if (townReady && !talk) openEvent(id);
          }}
          story={townStory && townReady && !talk ? { text: townStory.text, onGo: () => openStory(townStory.id) } : undefined}
          requests={
            flat && !talk
              ? quests.flatMap((q) => {
                  const at = q.id.startsWith('request:') && q.target?.kind === 'resident' ? q.target.id : null;
                  return at ? [{ id: q.id, text: q.title, onGo: () => goRequest(at) }] : [];
                })
              : undefined
          }
          onBus={
            overview.places.some((p) => p.place.id === 'station' && p.built)
              ? () => {
                  if (!townReady || talk) return;
                  if (!stage.current?.walkToActivity(BUS_THING, () => openSpot(BUS_THING))) openSpot(BUS_THING);
                }
              : undefined
          }
        />
        {cinema && (
          <button type="button" className="town-pill town-hud-btn town-cinema-exit" onClick={() => setCinema(false)} aria-keyshortcuts="Escape" title="Esc">
            <Icon icon={X} size={17} />
            <span className="town-hud-label">Thoát cinema</span>
          </button>
        )}

        {showWelcome && (
          <div className="town-welcome" role="note">
            <Portrait placeId="square" size={44} />
            <p className="town-welcome-text">
              <span className="town-welcome-name">Leo</span>
              Chào bạn! Cứ lại gần ai đó, nghe họ nói một câu rồi chọn nghĩa. Hiểu là có xu, có xu thì xây thêm nhà cho thị trấn.
            </p>
            <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => setTownUi({ welcomed: true })} aria-label="Đóng lời chào">
              <Icon icon={X} size={16} />
            </button>
          </div>
        )}

        {shownTour && (
          <PlayTour
            id={shownTour}
            onTry={() => {
              setTourNow(null);
              goActivity(shownTour);
            }}
            onLater={() => {
              setTourNow(null);
              stage.current?.focus();
            }}
          />
        )}

        {((showPrompt && prompt) || canAffect || giftNearOk || giftHintOk) && !wheelOpen && !shownTour && (
          <div className="town-prompt">
            {showPrompt && prompt && (
              <button type="button" className="btn btn-primary btn-lg" onClick={runPrompt} aria-keyshortcuts={flat ? undefined : 'E'}>
                {prompt.person && hasFace(prompt.id) ? <Portrait placeId={prompt.id as PlaceId} size={42} shape="card" /> : <Icon icon={prompt.icon} size={20} />}
                <span className="town-prompt-text">{prompt.text}</span>
                {!flat && <kbd className="game-key" aria-hidden="true">E</kbd>}
              </button>
            )}
            {showPrompt && prompt && nearResident && canLoveNear && nearResident !== visitor && near?.kind === 'resident' && prompt.id === nearResident && (
              <button
                type="button"
                className="btn btn-lg town-prompt-gift"
                onClick={() => {
                  setJournalFor(nearResident);
                  openActivity('love', 'hud');
                }}
                aria-label={tl`Hẹn hò với ${overview.places.find((p) => p.place.id === nearResident)?.place.resident ?? ''}`}
              >
                <Icon icon={Heart} size={18} />
                <span className="town-prompt-gift-label">{isFamily(life, nearResident, minute) ? 'Gia đình' : 'Hẹn hò'}</span>
              </button>
            )}
            {giftNearOk && (
              <button type="button" className="btn btn-lg town-prompt-gift" onClick={() => {
                setMending(false);
                setGifting(nearResident);
              }} aria-label={tl`Tặng quà cho ${overview.places.find((p) => p.place.id === nearResident)?.place.resident ?? ''}`}>
                <Icon icon={Gift} size={18} />
                <span className="town-prompt-gift-label">Tặng quà</span>
              </button>
            )}
            {giftHintOk && nearResident && giftState === 'none' && near?.kind === 'resident' && (
              <span className="town-prompt-gift-hint" role="note">
                <Icon icon={Gift} size={16} />
                <span>Chưa có quà. Mua ở cửa hàng quà</span>
              </span>
            )}
            {canAffect && (
              <button type="button" className="btn btn-lg town-prompt-gift aff-open" onClick={toggleWheel} aria-keyshortcuts="Q" aria-label="Thân mật" title="Thân mật (Q)">
                <Icon icon={HeartHandshake} size={18} />
                <span className="town-prompt-gift-label">Thân mật</span>
              </button>
            )}
          </div>
        )}
        {wheelOpen && <AffectionWheel stage={stage} people={affPeople} life={life} gender={profile?.gender ?? null} onToast={setToast} onSay={setAffSay} onClose={closeWheel} />}
        {affSay && <AffectionSay key={affSay.key} stage={stage} say={affSay} onDone={() => setAffSay(null)} />}

        {/* on a phone a cheer would cover the two who talk (the panel leaves only a strip): it waits for the talk to end */}
        {/* the card waits while a panel is open (it is not lost); the first card of a kind offers to go where it says */}
        <Celebrations paused={cheerPaused} onShow={onCelebrate} onOpen={talk ? undefined : goActivity} />
        {/* how it ended: a card at the bottom (the chip on its way sits in the column at the top) */}
        {carried && carried.state !== 'carrying' && !talk && !shownActivity && (
          <Suspense fallback={null}>
            <DeliveryChip onOpen={(id) => openActivity(id, 'hud')} />
          </Suspense>
        )}

        <p className="town-toast" role="status">
          {toast && !talk && !cheerUp ? <TownToast text={toast} onDone={clearToast} /> : null}
        </p>

        {shownBuild && <BuildSheet overview={overview} wanted={shownBuild.wanted} onBuy={onBuy} onClose={closeBuild} />}
        {!flat && townReady && !map && !showWelcome && !shownTour && <MiniMap stage={stage} state={stageState} hint={suggested ? suggested.place.id : null} theme={theme} onOpen={openMap} />}
        {map && <Suspense fallback={null}><TownMap stage={stage} start={mapStart} places={overview.places} state={stageState} hint={suggested ? (suggested.place.id as PlaceId) : null} theme={theme} leaving={map === 'leaving'} onClose={closeMap} onTravel={travel} onJournal={(id) => {
              closeMap();
              setJournalFor(id);
              openActivity('journal', 'hud');
            }} /></Suspense>}

        {shownActivity && (
          <ActivityHost
            key={shownActivity}
            id={shownActivity}
            onClose={closeActivity}
            onReward={onReward}
            sound={ui.sound}
            onFish={onFish}
            floating={radioOnTheMove}
            focus={shownActivity === 'request' ? requestFor : shownActivity === 'listen' ? listenAt : shownActivity === 'season' ? (listenAt?.replace(/^season:/, '') ?? null) : journalFor}
            onTalk={(id, opts) => {
              closeActivity();
              goTalk(id, false, 'place', !!opts?.relisten, opts?.gold ? { preview: !!opts.preview, rel: opts.rel } : null);
            }}
            onOpen={(id, f) => {
              if (f) setJournalFor(f);
              openActivity(id, 'hud');
            }}
            onScene={onScene}
            onSceneEnd={onSceneEnd}
            onGuestLeave={onGuestLeave}
            onShot={onShot}
            onBeat={onBeat}
            onListen={onListen}
            onSpeaking={setListenSpeaking}
            onTravel={toCity}
            companions={busCompanions}
            home={homeHooks}
          />
        )}
        {shownGift && mending && (
          <MakeUpSheet
            placeId={shownGift}
            onClose={closeGift}
            onSaid={(ok) => {
              stage.current?.emote(shownGift, ok ? 'heart' : 'frown');
              sfx(ok ? 'first' : 'wrong');
            }}
            onTalk={() => {
              const id = shownGift;
              closeGift();
              startTalk(id, false, 'person');
            }}
          />
        )}
        {shownGift && !mending && <GiftSheet placeId={shownGift} onClose={closeGift} onGiven={(r, v) => onGiven(r, v, shownGift)} onShop={giftToShop} />}
        {greet.greeting && !talk && <GreetBubble stage={stage} greet={greet} />}

        {shownTalk?.kind === 'quick' && (
          <Conversation
            street={streetView}
            onInvite={() => {
              const id = shownTalk.place.id;
              endTalk();
              startTalk(id);
            }}
            key={shownTalk.key}
            place={panelPlace ?? shownTalk.place}
            turns={shownTalk.turns}
            met={shownTalk.met}
            friend={talkView?.friend ?? NO_FRIEND}
            onJournal={() => journalFromTalk(shownTalk.place.id)}
            onGiven={(r, v) => onGiven(r, v, shownTalk.place.id)}
            onShop={() => {
              endTalk();
              openActivity('gifts', 'hud');
            }}
            onSpeaking={onSpeaking}
            onAnswered={onAnswered}
            onFinished={onFinished}
            onLeave={endTalk}
            onAgain={() => startTalk(shownTalk.place.id, false, shownTalk.street ? 'street' : 'place')}
          />
        )}
        {shownTalk?.kind === 'episode' && (
          <Episode
            key={shownTalk.key}
            place={panelPlace ?? shownTalk.place}
            start={shownTalk.start}
            friend={talkView?.friend ?? NO_FRIEND}
            onJournal={() => journalFromTalk(shownTalk.place.id)}
            onGiven={(r, v) => onGiven(r, v, shownTalk.place.id)}
            onShop={() => {
              endTalk();
              openActivity('gifts', 'hud');
            }}
            onSpeaking={onStorySpeaking}
            onVisitor={setVisitorIn}
            onAnswered={onAnswered}
            onGist={onGist}
            onFinished={onEpisodeFinished}
            onLeave={endTalk}
            onQuick={() => startTalk(shownTalk.place.id, true)}
            onBeat={onBeat}
          />
        )}
      </TownStage3D>

      <details className="how">
        <summary>
          <Icon icon={CircleHelp} size={18} />
          Thị trấn này để làm gì?
        </summary>
        <div className="stack-sm town-how">
          <p>
            Để bạn có thêm một lý do nghe tiếng Anh nói nhanh mỗi ngày. Người dân nói một câu, bạn không thấy chữ, chỉ nghe rồi chọn nghĩa. Xu chỉ đến từ việc hiểu câu đó:
            nghe một lần mà hiểu thì được nhiều nhất, không mua được bằng cách nào khác.
          </p>
          <p>
            Người dân còn kể chuyện theo từng tập: bạn nghe cả đoạn một lần để nắm ý chính, rồi nghe từng câu, rồi nghe lại liền mạch. Sau 1, 3, 7 và 21 ngày họ kể lại để bạn
            nghe lại, vì nghe lại đúng lúc thì mới nhớ lâu.
          </p>
          <p>
            Nói thật với nhau: giọng trong app rõ hơn người thật nhiều, và chọn 1 trong 3 nghĩa dễ hơn hẳn việc tự nghe ra ngoài đời. Xây xong cả thị trấn nghĩa là bạn đã quen
            tai với {overview.totals.total} câu này, chưa phải nghe được phim hay người bản xứ. Việc đó vẫn cần nhiều giờ nghe tiếng Anh thật.
          </p>
          <p>
            Vì vậy mỗi lần trò chuyện có một câu không cho chọn nghĩa mà bắt gõ lại cụm vừa nghe. Câu nào có thể thì một nghĩa sai là nghĩa của một câu nghe gần giống
            (can với can’t, him với them…), để đoán mò không còn dễ trúng.
          </p>
          {typedMeasure && <p>{typedMeasure}</p>}
        </div>
      </details>
    </div>
  );
}
