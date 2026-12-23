// "Cảnh nghe" (docs/town.md §19, core/town/sceneTypes.ts): something heard in the world. The learner sat down on a
// bench (two people talk nearby), stands by a radio (Bay FM), came to today's get-together, or got on bus no. 9
// (docs/town.md §20: the ride to Westbay and back). The steps are SceneFlow's (sound only, questions, the words);
// this panel picks the scene and writes down what it gave. The panel's frame (title, ✕, Esc) is its host's.

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { isLiveId, isRadioFiller } from '../../../core/town/radio';
import { overheardVolume, rainMuffles, staticCut, staticPieces, stormStatic } from '../../../core/town/skyRules';
import { skyNow } from '../../../core/town/skyNow';
import { radioHeard, radioScene } from '../../../core/town/radioStore';
import { sceneLinePlayback } from '../../../core/town/sceneAudio';
import { isClipVoice } from '../../../core/town/cityVoices';
import type { ListenScene, SceneLine } from '../../../core/town/sceneTypes';
import { clockLabel, SKY_NAME } from '../../../core/town/sky';
import { loadTownProgress } from '../../../core/town/store';
import { eventScene, overheardAt, radioNow, rideNow, SCENE_PAID_A_DAY, TOWN_EVENTS } from '../../../core/town/world';
import { finishScene, scenesHeard, townToday } from '../../../core/town/worldStore';
import { benchGossip, withHostLine } from '../../../core/town/gossipStore';
import { speak, warmSpeech } from '../../../core/tts';
import { EVENT_SCENES, OVERHEARD_SCENES, RADIO_SCENES } from '../../../data/scenes';
import { RIDE_SCENES } from '../../../data/scenes/rides';
import { benchNumber, thingKind, type PlaceId } from '../../../data/townWorld';
import type { ActivityPanelProps } from '../activities/types';
import { Portrait } from '../art';
import { tl, tr } from '../../../i18n';
import SceneFlow, { type FaceLook, type FlowEnd, type FlowResult } from './SceneFlow';
import { speakerHasFace, speakerName } from './speakers';
import { CAR_RADIO } from './things';

/**
 * A channel the host page adds to the panel (Westbay's pirate station: city/pirateChannel.ts), so its scenes load with
 * that page, not with the town: what it plays at `focus`, a line after the answer, the line when it plays nothing.
 */
export interface ListenChannel {
  focus: string;
  pick: (now: number, recent: ReadonlySet<string>) => ListenScene | null;
  /** Vietnamese, put through the interface language. */
  after?: (scene: ListenScene) => string | null;
  empty: () => string;
}

export interface ListenPanelProps extends ActivityPanelProps {
  /** Where the panel is open: the town (the default) or Westbay. The bus goes to the other one. */
  where?: 'town' | 'city';
  /** What is overheard from a bench here (the city's own scenes; default: the town's). */
  overheard?: readonly ListenScene[];
  /** The bus sets off (the ride was heard, or skipped): the page goes to the other place (with the friend asked along). */
  onTravel?: (withId?: string) => void;
  /** A channel of the host page's (the pirate station in Westbay). */
  channel?: ListenChannel;
}

/** The scene this panel plays, and whose get-together it is (a place id), if any. */
function pickScene(at: string | null | undefined, now: number, where: 'town' | 'city', overheard: readonly ListenScene[], channel?: ListenChannel): { scene: ListenScene | null; host: string | null } {
  const today = townToday(now);
  const progress = loadTownProgress();
  const recent = new Set(scenesHeard(progress));
  if (at?.startsWith('event:')) {
    const ev = TOWN_EVENTS.find((e) => e.id === at.slice(6));
    // the host says a word about the learner's own story first, when the book has one (core/town/gossip.ts)
    return { scene: ev ? withHostLine(eventScene(EVENT_SCENES, ev.id, today.day), ev.host, now) : null, host: ev?.host ?? null };
  }
  const kind = at ? thingKind(at) : null;
  // a channel of the host page (the pirate station on 91.5 in Westbay: city/pirateChannel.ts)
  if (channel && at === channel.focus) return { scene: channel.pick(now, recent), host: null };
  // the radio (the café's, or a vehicle's): Bay FM's bulletin of the moment, taking turns with the written segments
  if (kind === 'radio' || at === CAR_RADIO) {
    const turn = scenesHeard(progress, today.day).filter((id) => id.startsWith('fm-') && !isLiveId(id) && !id.startsWith('fm-call-') && !id.startsWith('fm-pirate-')).length;
    return { scene: radioScene(now, at === CAR_RADIO ? 'car' : 'cafe', () => radioNow(RADIO_SCENES, today.day, today.weekday, today.weather, turn, recent), recent), host: null };
  }
  if (kind === 'bus') return { scene: rideNow(RIDE_SCENES, where === 'city' ? 'town' : 'city', today.day, recent), host: null };
  // a town bench: the town's talk of the learner's own story first, when the book has one not overheard yet
  if (kind === 'bench' && at) return { scene: (where === 'town' ? benchGossip(now, recent) : null) ?? overheardAt(overheard, Math.max(0, benchNumber(at)), today.day, recent), host: null };
  return { scene: null, host: null };
}

