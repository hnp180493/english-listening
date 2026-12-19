// "Thân mật" (docs/town.md §15; owner, 2026-12-05: "thêm các wheel thân mật vào đi … ôm hun hít"): beside the partner
// or with a child walking along, a button (and the key F) opens a wheel of acts round them: a hug, a kiss on the cheek,
// a kiss, hands held, a head on the shoulder, a lift, a high five; with a child a hug, carrying them, a pat on the head,
// a high five, a toss. The rules are core/town/affection.ts (who, which acts, when the partner steps back), the acts
// are played by the stage (engine3d affection), the first of a day with the partner is noted (lifeStore recordAffection).

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { ArrowUpFromLine, Baby, Hand, HandHeart, Handshake, Heart, HeartHandshake, Smile, Sparkles, Users, X, type LucideIcon } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { actsFor, declineOf, type AffectionAct } from '../../../core/town/affection';
import type { TownLife } from '../../../core/town/life';
import { recordAffection } from '../../../core/town/lifeStore';
import { marriedLife } from '../../../core/town/romance';
import type { PlaceId } from '../../../data/townWorld';
import { suitorOf } from '../../../data/romance';
import { asIs, tl } from '../../../i18n';
import type { AffectionPerson } from './affectionModel';
import { affectionLine, declineSay, kidVoice, lineClipKey, partnerSpeech, partnerVoice } from '../../../core/town/affectionLines';
import { hasShippedClip, peekAudioManifest } from '../../../core/audioManifest';
import type { AffectionLine } from '../../../data/townAffection';
import { hugFactor } from '../../../core/town/moodEffects';
import { moodNow, payGlad } from '../../../core/town/moodStore';
import { upsetText } from '../upset';
import { AFFECTION_SAY_MS, type AffectionSaySpeech } from './AffectionSay';
import type { TownStageHandle } from '../engine/stage';
import './affection.css';

const ICONS: Record<AffectionAct, LucideIcon> = {
  hug: HeartHandshake,
  cheek: Smile,
  kiss: Heart,
  hands: Handshake,
  lean: Users,
  lift: Sparkles,
  five: Hand,
  carry: Baby,
  pat: HandHeart,
  toss: ArrowUpFromLine,
};

/** The wheel's words for an act (a child's hug and high five are the same words as the partner's). */
function actLabel(act: AffectionAct): string {
  switch (act) {
    case 'hug':
      return 'Ôm';
    case 'cheek':
      return 'Hôn má';
    case 'kiss':
      return 'Hôn';
    case 'hands':
      return 'Nắm tay';
    case 'lean':
      return 'Tựa vai';
    case 'lift':
      return 'Bế bổng';
    case 'five':
      return 'Đập tay';
    case 'carry':
      return 'Bế lên';
    case 'pat':
      return 'Xoa đầu';
    case 'toss':
      return 'Tung lên';
  }
}

/** The line said last stepping back (never twice in a row), and the one said last taking an act. */
let lastNo: string | null = null;
let lastYes: string | null = null;

interface Props {
  stage: RefObject<TownStageHandle | null>;
  people: readonly AffectionPerson[];
  life: TownLife;
  /** The learner's character's sex (who leans on whose shoulder). */
  gender: 'male' | 'female' | null;
  onToast: (text: string) => void;
  /** The line the one it is for says after an act that was taken (not a step back): shown and spoken by the town. */
  onSay: (say: AffectionSaySpeech) => void;
  onClose: () => void;
}

/** Spacing of the wheel's ring (CSS px): the buttons' centres from its middle. */
const RING = 96;
/** The wheel's half size (ring + half a button + a little air). */
const HALF = RING + 44;

