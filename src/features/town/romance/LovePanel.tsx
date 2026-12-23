// "Hẹn hò & gia đình" (docs/town.md §15, docs/marriage-plan.md): who this character can court and how close each one is,
// the next step with the partner (and what it waits for), then married life: the day's exchange with the spouse, what
// married life brings up (a meeting, a quarrel, a cold day, an apology, jealousy, a separation, a filing's three days),
// each child's, a baby. Courtship steps play as a text scene (./StoryChat); married life's as a drama scene
// (./DramaStep). Finishing one records it (core/town/lifeStore) and pays its friendship points.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BusFront, Heart, Phone } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { daysOld, kidAge, kidsOf, partnerOf, relationsOf, type Kid } from '../../../core/town/life';
import { custodyToday } from '../../../core/town/drama';
import { actsNow, finishBreakUp, finishDrama, finishMaxScene, finishRomanceStep, loadTownLife, townRomanceSteps, useTownLife } from '../../../core/town/lifeStore';
import { BOUQUET, CONFESS_HEARTS, loveListOpen, loveOpensOn, marriedLife, maxStep, PROPOSE_HEARTS, RING, romanceStatus, sceneMemory, type RomanceStep, type RomanceWhere } from '../../../core/town/romance';
import { remembered, suitorScenes, type ChatOption, type RomanceScene } from '../../../core/town/romanceTypes';
import { BOND_LOW_FLAG, guestsStill, isBranching, type SceneMemory } from '../../../core/town/romanceBranch';
import { breakupSceneOf } from '../../../core/town/breakup';
import { ADMIN } from '../../../core/admin';
import { useTownProgress } from '../../../core/town/store';
import { friendGold, friendHearts, giftInHand } from '../../../core/town/friendship';
import { isBuilt } from '../../../core/town/economy';
import { cityPerson } from '../../../core/town/cityPeople';
import { navigate } from '../../../core/nav';
import { saturdayGuest } from '../../../core/town/westbayVisit';
import { suitorOf, suitorsFor } from '../../../data/romance';
import { ownSpot } from '../../../data/romance/dramaPlaces';
import { dramaPackOf, DIVORCE_FEE } from '../../../data/romance/drama';
import { townPlace } from '../../../data/town';
import type { PlaceId } from '../../../data/townWorld';
import { Hearts, Portrait, type PortraitMood } from '../art';
import { stepOutfit, stepPose, stepWear, type Outfit, type Pose } from '../../../core/town/outfit';
import { plainFace } from '../../../core/town/faceMood';
import { playSfx } from '../sfx';
import type { ActivityPanelProps } from '../activities/types';
import StoryChat, { type SceneDone } from './StoryChat';
import DramaStep from './DramaStep';
import { ambushOf } from './useAmbush';
import { answeredMood, openingMood } from './moods';
import { useKeepInView } from '../keepInView';
import { maxOf } from './useMaxDrama';
import { maxAdminVariants, maxHostOfScene } from '../../../core/town/maxDrama';
import { GLAD_DATE_POINTS, gateSteps, isGlad, restFace } from '../../../core/town/moodEffects';
import { gameNow } from '../../../core/town/gameClock';
import { moodNow, payGlad } from '../../../core/town/moodStore';
import { MoodNote } from '../MakeUp';
import './romance.css';
import { tl, tr } from '../../../i18n';

const AGE_LABEL = { baby: 'Em bé', toddler: 'Mới biết đi', child: 'Đi học' } as const;

const pickedMood = answeredMood;

/** The map the panel is open on: the town's activity, or beside somebody in Westbay (docs/marriage-plan.md §7). */
export type LovePanelProps = ActivityPanelProps & { where?: RomanceWhere };