/** A speaker's picture: a town resident's or a city person's portrait; nothing for a voice that is only heard. */
const speakerFace = (who: string, look: FaceLook) =>
  speakerHasFace(who) ? <Portrait placeId={who as PlaceId} size={look.size} mood={look.mood} shape={look.card ? 'card' : 'round'} frame={look.card ? 'bust' : 'face'} world={look.card} outfit={look.outfit} pose={look.pose} name={speakerName(who)} /> : null;

/** A silence where a stormy radio lost a word (the jobs' broken lines use the same), ms. */
const HISS_MS = 700;
let sayGen = 0;
/** The voice was stopped: a line being said in pieces (below) says no more of them. */
const hush = () => {
  sayGen += 1;
};

/**
 * A line said, the sky's rules applied (core/town/skyRules.ts): in hard rain an overheard talk is quieter; in a storm
 * Bay FM's bulletin loses a word or two of its filler lines (never one a question asks about), said in pieces with a
 * silence where the signal dropped. Nothing is mixed over the voice.
 */
async function say(line: SceneLine, level: number, careful: boolean, kind?: ListenScene['kind']): Promise<void> {
  const p = sceneLinePlayback(line, level, careful);
  const g = ++sayGen;
  if (careful) return speak(p.text, p.options);
  const sky = skyNow();
  // rain turns the clip down; a clip cannot be cut in pieces, so a storm cuts only the lines the browser's voice says:
  // the weather never changes anybody's voice (owner, 2026-12-17)
  if (kind === 'overheard' && rainMuffles(sky.mix.rain)) p.options = { ...p.options, volume: Math.min(p.options.volume ?? 1, overheardVolume(sky.mix.rain)) };
  if (kind === 'radio' && isRadioFiller(line) && stormStatic(sky.mix.storm) && !isClipVoice(p.options.voice)) {
    let seed = 0;
    for (const ch of line.text) seed = (seed * 31 + ch.charCodeAt(0)) | 0;
    const cut = staticCut(p.text, () => false, seed + Math.floor(Date.now() / 120_000));
    if (cut !== p.text) {
      const pieces = staticPieces(cut);
      for (let k = 0; k < pieces.length; k++) {
        if (g !== sayGen) return;
        await speak(pieces[k], p.options);
        if (k < pieces.length - 1) await new Promise((r) => window.setTimeout(r, HISS_MS));
      }
      return;
    }
  }
  return speak(p.text, p.options);
}

