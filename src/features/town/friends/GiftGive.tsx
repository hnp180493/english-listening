// "Tặng quà": pick one of the gifts in hand for a resident (one a day each), then hear how they take it (their voiced
// reaction, in their voice) and see what it did to the friendship. The words of the reaction come after it is heard,
// on a tap ("Xem chữ"): listening first. Used in the gift sheet (standing next to someone) and in the result card of a
// conversation.

import { useEffect, useState } from 'react';
import { Eye, Gift, RotateCcw, ShoppingBag } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { giftedToday, giftsInHand } from '../../../core/town/friendship';
import { giveTownGift, useTownProgress, type TownGiftGive } from '../../../core/town/store';
import { loadTownLife, noteJealousy } from '../../../core/town/lifeStore';
import { relationsOf } from '../../../core/town/life';
import { giftPoints, isUpset } from '../../../core/town/moodEffects';
import { moodNow, noteGift } from '../../../core/town/moodStore';
import { townPlace } from '../../../data/town';
import { cityPerson } from '../../../core/town/cityPeople';
import { SoundBars } from '../art';
import { giftReaction, pointsText, type GiftReactionView } from './friendModel';
import { useSaidLine } from './useSaidLine';
import { useShortcuts } from '../../../components/useShortcuts';
import './friends.css';
import { tl, tr } from '../../../i18n';
import { meaningUnder } from '../../../i18n/meaning';

export interface GiftGiveProps {
  placeId: string;
  /** A gift was given: the world reacts (an emote over their head, the points). */
  onGiven?: (r: Extract<TownGiftGive, { ok: true }>, view: GiftReactionView) => void;
  /** "Tới Tiệm quà" (no gift in hand). */
  onShop?: () => void;
}

export default function GiftGive({ placeId, onGiven, onShop }: GiftGiveProps) {
  const progress = useTownProgress();
  // a town resident, or a Westbay person who can be courted (docs/marriage-plan.md §7)
  const resident = townPlace(placeId)?.resident ?? cityPerson(placeId)?.name ?? '';
  // the taste is never shown before the gift: it is what they said in their talks (the Sổ tay keeps it)
  const [given, setGiven] = useState<{ r: Extract<TownGiftGive, { ok: true }>; view: GiftReactionView } | null>(null);
  const [showText, setShowText] = useState(false);
  const voice = useSaidLine();
  const { play } = voice;
  const [now] = useState(() => Date.now());

  // the reaction plays as soon as the gift is given (a click: the clip may load)
  const reaction = given?.r.reaction ?? null;
  useEffect(() => {
    if (reaction) void play(reaction, placeId);
  }, [reaction, placeId, play]);
  // the shared practice keys (nghe lại / nghe chậm) replay the reaction, as its button does (owner, 2026-12-12: "lại
  // không xài được shortcut để nghe lại?")
  useShortcuts(
    {
      replay: () => {
        if (reaction) void play(reaction, placeId);
      },
      slow: () => {
        if (reaction) void play(reaction, placeId);
      },
    },
    { enabled: !!reaction && voice.canSpeak, priority: 1 },
  );

  if (given) {
    const { r, view } = given;
    return (
      <div className="town-gift-said" aria-live="polite">
        <p className={'town-gift-title is-' + r.taste}>{view.title}</p>
        {r.reaction && (
          <div className={'town-bubble' + (voice.sounding ? ' is-live' : '')}>
            <SoundBars on={voice.sounding} />
            <span className="town-bubble-text">{voice.playing ? tl`${resident} đang nói…` : tl`${resident} vừa nói.`}</span>
            <div className="town-bubble-actions">
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => void play(r.reaction!, placeId)} disabled={!voice.canSpeak}>
                <Icon icon={RotateCcw} size={15} />
                Nghe lại
              </button>
              {!showText && (
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowText(true)}>
                  <Icon icon={Eye} size={15} />
                  Xem chữ
                </button>
              )}
            </div>
          </div>
        )}
        {r.reaction && showText && (
          <div className="town-gift-text">
            <p className="town-said-plain" lang="en">
              {r.reaction.text}
            </p>
            {meaningUnder(r.reaction.text, tr(r.reaction.vi)) != null && <p className="town-ep-vi">{r.reaction.vi}</p>}
          </div>
        )}
        <p className="town-gift-points">{r.points !== 0 ? pointsText(r.points) : 'Thân thiết đã đủ, không đổi.'}</p>
      </div>
    );
  }

  if (giftedToday(progress, placeId, now)) return <p className="town-build-hint">Hôm nay bạn đã tặng {resident} một món rồi. Mai tặng tiếp nhé.</p>;

  const held = giftsInHand(progress);
  if (held.length === 0) {
    return (
      <div className="town-gift-empty">
        <p className="town-build-hint">Bạn chưa có món quà nào. Quà mua bằng xu ở Tiệm quà; người dân từng nói họ thích gì, nghe kỹ là chọn đúng.</p>
        {onShop && (
          <button type="button" className="btn btn-sm" onClick={onShop}>
            <Icon icon={ShoppingBag} size={15} />
            Tới Tiệm quà
          </button>
        )}
      </div>
    );
  }

  const give = (giftId: string) => {
    // cross with the learner: only a present they love says anything, the others count for half (docs/mood.md §5)
    const mood = moodNow(placeId);
    const cross = isUpset(mood);
    const got = giveTownGift(placeId, giftId, Date.now(), (taste, n) => giftPoints(mood, taste, n));
    if (!got.ok) return;
    noteGift(placeId, got.taste);
    // (their cheerful line would not fit a cold face)
    const r = cross && got.taste !== 'loves' ? { ...got, reaction: null } : got;
    // married life (docs/marriage-plan.md §5): a gift to somebody the partner could be jealous of
    noteJealousy(placeId, 'gift');
    // a loved gift makes them blush only when the learner is courting or married to them (friendModel giftReaction)
    const usual = giftReaction(r.taste, resident, relationsOf(loadTownLife(), Date.now()).active.some((u) => u.who === placeId));
    const view: GiftReactionView = !cross
      ? usual
      : r.taste === 'loves'
        ? { emote: 'meh', mood: 'neutral', title: tl`${resident} cầm món quà lâu hơn bình thường. Bớt giận, nhưng chưa hết.` }
        : { emote: 'frown', mood: 'pout', title: tl`${resident} cất món quà đi mà không nhìn bạn. Quà không thay được lời xin lỗi.` };
    setGiven({ r, view });
    onGiven?.(r, view);
  };

  return (
    <div className="town-gift-pick">
      <p className="town-build-hint">Mỗi ngày tặng mỗi người một món. Chọn món {resident} từng nói là thích.</p>
      <ul className="town-gift-list" aria-label="Quà đang có">
        {held.map(({ gift, n }) => (
          <li key={gift.id}>
            <button type="button" className="town-gift-row" onClick={() => give(gift.id)}>
              <span className="town-gift-icon" aria-hidden="true">
                <Icon icon={Gift} size={18} />
              </span>
              <span className="town-gift-name">{gift.name}</span>
              {n > 1 && <span className="town-gift-n tabular">×{n}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