export default function LovePanel({ focus: asked, onOpen, sound, onScene, onSceneEnd, onShot, onBeat, onGuestLeave, where = 'town' }: LovePanelProps) {
  // stopped in the street by the ones dated at once (./useAmbush): their page, the scene begun by itself
  const ambush = ambushOf(asked);
  // Max's drama (core/town/maxDrama): the scene asked for begins by itself, on Zoe's page (his scenes are Zoe's route's)
  const maxAsk = maxOf(asked);
  const focus = ambush ?? (maxAsk ? 'cinema' : asked);
  const life = useTownLife();
  // re-read the steps when hearts or gifts in hand move
  const progress = useTownProgress();
  const partner = partnerOf(life);
  const suitors = useMemo(() => (life.profile ? suitorsFor(life.profile.gender) : []), [life.profile]);
  const courtable = (id: string) => suitors.some((s) => s.placeId === id);
  // engaged / married: the partner; dating: the one it was opened beside, so a second confession can be made (QA NEW-C1)
  const [open, setOpen] = useState<string | null>(() => loveOpensOn(life, focus ?? null, courtable, Date.now()));
  const [playing, setPlaying] = useState<RomanceStep | null>(null);
  // when the scene playing began: it counts for that day even if it ends after midnight (core/town/lifeStore finishDrama, finishRomanceStep)
  const begunAt = useRef(0);
  // the same moment on the game's clock: Max's scenes are due by it (finishMaxScene)
  const begunGame = useRef(0);
  const [baby, setBaby] = useState<{ name: string; gender: Kid['gender'] } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  // the face of the one in the scene playing (null = as the scene begins)
  const [sceneMood, setSceneMood] = useState<PortraitMood | null>(null);
  // the face the scene's lines call for (their `mood`), over sceneMood while a line says one
  const [lineMood, setLineMood] = useState<PortraitMood | null>(null);
  // what they wear: what the lines name, else what the step calls for (core/town/outfit stepOutfit)
  const [lineWear, setLineWear] = useState<Outfit | null>(null);
  // which way they face: what the lines name, else what the step calls for (stepPose: face to face)
  const [linePoseNow, setLinePose] = useState<Pose | null>(null);
  // a branching scene (docs/romance-branching.md §6): the heart beside their name as a choice lands, up or down
  const [pulse, setPulse] = useState<{ up: boolean; n: number } | null>(null);
  // the admin sandbox (core/admin): a scene played again to try its branches, recorded nowhere
  const [replay, setReplay] = useState<{ placeId: string; scene: RomanceScene; lowBond?: boolean; other?: string } | null>(null);
  const [replayed, setReplayed] = useState<{ placeId: string; scene: RomanceScene } | null>(null);
  // options picked in an earlier play (the real one, or a replay this time): shown quieter on a replay, as a VN marks them
  const [replaySeen, setReplaySeen] = useState<ReadonlySet<string>>(() => new Set());
  // the time the steps are read at: of opening the panel, moved on as each scene ends (its event is written after the
  // panel opened, and the book is read up to the moment asked: core/town/life relationsOf; a frozen time kept showing
  // the step just played)
  const [now, setNow] = useState(() => Date.now());
  // opened again beside somebody else while it stays mounted: their page
  const [seenFocus, setSeenFocus] = useState(focus);
  if (focus !== seenFocus) {
    setSeenFocus(focus);
    setOpen(loveOpensOn(life, focus ?? null, courtable, now));
  }
  // a scene staged in the town ends with the panel too (closed, Esc): the camera goes back to the player
  const staged = useRef<string | null>(null);
  // whoever else stands on this date, until they can say nothing more (StoryChat onGuests)
  const guestsHere = useRef<readonly string[]>([]);
  const onGuests = useCallback(
    (still: readonly string[]) => {
      for (const id of guestsHere.current) if (!still.includes(id)) onGuestLeave?.(id);
      guestsHere.current = guestsHere.current.filter((id) => still.includes(id));
    },
    [onGuestLeave],
  );
  useEffect(
    () => () => {
      if (staged.current) onSceneEnd?.({ placeId: staged.current, celebrate: false });
    },
    [onSceneEnd],
  );
  const nameOf = (id: string) => townPlace(id)?.resident ?? cityPerson(id)?.name ?? '';
  // somebody of the other map is not on this stage: nothing to stage (a phone call from the town, a child's play)
  const onMap = (id: string) => (where === 'city' ? !townPlace(id) : !!townPlace(id) || saturdayGuest(life, now) === id);
  // a scene ends with no note, no score and no verdict (owner, 2026-12-10: "đừng có ghi chú gì, cứ để người chơi tự cảm
  // nhận"): the scene said how it went; the book's next step shows where things stand
  const ended = (s: RomanceStep, ok: boolean) => {
    if (staged.current) {
      // (a "not yet" at a proposal, docs/romance-branching.md §3: no yes to celebrate)
      onSceneEnd?.({ placeId: staged.current, celebrate: ok && (s.kind === 'confess' || (s.kind === 'proposal' && !!s.records) || s.kind === 'wedding' || s.kind === 'baby') });
      staged.current = null;
    }
    setNow(Date.now());
    setNote(null);
    playSfx('task', sound);
  };
  const begin = (s: RomanceStep, replayScene?: RomanceScene, lowBond?: boolean, other?: string | null) => {
    if (replayScene) {
      setReplay({ placeId: s.placeId, scene: replayScene, ...(lowBond !== undefined ? { lowBond } : {}), ...(other ? { other } : {}) });
      setSceneMood(null);
      setLineMood(null);
      setLineWear(null);
      setLinePose(null);
      setPulse(null);
      setNote(null);
      // the admin's break-up is staged in the town like the real one: at the partner's own place (core/town/romance placed); nothing else is recorded
      if (replayScene.id === breakupSceneOf(s.placeId)?.id && onMap(s.placeId)) {
        staged.current = s.placeId;
        onScene?.({ placeId: s.placeId, spot: ownSpot(s.placeId, where === 'city' ? 'city' : 'town', () => false), wedding: false });
      }
      return;
    }
    if (s.kind === 'break-up') {
      // asked once, with what it really costs: with nobody else dated, a week before anybody new (core/town/drama courtAgainAt)
      const others = relationsOf(life, now).active.length > 1;
      if (!window.confirm(tr(others ? 'Chia tay thật à? Bạn vẫn còn người khác nên không phải chờ để tỏ tình với ai khác.' : 'Chia tay thật à? Một tuần sau mới tỏ tình được với người khác.'))) return;
      // a resident with a scene: it is played, and the break-up is written when it ends (core/town/lifeStore finishBreakUp)
      if (!s.scene) {
        const r = finishDrama(s, { ok: true, hits: [], notes: {} });
        if (r.ok) ended(s, true);
        return;
      }
    }
    setPlaying(s);
    begunAt.current = Date.now();
    begunGame.current = gameNow(begunAt.current);
    setSceneMood(null);
    setLineMood(null);
    setLineWear(null);
    setLinePose(null);
    setPulse(null);
    setReplayed(null);
    // the group scene (M5, QA NEW-H4): all of them come round the player, the first one of this map beside them, the
    // rest standing with them (the stage leaves out whoever is not in this world: a Westbay person in the town)
    if (s.kind === 'confront' && s.group) {
      const host = [s.placeId, ...s.group].find(onMap);
      if (!host) return;
      staged.current = host;
      onScene?.({ placeId: host, spot: null, wedding: false, who: s.group.filter((g) => g !== host) });
      return;
    }
    // Max's drama: the scene happens where the learner stands, with Max (or Zoe) beside them, and the other one in the crowd
    if (s.kind === 'max') {
      const host = s.host ?? s.placeId;
      if (s.maxKey === 'msg3' || !onMap(host)) return;
      const crowd = s.other && onMap(s.other) ? [s.other] : [];
      staged.current = host;
      onScene?.({ placeId: host, spot: null, wedding: false, here: true, ...(crowd.length ? { who: crowd } : {}) });
      return;
    }
    // a baby is named first; the scene (and the stage) after
    if (s.kind === 'baby' || !onMap(s.placeId)) return;
    staged.current = s.placeId;
    // in the town, whoever else speaks on a date stands there with the two (docs/romance-branching.md §16); in Westbay
    // some of them are only a voice on the radio or the phone, which the lines do not say
    const guests = where === 'town' && s.kind === 'date' && s.scene ? guestsStill(s.scene, s.placeId, s.memory).filter(onMap) : [];
    guestsHere.current = guests;
    onScene?.({ placeId: s.placeId, spot: s.spot ?? null, wedding: s.kind === 'wedding', ...(guests.length ? { guests } : {}), ...(stepWear(s.kind) ? { wear: stepWear(s.kind)! } : {}) });
  };

  // (a moment later, and dropped if the panel goes first: a development build mounts everything twice)
  const beginRef = useRef(begin);
  useEffect(() => {
    beginRef.current = begin;
  });
  useEffect(() => {
    if (!maxAsk) return;
    const t = window.setTimeout(() => beginRef.current(maxStep(loadTownLife(), maxAsk.key, Date.now(), maxAsk.other, maxAsk.late)), 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asked]);
  useEffect(() => {
    if (!ambush) return;
    const t = window.setTimeout(() => {
      const s = townRomanceSteps(ambush, Date.now(), where).find((x) => x.kind === 'confront' && x.ready);
      if (s) beginRef.current(s);
    }, 0);
    return () => window.clearTimeout(t);
  }, [ambush, where]);

  if (!life.profile) {
    return (
      <div className="town-love">
        <p className="town-build-hint">Hẹn hò cần biết bạn là ai trước: tạo nhân vật của bạn (nam hay nữ, tên, ngoại hình).</p>
        <button type="button" className="btn btn-primary" onClick={() => onOpen?.('character')}>
          Tạo nhân vật
        </button>
      </div>
    );
  }
  const profile = life.profile;
  const you = profile.name;
  const kids = kidsOf(life);
  const kidName = (id?: string) => kids.find((k) => k.id === id)?.kid.name ?? '';

  // a married-life scene being played
  if (playing?.drama) {
    const s = playing;
    return (
      <DramaStep
        key={s.drama!.id}
        step={s}
        name={nameOf(s.placeId)}
        profile={profile}
        onDone={(result) => {
          setPlaying(null);
          const r = finishDrama(s, result, Date.now(), begunAt.current);
          if (!r.ok) {
            if (staged.current) {
              onSceneEnd?.({ placeId: staged.current, celebrate: false });
              staged.current = null;
            }
            setNote('Chưa ghi được bước này, thử lại sau nhé.');
            return;
          }
          ended(s, result.ok);
        }}
      />
    );
  }

  // the admin's replay of a scene: played as the route stands now, nothing recorded
  if (replay && !playing) {
    const mem: SceneMemory = replay.lowBond !== undefined ? { flags: new Set(replay.lowBond ? [BOND_LOW_FLAG] : []) } : sceneMemory(life, replay.placeId, now, actsNow());
    const scene = remembered(replay.scene, mem.flags, mem);
    return (
      <div className={'town-love' + (replay.scene.id === breakupSceneOf(replay.placeId)?.id ? ' is-breakup' : '')}>
        <div className="town-love-head is-scene">
          <span className="town-love-face">
            <Portrait placeId={(maxHostOfScene(replay.scene.id) ?? replay.placeId) as PlaceId} name={nameOf(maxHostOfScene(replay.scene.id) ?? replay.placeId)} size={160} frame="bust" shape="card" fluid mood={replay.scene.id === breakupSceneOf(replay.placeId)?.id ? plainFace(lineMood ?? undefined) ?? sceneMood ?? openingMood('break-up') : (lineMood ?? sceneMood ?? (maxHostOfScene(replay.scene.id) ? 'pout' : 'happy'))} worldMood={replay.scene.id === breakupSceneOf(replay.placeId)?.id ? (lineMood ?? undefined) : undefined} world outfit={lineWear ?? undefined} pose={linePoseNow ?? undefined} />
          </span>
          <h3 className="town-love-title">
            {scene.title}
            {pulse && <HeartPulse key={pulse.n} up={pulse.up} />}
          </h3>
        </div>
        <StoryChat
          key={replay.scene.id}
          onPick={(o) => {
            setSceneMood(pickedMood(replay.scene.id === breakupSceneOf(replay.placeId)?.id ? 'break-up' : maxHostOfScene(replay.scene.id) ? 'max' : 'date', o.points));
            setPulse((p) => ({ up: o.points > 0, n: (p?.n ?? 0) + 1 }));
          }}
          onFace={setLineMood}
          onOutfit={setLineWear}
          onPose={setLinePose}
          onBeat={replay.scene.id === breakupSceneOf(replay.placeId)?.id ? (b) => staged.current && onBeat?.(b) : undefined}
          scene={scene}
          memory={mem}
          replay
          seen={new Set([...Object.values(life.choices).map((c) => c.o), ...replaySeen])}
          them={nameOf(replay.placeId)}
          you={you}
          cast={{ placeId: replay.placeId, ...(replay.other ? { other: replay.other } : {}) }}
          autoplay={sound}
          onDone={(_c, d) => {
            const total = d.picks.reduce((n, p) => n + p.points, 0);
            setReplaySeen((s) => new Set([...s, ...d.picks.map((p) => p.id)]));
            setReplayed(replay);
            setReplay(null);
            setPulse(null);
            if (staged.current) {
              onSceneEnd?.({ placeId: staged.current, celebrate: false });
              staged.current = null;
            }
            setNote(tl`Chơi thử xong, không ghi gì. Các lựa chọn: ${total > 0 ? '+' + total : String(total)}.`);
          }}
        />
      </div>
    );
  }

  // a courtship step being played
  if (playing && playing.scene && (playing.kind !== 'baby' || baby)) {
    const branching = isBranching(playing.scene);
    const done = (choice: ChatOption | null, d: SceneDone) => {
      const glad = playing.kind === 'date' && isGlad(moodNow(playing.placeId));
      const r = playing.kind === 'break-up' ? finishBreakUp(playing, d.picks) : playing.kind === 'max' ? finishMaxScene(playing, d.picks, Date.now(), begunGame.current) : finishRomanceStep(playing, d.picks.length ? d.picks : choice ? { id: choice.id, points: choice.points } : null, playing.kind === 'baby' ? (baby ?? undefined) : undefined, Date.now(), begunAt.current);
      setPlaying(null);
      setBaby(null);
      setPulse(null);
      if (!r.ok) {
        if (staged.current) {
          onSceneEnd?.({ placeId: staged.current, celebrate: false });
          staged.current = null;
        }
        setNote('Chưa ghi được bước này, thử lại sau nhé.');
        return;
      }
      if (glad && !r.parted && !r.bad) payGlad(playing.placeId, GLAD_DATE_POINTS);
      if (ADMIN && playing.scene) setReplayed({ placeId: playing.placeId, scene: rawScene(playing.placeId, playing.scene) });
      ended(playing, true);
    };
    return (
      <div className={'town-love' + (playing.kind === 'break-up' ? ' is-breakup' : '')}>
        <div className="town-love-head is-scene">
          <span className="town-love-face">
            <Portrait placeId={(playing.host ?? playing.placeId) as PlaceId} name={nameOf(playing.host ?? playing.placeId)} size={160} frame="bust" shape="card" fluid mood={playing.kind === 'break-up' ? plainFace(lineMood ?? undefined) ?? sceneMood ?? openingMood(playing.kind) : (lineMood ?? sceneMood ?? openingMood(playing.kind))} worldMood={playing.kind === 'break-up' ? (lineMood ?? undefined) : undefined} world outfit={lineWear ?? stepOutfit(playing.kind)} pose={linePoseNow ?? stepPose(playing.kind)} />
          </span>
          <h3 className="town-love-title">
            {playing.kind === 'break-up' ? tl`Trò chuyện với ${nameOf(playing.placeId)}` : playing.kind === 'max' ? nameOf(playing.host ?? playing.placeId) : playing.label}
            {branching && pulse && <HeartPulse key={pulse.n} up={pulse.up} />}
          </h3>
        </div>
        <StoryChat
          onPick={(o) => {
            // (a break-up has no score and no verdict: no blush, no heart going up or down)
            if (playing.kind === 'break-up') return;
            setSceneMood(pickedMood(playing.kind, o.points));
            if (branching) setPulse((p) => ({ up: o.points > 0, n: (p?.n ?? 0) + 1 }));
          }}
          memory={playing.memory}
          onFace={setLineMood}
          onOutfit={setLineWear}
          onPose={setLinePose}
          onGuests={playing.kind === 'date' ? onGuests : undefined}
          onShot={(kind) => staged.current && onShot?.({ placeId: staged.current, kind })}
          onBeat={playing.kind === 'break-up' ? (b) => staged.current && onBeat?.(b) : undefined}
          scene={playing.scene}
          them={nameOf(playing.placeId)}
          you={you}
          kid={playing.kind === 'baby' ? (baby?.name ?? '') : kidName(playing.kidId)}
          cast={{ placeId: playing.placeId, ...(playing.other ? { other: playing.other } : {}), kid: playing.kind === 'baby' ? baby?.gender : kids.find((k) => k.id === playing.kidId)?.kid.gender }}
          autoplay={sound}
          onDone={done}
        />
      </div>
    );
  }
  // naming a baby first
  if (playing?.kind === 'baby') {
    return (
      <BabyForm
        onCancel={() => setPlaying(null)}
        onDone={(b) => {
          setBaby(b);
          if (!onMap(playing.placeId)) return;
          staged.current = playing.placeId;
          onScene?.({ placeId: playing.placeId, spot: null, wedding: false });
        }}
      />
    );
  }

  if (open && nameOf(open)) {
    const name = nameOf(open);
    const hearts = friendHearts(progress, open);
    // cross with the learner: a date waits until they have made up (docs/mood.md §5)
    const mood = moodNow(open);
    const steps = gateSteps(townRomanceSteps(open, now, where), mood, mood.why === 'bad-date' ? tl`${name} cần thời gian, mai gặp lại` : tl`Làm lành với ${name} trước`);
    // a step waiting for the other map: the way there (the no. 9 from the town's bus station once it stands)
    const busReady = isBuilt(progress, 'station');
    const goThere = (s: RomanceStep) =>
      s.away === 'city' && where === 'town' ? (
        busReady ? (
          <button type="button" className="btn btn-sm btn-soft" onClick={() => navigate('town', { at: 'city', meet: open })}>
            <Icon icon={BusFront} size={15} />
            Lên Westbay
          </button>
        ) : (
          <span className="town-love-need">Cần xây Bến xe trước</span>
        )
      ) : (s.kind === 'confess' && hearts >= CONFESS_HEARTS && giftInHand(progress, BOUQUET) === 0) || (s.kind === 'proposal' && hearts >= PROPOSE_HEARTS && giftInHand(progress, RING) === 0) ? (
        // the bouquet / the ring: the gift shop opens where the learner is (the town's, or a sheet in Westbay)
        onOpen ? (
          <button type="button" className="btn btn-sm btn-soft" onClick={() => onOpen('gifts')}>
            Tiệm quà
          </button>
        ) : null
      ) : s.away === 'town' && where === 'city' ? (
        <button type="button" className="btn btn-sm btn-soft" onClick={() => navigate('town', { from: 'city' })}>
          <Icon icon={BusFront} size={15} />
          Về thị trấn
        </button>
      ) : null;
    const status = romanceStatus(life, open, Date.now(), actsNow());
    const m = partner === open ? marriedLife(life, now) : null;
    const married = !!m;
    return (
      <div className="town-love">
        {loveListOpen(life, now) && !(where === 'city' && focus === open) && (
          <button type="button" className="btn btn-ghost btn-sm town-journal-back" onClick={() => setOpen(null)}>
            <Icon icon={ArrowLeft} size={16} />
            Danh sách
          </button>
        )}
        <div className="town-love-head">
          <span className="town-love-hero">
            <Portrait placeId={open as PlaceId} name={name} size={132} frame="bust" shape="card" fluid mood={restFace(moodNow(open)) ?? undefined} />
          </span>
          <div>
            <p className="town-love-name">{name}</p>
            <p className="town-love-sub">{status ?? 'Chưa hẹn hò'}</p>
            {!townPlace(open) && where === 'town' && <p className="town-love-sub">{tl`Ở Westbay · ${cityPerson(open)?.role ?? ''}`}</p>}
            {m?.cool && !m.pending.filing && m.union.stage === 'married' && <p className="town-love-sub">{tl`${name} dạo này lạnh nhạt`}</p>}
            <Hearts value={hearts} gold={friendGold(progress, open)} name={name} />
          </div>
        </div>
        <MoodNote key={open} who={open} />
        {steps.length === 0 ? (
          <p className="town-build-hint">{partner && partner !== open ? `Bạn đang có đôi rồi.` : 'Chưa có gì để làm lúc này.'}</p>
        ) : (
          <ul className="town-love-steps">
            {steps.map((s) => (
              <li key={s.kind + (s.kidId ?? '') + (s.cause ?? '')} className="town-love-step">
                <span className="town-love-step-label">
                  {s.phone && <Icon icon={Phone} size={14} />}
                  {s.label}
                </span>
                {s.ready ? (
                  <button type="button" className="btn btn-sm btn-soft" onClick={() => begin(s)}>
                    {s.kind === 'break-up' ? 'Chia tay' : s.phone ? 'Gọi' : 'Bắt đầu'}
                  </button>
                ) : goThere(s) ? (
                  <span className="town-love-away">
                    <span className="town-love-need">{s.need}</span>
                    {goThere(s)}
                  </span>
                ) : (
                  <span className="town-love-need">{s.need}</span>
                )}
              </li>
            ))}
          </ul>
        )}
        {kids.length > 0 && partner === open && (
          <ul className="town-love-kids" aria-label="Các con">
            {kids.map(({ id, kid }) => (
              <li key={id}>
                <span className="town-love-name" data-vi>
                  {kid.name}
                </span>
                <span className="town-love-sub">
                  {kid.gender === 'boy' ? 'Con trai' : 'Con gái'} · {AGE_LABEL[kidAge(kid.born, now)]} · {daysOld(kid.born, now) + 1} ngày tuổi
                  {custodyToday(life, id, now) === 'with-ex' ? ' · hôm nay ở bên kia' : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
        {married && dramaPackOf(open) && (
          <details className="how">
            <summary>Hôn nhân ở đây thế nào?</summary>
            <p>Mỗi ngày một câu chuyện. Nghe kỹ những gì người ấy hẹn, kể, trách: nghe nhầm thì có chuyện, nghe ra thì làm lành được. Những ngày bạn không vào thị trấn không bị tính là bỏ bê.</p>
            <p>{tl`Muốn ly dị: tới phòng hộ tịch ở Westbay (bà Penrose, khu văn phòng), lệ phí ${DIVORCE_FEE} xu, ba ngày sau mới có hiệu lực và rút lại được.`}</p>
            <p>Tim, độ ấm và lòng tin là điểm trò chơi, không đo khả năng nghe.</p>
          </details>
        )}
        <p className="town-build-hint" role="status">
          {note ?? ''}
        </p>
        {ADMIN && replayed?.placeId === open && (
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => begin({ ...REPLAY_STEP, placeId: open }, replayed.scene)}>
            Chơi lại cảnh này
          </button>
        )}
        {ADMIN && <AdminReplay placeId={open} onPlay={(scene, low, other) => begin({ ...REPLAY_STEP, placeId: open }, scene, low, other)} />}
      </div>
    );
  }

  // who this character can court
  return (
    <div className="town-love">
      <p className="town-build-hint">Thân đủ 8 tim và có một bó hoa thì tỏ tình được. Hẹn hò đủ các buổi, đủ 10 tim và có nhẫn thì cầu hôn.</p>
      <ul className="town-love-cards" aria-label="Người bạn có thể hẹn hò">
        {/* Westbay's people show only once the learner can reach Westbay (the bus station is built, the way the "Lên Westbay" button goes), or from inside the city */}
        {suitors.filter((s) => where === 'city' || townPlace(s.placeId) || isBuilt(progress, 'station')).map((s) => {
          const name = nameOf(s.placeId);
          if (!name) return null;
          const hearts = friendHearts(progress, s.placeId);
          const ready = hearts >= 8;
          const status = romanceStatus(life, s.placeId, Date.now(), actsNow());
          return (
            <li key={s.placeId}>
              <button type="button" className={'town-love-card' + (ready ? ' is-ready' : '')} onClick={() => setOpen(s.placeId)}>
                <Portrait placeId={s.placeId as PlaceId} name={name} size={180} frame="bust" shape="card" fluid />
                <span className="town-love-card-text">
                  <span className="town-love-name">{name}</span>
                  {!townPlace(s.placeId) && where === 'town' && <span className="town-love-sub">Ở Westbay</span>}
                  <span className="town-love-sub">
                    <Icon icon={Heart} size={14} />
                    {status ?? (ready ? 'Đủ tim để tỏ tình' : tl`${hearts}/8 tim`)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onOpen?.('character')}>
        Đổi nhân vật
      </button>
    </div>
  );
}

/** A stand-in step for the admin's replay (begin with a scene: nothing of it is recorded). */
const REPLAY_STEP: RomanceStep = { kind: 'date', placeId: '', scene: null, label: '', ready: true, need: null };

/** The scene as written in the route (a step's scene is already filtered by what was remembered). */
function rawScene(placeId: string, scene: RomanceScene): RomanceScene {
  const s = suitorOf(placeId);
  return (s ? suitorScenes(s).find((x) => x.id === scene.id) : undefined) ?? scene;
}

/** The heart beside their name as a choice lands (docs/romance-branching.md §6). */
function HeartPulse({ up }: { up: boolean }) {
  return (
    <span className={'town-love-pulse ' + (up ? 'is-up' : 'is-down')} aria-hidden="true">
      <Icon icon={Heart} size={16} />
    </span>
  );
}

/** The admin sandbox (core/admin): every scene of the route with a choice, to play again without recording anything. */
function AdminReplay({ placeId, onPlay }: { placeId: string; onPlay: (scene: RomanceScene, lowBond?: boolean, other?: string | null) => void }) {
  const suitor = suitorOf(placeId);
  if (!suitor) return null;
  // Max's public scene has {other} in it: it is played through its variants below, with somebody filled in
  const scenes = suitorScenes(suitor).filter((s) => (s.choice || s.choices?.length) && s.id !== 'cinema-max-8' && s.id !== 'cinema-max-8v2');
  const variants = placeId === 'cinema' ? maxAdminVariants() : [];
  const list = [...scenes.filter(isBranching), ...scenes.filter((s) => !isBranching(s))];
  const breakup = breakupSceneOf(placeId);
  return (
    <details className="town-love-admin">
      <summary>Admin: chơi lại một cảnh (không ghi điểm)</summary>
      <ul>
        {breakup &&
          ([false, true] as const).map((low) => (
            <li key={'bu' + low}>
              <span>{low ? 'Chia tay (độ thân thấp)' : 'Chia tay (độ thân cao)'}</span>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => onPlay(breakup, low)}>
                Chơi lại
              </button>
            </li>
          ))}
        {variants.map((v) => (
          <li key={v.label}>
            <span>{v.label}</span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => onPlay(v.scene, undefined, v.other)}>
              Chơi lại
            </button>
          </li>
        ))}
        {list.map((s) => (
          <li key={s.id}>
            <span>{s.title}</span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => onPlay(s)}>
              Chơi lại
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}

function BabyForm({ onCancel, onDone }: { onCancel: () => void; onDone: (b: { name: string; gender: Kid['gender'] }) => void }) {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Kid['gender']>('girl');
  const ok = name.trim().length > 0;
  // (a phone's keyboard: the field and the buttons stay in view)
  const formRef = useRef<HTMLFormElement>(null);
  useKeepInView(formRef, true);
  return (
    <form
      ref={formRef}
      className="town-love"
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) onDone({ name, gender });
      }}
    >
      <h3 className="town-love-title">Có em bé</h3>
      <label className="town-me-field">
        <span>Tên bé</span>
        <input className="input" value={name} maxLength={16} onChange={(e) => setName(e.target.value)} autoFocus data-esc-leaves="" />
      </label>
      <div className="town-me-row" role="radiogroup" aria-label="Bé trai hay bé gái">
        {(['girl', 'boy'] as const).map((g) => (
          <button key={g} type="button" role="radio" aria-checked={gender === g} className={'btn btn-sm' + (gender === g ? ' btn-soft is-on' : ' btn-ghost')} onClick={() => setGender(g)}>
            {g === 'girl' ? 'Bé gái' : 'Bé trai'}
          </button>
        ))}
      </div>
      <div className="town-talk-foot">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Thôi
        </button>
        <button type="submit" className="btn btn-primary" disabled={!ok}>
          Đón bé về
        </button>
      </div>
    </form>
  );
}