/** The wheel round the one it is for: acts in a ring, their name and a close button in the middle. */
export function AffectionWheel({ stage, people, life, gender, onToast, onSay, onClose }: Props) {
  const [pick, setPick] = useState(0);
  const person = people[Math.min(pick, people.length - 1)];
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const state = stage.current?.affectionNow?.() ?? { hands: null, carrying: null, busy: false };

  // where: over the one it is for (a child: over the player, whom they walk with), kept inside the stage
  const targetId = person?.who.kind === 'partner' ? person.who.who : 'player';
  useEffect(() => {
    const place = () => {
      const s = stage.current;
      const r = s?.rect();
      const p = s?.pointOf(targetId as 'player');
      if (!r) return;
      // round the middle of the body (the point is the top of the head), clear of the HUD's top row
      const x = Math.min(Math.max(p?.x ?? r.width / 2, HALF + 8), Math.max(HALF + 8, r.width - HALF - 8));
      const y = Math.min(Math.max((p?.y ?? r.height / 2) + 70, HALF + 56), Math.max(HALF + 56, r.height - HALF - 8));
      setAt({ x, y });
    };
    place();
    const id = window.setInterval(place, 400);
    return () => window.clearInterval(id);
  }, [stage, targetId]);

  const acts = useMemo(() => (person ? actsFor(person.who) : []), [person]);

  const run = useCallback(
    (act: AffectionAct) => {
      const s = stage.current;
      if (!s || !person) return;
      const w = person.who;
      const t = Date.now();
      if (w.kind === 'kid') {
        if (act === 'carry' && s.affectionNow?.().carrying === w.id) s.letGo?.();
        else {
          s.affection?.({ kind: 'kid', id: w.id, act });
          const line = affectionLine(w, act, Math.random());
          const sex = life.kids[w.id]?.gender;
          if (line && sex) onSay({ key: t, en: line.en, vi: line.vi, voice: kidVoice(sex), targetId: 'player' });
        }
        onClose();
        return;
      }
      if (act === 'hands' && s.affectionNow?.().hands === w.who) {
        s.letGo?.();
        onClose();
        return;
      }
      const mood = moodNow(w.who, t);
      const why = declineOf(life, w, act, t, marriedLife(life, t), mood.decline === 'texts');
      // who leans on whom: she on him; between two men or two women, the partner on the learner
      const partnerMale = suitorOf(w.who)?.courtedBy === 'female';
      const leanBy = gender === 'female' && partnerMale ? 'player' : 'other';
      const ok = s.affection?.({ kind: 'partner', id: w.who, act, declined: !!why, why, leanBy }) ?? false;
      if (ok && why) {
        s.emote(w.who as PlaceId, 'frown');
        const line = declineSay(why, Math.random(), lastNo, w.who);
        lastNo = line.id;
        const speech = partnerSpeech(w.who, line.en);
        if (speech) onSay({ key: t, en: line.en, vi: line.vi, voice: speech.voice, targetId: w.who, westbay: speech.westbay });
        // (why and for how long, once the line is heard: at once it lay under the bubble)
        const reason = upsetText(w.who, why, person.name, t);
        if (speech) window.setTimeout(() => onToast(reason), AFFECTION_SAY_MS);
        else onToast(reason);
      } else if (ok) {
        // the partner's own lines first; a line with a clip is taken while another has none yet (core/town/affectionLines)
        const town = partnerVoice(w.who);
        const m = peekAudioManifest();
        const playable = town && m && m.size ? (l: AffectionLine) => hasShippedClip(m, lineClipKey(l, town)) : undefined;
        const line = affectionLine(w, act, Math.random(), lastYes, playable);
        if (line) lastYes = line.id;
        const speech = line ? partnerSpeech(w.who, line.en) : null;
        if (line && speech) onSay({ key: t, en: line.en, vi: line.vi, voice: speech.voice, targetId: w.who, westbay: speech.westbay });
        const r = recordAffection(w.who, t);
        // (in a good mood the day's first one counts twice: docs/mood.md §5)
        const more = r.first && r.points > 0 && hugFactor(mood) > 1 ? payGlad(w.who, r.points * (hugFactor(mood) - 1), t) : 0;
        if (r.first && r.points > 0) onToast(tl`${person.name} vui hẳn lên (+${r.points + more} thân thiết hôm nay)`);
      }
      onClose();
    },
    [stage, person, life, gender, onToast, onSay, onClose],
  );

  // Esc / Q close it, 1–7 pick
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key === 'Escape' || e.code === 'KeyQ') {
        e.preventDefault();
        onClose();
        return;
      }
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= acts.length) {
        e.preventDefault();
        run(acts[n - 1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [acts, run, onClose]);

  useEffect(() => {
    box.current?.querySelector<HTMLButtonElement>('.aff-act')?.focus({ preventScroll: true });
  }, [person]);

  if (!person || !at) return null;
  const label = (act: AffectionAct) => {
    if (act === 'hands' && person.who.kind === 'partner' && state.hands === person.who.who) return 'Buông tay';
    if (act === 'carry' && person.who.kind === 'kid' && state.carrying === person.who.id) return 'Đặt xuống';
    return actLabel(act);
  };
  return (
    <div ref={box} className="aff-wheel" role="dialog" aria-label={tl`Thân mật với ${asIs(person.name)}`} style={{ left: at.x - HALF, top: at.y - HALF, width: HALF * 2, height: HALF * 2 }}>
      <div className="aff-hub">
        {people.length > 1 ? (
          <button type="button" className="aff-who" onClick={() => setPick((p) => (p + 1) % people.length)} aria-label={tl`Đổi người: đang chọn ${asIs(person.name)}`}>
            <span>{person.name}</span>
          </button>
        ) : (
          <span className="aff-who is-still">
            {person.name}
          </span>
        )}
        <button type="button" className="aff-close" onClick={onClose} aria-label="Đóng">
          <Icon icon={X} size={18} />
        </button>
      </div>
      {acts.map((act, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / acts.length;
        return (
          <button
            key={act}
            type="button"
            className="aff-act"
            style={{ left: HALF + Math.cos(a) * RING, top: HALF + Math.sin(a) * RING }}
            onClick={() => run(act)}
            aria-keyshortcuts={String(i + 1)}
          >
            <Icon icon={ICONS[act]} size={20} />
            <span className="aff-act-label">{label(act)}</span>
          </button>
        );
      })}
    </div>
  );
}