export default function ListenPanel({ onClose, onReward, sound, focus, onScene, onSceneEnd, onListen, onSpeaking, where = 'town', overheard = OVERHEARD_SCENES, onTravel, companions, channel }: ListenPanelProps) {
  // the scene is chosen once, when the panel opens (what was paid meanwhile must not change it under the learner)
  const [{ scene, host }] = useState(() => pickScene(focus, Date.now(), where, overheard, channel));
  const onChannel = !!channel && focus === channel.focus;
  const ride = scene?.kind === 'ride';
  // a friend asked along to Westbay (from the town only): they ride with the learner and are up there for the day
  const [withId, setWithId] = useState('');
  const travel = useCallback(() => onTravel?.(withId || undefined), [onTravel, withId]);
  const askAlong =
    where === 'town' && companions && companions.length > 0 ? (
      <label className="town-ls-with">
        Rủ đi cùng
        <select className="select" value={withId} onChange={(e) => setWithId(e.target.value)}>
          <option value="">Đi một mình</option>
          {companions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
    ) : null;

  // a get-together happens at its host's place: the stage takes the player there (as a shift at the café does)
  const staged = useRef(false);
  useEffect(() => {
    if (!host || !scene || staged.current) return;
    staged.current = true;
    onScene?.({ placeId: host, spot: { kind: 'place', id: host }, wedding: false, event: focus?.startsWith('event:') ? focus.slice('event:'.length) : undefined, who: [...new Set(scene.lines.map((l) => l.who))] });
    return () => {
      onSceneEnd?.({ placeId: host, celebrate: false });
      // (staged again if the effect runs again: React's StrictMode in dev ends and restarts it at once, and the
      // gathering it ended has to come back)
      staged.current = false;
    };
    // once, for the scene this panel opened with
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // at a bench or the radio: the player sits down, and the people who are overheard come and talk nearby
  useEffect(() => {
    if (!scene || host || ride || focus === CAR_RADIO || onChannel) return;
    onListen?.([...new Set(scene.lines.map((l) => l.who))].filter(speakerHasFace));
    return () => onListen?.(null);
    // once, for the scene this panel opened with
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const level = scene?.level ?? 1;
  const sceneKind = scene?.kind;
  const sayLine = useCallback((line: SceneLine, careful: boolean) => say(line, level, careful, sceneKind), [level, sceneKind]);
  const warmLine = useCallback(
    (line: SceneLine) => {
      const p = sceneLinePlayback(line, level, false);
      warmSpeech(p.text, p.options);
    },
    [level],
  );
  const done = useCallback(
    (r: FlowResult): FlowEnd => {
      if (!scene) return { xu: 0, notes: [] };
      const e = finishScene(scene, host, r);
      if (e.xu > 0) onReward({ label: scene.kind === 'event' ? 'Dự buổi gặp mặt' : scene.kind === 'radio' ? 'Nghe radio hiểu ý' : scene.kind === 'ride' ? 'Nghe trên xe buýt' : 'Nghe lỏm hiểu ý', xu: e.xu });
      const notes: string[] = [];
      if (e.capped) notes.push(tl`Hôm nay đã tính đủ ${SCENE_PAID_A_DAY[scene.kind]} lượt có xu ở đây; nghe thêm vẫn tốt cho tai.`);
      if (e.bond > 0 && host) notes.push(tl`${speakerName(host)} quý bạn hơn: thân thiết +${e.bond}`);
      // a bulletin's forecast is true of the world: say when to look (the clock in the corner)
      const next = radioHeard(scene.id);
      if (next) notes.push(tl`Bay FM báo cho ${clockLabel(next.at)}: ${tr(SKY_NAME[next.sky])}.`);
      // a channel's line after the answer (the pirate's tape: why it was real, or what gave it away)
      const after = onChannel ? channel?.after?.(scene) : null;
      if (after) notes.push(tr(after));
      return { xu: e.xu, notes };
    },
    [scene, host, onReward, onChannel, channel],
  );

  const there = where === 'city' ? 'thị trấn' : 'Westbay';
  if (!scene) {
    return (
      <div className="town-ls">
        <p className="town-build-hint">
          {focus && thingKind(focus) === 'bus'
            ? tl`Xe số 9 đang chờ ở bến. Lên xe là tới ${there}.`
            : onChannel && channel
              ? tr(channel.empty())
              : 'Lúc này chưa có gì để nghe ở đây. Ghé lại sau nhé.'}
        </p>
        <div className="town-talk-foot">
          {focus && thingKind(focus) === 'bus' && onTravel ? (
            <button type="button" className="btn btn-primary" onClick={travel} autoFocus>
              {tl`Đi ${there}`}
              <Icon icon={ArrowRight} size={16} />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onClose} autoFocus>
              Đóng
            </button>
          )}
        </div>
      </div>
    );
  }

  const who = [...new Set(scene.lines.map((l) => l.who))];
  // overheard from whichever bench the learner sat down on: who is talking, not where the scene was written for
  const intro = scene.kind === 'overheard' && who.length === 2 && who.every(speakerHasFace) ? tl`${speakerName(who[0])} và ${speakerName(who[1])} đang nói chuyện ngay gần đó.` : scene.scene;
  return (
    <>
      {ride && askAlong}
      <SceneFlow
      scene={{ title: scene.title, lines: scene.lines, questions: scene.detail ? [scene.gist, scene.detail] : [scene.gist] }}
      intro={intro}
      nameOf={speakerName}
      face={speakerFace}
      host={host}
      say={sayLine}
      hush={hush}
      warm={warmLine}
      onDone={done}
      onSpeaking={onSpeaking}
      onClose={ride && onTravel ? travel : onClose}
      sound={sound}
      closeLabel={ride ? tl`Xuống xe ở ${there}` : undefined}
      readyExtra={
        ride && onTravel ? (
          <button type="button" className="btn btn-ghost" onClick={travel}>
            Đi luôn, không nghe
          </button>
        ) : undefined
      }
      />
    </>
  );
}
