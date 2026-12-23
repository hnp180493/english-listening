// "Nhắn tin" (docs/chat.md): a panel of the town (the HUD menu, a resident's page in the Sổ tay) where the learner
// texts the town's people in English through their own AI key, as writing practice. Without a key it says so in one
// line and links to Cài đặt → Trợ lý AI; nothing else happens. The list of people, then one chat; leaving a chat
// where something was sent shows a short summary of what the AI noticed.

import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { ChevronRight, Heart, X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { useAiStatus } from '../../core/ai';
import { CATEGORY_LABEL } from '../../core/chat/notes';
import { useChatThreads } from '../../core/chat/store';
import { REACTION_EMOJI } from '../../core/chat/reactions';
import { voiceView } from '../../core/chat/voice';
import { lastAt, threadOf } from '../../core/chat/threads';
import { useTownLife } from '../../core/town/lifeStore';
import { useTownProgress } from '../../core/town/store';
import { useTownUi } from '../town/townUi';
import { hrefFor } from '../../core/nav';
import { Portrait } from '../town/art';
import type { PlaceId } from '../../data/townWorld';
import type { ActivityPanelProps } from '../town/activities/types';
import { chatName } from './context';
import { useMoods } from '../../core/town/moodStore';
import { CALM_MOOD } from '../../core/town/mood';
import { moodWord } from '../town/moodText';
import { MoodIcon } from '../town/MoodIcon';
import { calmFace } from '../town/moodText';
import { unreadCount } from '../../core/chat/pings';
import { sendDuePartnerTexts } from './partnerTexts';
import { CHAT_UNLOCK_HEARTS, chatPartners, chatPeople } from './access';
import { setVoiceMessagesOn, useHears, useVoiceMessagesOn } from './voiceOn';
import ChatThread from './ChatThread';
import { visitTally, type ChatVisit } from './visit';
import './chat.css';
import { getLang, tl, tr } from '../../i18n';

export default function ChatPanel({ focus }: ActivityPanelProps) {
  const status = useAiStatus();
  const life = useTownLife();
  const progress = useTownProgress();
  const [now] = useState(() => Date.now());
  // only the people close enough (./access): the others are not listed at all
  const people = useMemo(() => chatPeople(progress, life, now), [progress, life, now]);
  const [open, setOpen] = useState<string | null>(() => (focus && people.includes(focus) ? focus : null));
  const [summary, setSummary] = useState<ChatVisit | null>(null);
  const chatWide = useTownUi().chatWide;
  const homeRef = useRef<HTMLDivElement>(null);
  // back from a chat: the list (and its summary) from the top, not where the chat was scrolled to
  useEffect(() => {
    if (!open) homeRef.current?.closest('.town-build-body')?.scrollTo({ top: 0 });
  }, [open]);
  // opening Nhắn tin is the learner's action: a partner's due text is written now (once), never in the background
  useEffect(() => {
    if (status.configured) void sendDuePartnerTexts(progress, life, Date.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per opening, with the values the panel opened with
  }, [status.configured]);
  if (!status.configured) {
    return (
      <div className="chat-setup callout callout-warn" role="alert">
        <p className="chat-setup-line">Nhắn tin bằng tiếng Anh với người trong thị trấn cần key AI của bạn trong Cài đặt → Trợ lý AI.</p>
        <a className="btn btn-primary" href={hrefFor('settings', { section: 'ai' })}>
          Mở Cài đặt AI
        </a>
      </div>
    );
  }
  // ⤢ on a wide screen (../town/SheetWide, owner 2026-12-19 "giống messenger này nè"): the people on the left, the
  // chat on the right, over the whole stage. A phone keeps one at a time (the button is hidden there).
  const split = chatWide && typeof window !== 'undefined' && !!window.matchMedia?.('(min-width: 721px)').matches;
  if (split && people.length > 0) {
    return (
      <div className="chat-split">
        <div ref={homeRef} className="chat-split-list">
          {summary && <VisitSummary visit={summary} onClose={() => setSummary(null)} />}
          <ContactList
            people={people}
            now={now}
            active={open}
            onOpen={(who) => {
              setSummary(null);
              setOpen(who);
            }}
            partners={chatPartners(life, now)}
          />
          <VoiceSwitch />
        </div>
        <div className="chat-split-main">
          {open ? (
            <ChatThread
              key={open}
              who={open}
              split
              onBack={(visit) => {
                setSummary(visit.reviews.length > 0 ? visit : null);
                setOpen(null);
              }}
            />
          ) : (
            <p className="chat-split-empty">Chọn một người bên trái để nhắn tin.</p>
          )}
        </div>
      </div>
    );
  }
  if (open) {
    return (
      <ChatThread
        key={open}
        who={open}
        onBack={(visit) => {
          setSummary(visit.reviews.length > 0 ? visit : null);
          setOpen(null);
        }}
      />
    );
  }
  return (
    <div ref={homeRef} className="chat-home">
      {summary && <VisitSummary visit={summary} onClose={() => setSummary(null)} />}
      {people.length > 0 ? (
        <>
          <ContactList people={people} now={now} onOpen={setOpen} partners={chatPartners(life, now)} />
          <VoiceSwitch />
        </>
      ) : (
        // only reachable by an address (?activity=chat): the menu hides the panel until somebody is close enough
        <p className="chat-setup-line">{tl`Thân từ ${CHAT_UNLOCK_HEARTS} tim với ai thì nhắn tin được với người đó.`}</p>
      )}
      <details className="how chat-how">
        <summary>Nhắn tin hoạt động thế nào?</summary>
        <p>Mỗi tin bạn gửi là hai lượt gọi AI bằng key của bạn: một lượt để nhân vật trả lời, một lượt riêng để xem lại câu bạn viết. Tin chỉ có một từ thì không xem lại.</p>
        <p>Lỗi không hiện giữa cuộc trò chuyện. Tin có lỗi sẽ có một chấm cam nhỏ; tin không sai nhưng có thể viết tự nhiên hơn có chấm hồng: bấm vào để xem. Câu có lỗi thật vào mục Câu trong game để bạn viết lại (tối đa 4 câu mỗi ngày).</p>
        <p>Tin thoại đọc bằng giọng đang chọn trong Cài đặt. Chỉ khi bạn chọn giọng AI tính phí, lần đầu nghe một tin (và lần đầu bấm Rõ từng từ) mới tốn một lượt tạo giọng.</p>
        <p>{tl`Nhắn được với người yêu và những ai đã thân từ ${CHAT_UNLOCK_HEARTS} tim.`}</p>
        <p>AI có thể sai. Đây là luyện viết khi nhắn tin, không phải bài kiểm tra trình độ.</p>
      </details>
    </div>
  );
}

/** Voice messages on this browser: on, off, or not possible here. */
function VoiceSwitch() {
  const on = useVoiceMessagesOn();
  const can = useHears() !== 'no';
  return (
    <label className="chat-voice-switch">
      <span className="chat-voice-switch-text">
        <span>Nhận tin thoại</span>
        <span className="meta">{can ? 'Thỉnh thoảng họ gửi tiếng, nghe xong mới hiện chữ. Chỉ lưu trên máy này.' : 'Trình duyệt này không có giọng tiếng Anh, nên tin nào cũng là chữ.'}</span>
      </span>
      <input type="checkbox" role="switch" className="switch" checked={on && can} disabled={!can} onChange={(e) => setVoiceMessagesOn(e.target.checked)} />
    </label>
  );
}

function ContactList({ people, now, onOpen, partners, active = null }: { people: readonly string[]; now: number; onOpen: (who: string) => void; partners: readonly string[]; active?: string | null }) {
  const threads = useChatThreads();
  const moods = useMoods(people);
  const voiceOn = useVoiceMessagesOn();
  const hears = useHears();
  // the one(s) the learner is with first, then the latest chats, then the town's order
  const rows = useMemo(() => {
    const order = new Map(people.map((p, i) => [p, i]));
    // the newest conversation first, like a messenger (owner 2026-12-19: "chat nhân vật cần hiện theo người chat gần nhất")
    return [...people].sort((a, b) => lastAt(threads, b) - lastAt(threads, a) || Number(partners.includes(b)) - Number(partners.includes(a)) || (order.get(a) ?? 0) - (order.get(b) ?? 0));
  }, [people, partners, threads]);
  return (
    <ul className="chat-contacts" aria-label="Người bạn có thể nhắn">
      {rows.map((who) => {
        const msgs = threadOf(threads, who).msgs;
        const last = msgs[msgs.length - 1];
        const name = chatName(who);
        const mood = moods[who] ?? CALM_MOOD;
        // messages not opened yet on this browser (core/chat/pings): a dot and the name in bold
        const unread = unreadCount(threads, who, now);
        return (
          <li key={who}>
            <button type="button" className={'chat-contact' + (unread > 0 ? ' is-unread' : '') + (active === who ? ' is-active' : '')} aria-current={active === who || undefined} onClick={() => onOpen(who)} aria-label={unread > 0 ? tl`${name}: ${unread} tin chưa đọc` : undefined}>
              <Portrait placeId={who as PlaceId} name={name} size={40} mood={calmFace(mood, last?.from === 'them' ? last.mood : last?.ended)} />
              <span className="chat-contact-text">
                <span className="chat-contact-name">
                  {name}
                  {partners.includes(who) && <Icon icon={Heart} size={13} className="chat-contact-heart" aria-label="Người yêu của bạn" />}
                  {mood.mood !== 'calm' && (
                    <span className="chat-contact-mood">
                      <MoodIcon mood={mood.mood} size={13} />
                      {moodWord(mood)}
                    </span>
                  )}
                </span>
                {last ? (
                  <span className="chat-contact-last" lang="en">
                    {last.ended && last.react?.r ? tl`${name} đã thả ${REACTION_EMOJI[last.react.r]}` : last.from === 'me' ? `${tr('Bạn')}: ${last.text}` : voiceView(last, { on: voiceOn, hears, heard: false }) !== 'text' ? tr('Tin thoại') : last.text}
                  </span>
                ) : (
                  <span className="chat-contact-last is-empty">Chưa nhắn tin</span>
                )}
              </span>
              {last && <span className="chat-contact-when meta">{shortWhen(lastAt(threads, who), now)}</span>}
              {unread > 0 && <span className="chat-contact-dot" aria-hidden="true" />}
              <Icon icon={ChevronRight} size={16} className="chat-contact-go" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** "14:05" today, "Hôm qua", else "3/12" (English: "Dec 3", never a day that reads as a month). */
function shortWhen(at: number, now: number): string {
  const d = new Date(at);
  const n = new Date(now);
  if (d.toDateString() === n.toDateString()) return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const y = new Date(now - 86_400_000);
  if (d.toDateString() === y.toDateString()) return tr('Hôm qua');
  if (getLang() === 'en') return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

/** What one chat left: messages sent, what the AI noticed (kinds of errors), the sentences coming back in Ôn tập. */
function VisitSummary({ visit, onClose }: { visit: ChatVisit; onClose: () => void }) {
  // (the reviews still on their way are counted as they land: ./visit)
  const [, landed] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    let on = true;
    for (const r of visit.reviews) if (!r.done) void r.coming.then(() => on && landed());
    return () => {
      on = false;
    };
  }, [visit]);
  const { sent, waiting, missed, noted, enrolled, cats } = visitTally(visit);
  return (
    <section className="chat-summary" aria-label="Tóm tắt lần nhắn tin">
      <div className="chat-summary-head">
        <h3 className="chat-summary-title">{tl`Vừa nhắn với ${chatName(visit.who)}`}</h3>
        <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={onClose} aria-label="Đóng tóm tắt">
          <Icon icon={X} size={16} />
        </button>
      </div>
      <p className="chat-summary-line">
        {noted > 0
          ? tl`${sent} tin, AI thấy ${noted} tin có thể viết tốt hơn.`
          : waiting > 0
            ? tl`${sent} tin. AI đang xem lại câu bạn viết…`
            : missed > 0
              ? tl`${sent} tin.`
              : tl`${sent} tin. AI không thấy chỗ nào cần sửa.`}
      </p>
      {missed > 0 && <p className="chat-summary-line meta">{tl`${missed} tin AI chưa xem lại được, nên nếu có lỗi thì chưa hiện.`}</p>}
      {cats.length > 0 && (
        <ul className="chat-summary-cats">
          {cats.map(([cat, n]) => (
            <li key={cat} className="chip">
              {tr(CATEGORY_LABEL[cat])}
              {n > 1 ? ` ×${n}` : ''}
            </li>
          ))}
        </ul>
      )}
      {enrolled > 0 && <p className="chat-summary-line meta">{tl`${enrolled} câu đã vào mục Câu trong game để bạn viết lại.`}</p>}
      <p className="chat-summary-note meta">AI phát hiện, có thể sai. Vài tin nhắn chưa đủ để nói về trình độ.</p>
    </section>
  );
}
