// Making up in person (docs/mood.md §5), for somebody cross about words or a jealousy: what do you say to them? Three
// English sentences (data/townMakeUp); the one that names what was wrong mends it everywhere (core/town/moodStore
// noteSorry), the other two leave them as they were for ten minutes. No AI and no voice. Also the quiet line of a
// person's page with the way in (MoodNote).

import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Check, HandHeart, X } from 'lucide-react';
import { nameOf } from '../../core/town/gossip';
import { temperOf, type PersonMood } from '../../core/town/mood';
import { cardMends, makeUpTopic } from '../../core/town/moodEffects';
import { moodNow, noteSorry, useMood } from '../../core/town/moodStore';
import { MAKE_UP, SAID_SET, type MakeUpKind, type MakeUpOption } from '../../data/townMakeUp';
import { tl, tr } from '../../i18n';
import { meaningUnder } from '../../i18n/meaning';
import { MoodIcon } from './MoodIcon';
import { moodFix, moodLine } from './moodText';
import './mood.css';

/** After a wrong word they want to be left alone this long (real ms; kept while the app is open). */
const WAIT_MS = 10 * 60_000;
const waits = new Map<string, number>();
const waiting = (who: string): boolean => Date.now() < (waits.get(who) ?? 0);

/**
 * One set of the topic, the options turned by the same draw. The meaning is looked up BEFORE the name goes in: filled
 * first it had no English entry and stayed Vietnamese in the English interface (owner 2026-12-19: "sao việt anh lẫn lộn").
 */
function draw(topic: keyof typeof MAKE_UP, other: string, at?: number): MakeUpOption[] {
  const sets = MAKE_UP[topic];
  const list = sets[at ?? Math.floor(Math.random() * sets.length)];
  const turn = Math.floor(Math.random() * list.length);
  return [...list.slice(turn), ...list.slice(0, turn)].map((o) => ({ ...o, text: o.text.replace('{other}', other), vi: tr(o.vi).replace('{other}', other) }));
}

/** What is seen after the pick. */
function seen(who: string, name: string, kind: MakeUpKind, more: boolean): string {
  if (kind === 'lazy') return tl`${name} gật đầu cho qua. Bạn xin lỗi mà chưa nói ra mình sai chuyện gì.`;
  if (kind === 'blame') return tl`${name} im lặng rất lâu. Câu đó chỉ làm ${name} giận thêm.`;
  if (more) return tl`${name} nhìn thẳng vào bạn, chờ nghe tiếp: lần sau thì sao?`;
  switch (temperOf(who)) {
    case 'fiery':
      return tl`${name} thở hắt ra rồi đấm nhẹ vào vai bạn. Hết giận.`;
    case 'joker':
      return tl`${name} phì cười, rồi lại trêu bạn như mọi khi.`;
    case 'soft':
      return tl`${name} cười, mắt còn hơi đỏ.`;
    default:
      return tl`${name} nhìn bạn một lúc lâu rồi gật đầu.`;
  }
}

export interface MakeUpProps {
  who: string;
  /** They have made up (the world reacts), or a word made it no better. */
  onSaid?: (ok: boolean) => void;
}

export default function MakeUp({ who, onSaid }: MakeUpProps) {
  // as it was when the two began to talk: the mood itself changes with the right word
  const [was] = useState<PersonMood>(() => moodNow(who));
  const name = nameOf(who) ?? '';
  const [round, setRound] = useState(0);
  const [options, setOptions] = useState(() => draw(makeUpTopic(was), (was.other && nameOf(was.other)) || 'them', was.said ? SAID_SET : undefined));
  const [picked, setPicked] = useState<{ o: MakeUpOption; done: boolean } | null>(null);
  const rounds = was.strength >= 3 ? 2 : 1;

  if (!picked && waiting(who)) return <p className="mood-said">{tl`${name} chưa muốn nghe. Để ${name} yên một lúc rồi thử lại.`}</p>;

  const pick = (o: MakeUpOption) => {
    if (picked?.done || (picked && picked.o.kind !== 'right')) return;
    const more = o.kind === 'right' && round + 1 < rounds;
    setPicked({ o, done: !more });
    if (o.kind !== 'right') waits.set(who, Date.now() + WAIT_MS);
    else if (!more) noteSorry(who, 'ok');
    if (more) {
      setRound(round + 1);
      // (snapping at them, or keeping a present or a trip from them: each has its own "next time")
      setOptions(draw('next', '', was.why === 'jealous-gift' || was.why === 'jealous-outing' ? 1 : 0));
    } else onSaid?.(o.kind === 'right');
  };
  const open = !picked || !picked.done;
  return (
    <div className="mood-make">
      {picked && (
        <div className={'mood-picked' + (picked.o.kind === 'right' ? ' is-ok' : ' is-bad')}>
          <Icon icon={picked.o.kind === 'right' ? Check : X} size={16} strokeWidth={3} />
          <p>
            <span lang="en">{picked.o.text}</span>
            {meaningUnder(picked.o.text, picked.o.vi) != null && <span className="mood-vi">{picked.o.vi}</span>}
          </p>
        </div>
      )}
      {picked && (
        <p className="mood-said" role="status">
          {seen(who, name, picked.o.kind, !picked.done)}
        </p>
      )}
      {open && (
        <div role="group" aria-label={tl`Nói gì với ${name}?`}>
          {!picked && <p className="mood-ask">{tl`Nói gì với ${name}?`}</p>}
          <ul className="mood-options">
            {options.map((o) => (
              <li key={o.text}>
                <button type="button" className="town-reply" onClick={() => pick(o)}>
                  <span className="town-reply-text" lang="en">
                    {o.text}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {picked?.done && picked.o.kind !== 'right' && <p className="mood-vi">{tl`Để ${name} yên một lúc rồi thử lại.`}</p>}
    </div>
  );
}

/** A person's page (Sổ tay, Hẹn hò & gia đình): how they feel about you, what would help, and "Xin lỗi" where words do. */
export function MoodNote({ who }: { who: string }) {
  const mood = useMood(who);
  const [open, setOpen] = useState(false);
  const line = moodLine(mood);
  if (!line && !open) return null;
  const fix = moodFix(mood, who);
  return (
    <div className="mood-note">
      {line && (
        <p className={'mood-line is-' + mood.mood}>
          <MoodIcon mood={mood.mood} size={15} />
          <span>{line}</span>
        </p>
      )}
      {fix && !open && <p className="mood-vi">{fix}</p>}
      {open ? (
        <MakeUp who={who} />
      ) : (
        cardMends(mood) && (
          <button type="button" className="btn btn-soft btn-sm" onClick={() => setOpen(true)}>
            <Icon icon={HandHeart} size={15} />
            Xin lỗi
          </button>
        )
      )}
    </div>
  );
}
