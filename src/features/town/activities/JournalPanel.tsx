// "Sổ tay" (docs/town.md §12 "Thân thiết"): every resident with the friendship score, and one page per resident:
// what the learner knows about them, what they remember about the learner, the gifts they said they like (only once
// heard), the next episode and what it waits for, the choices made. Also the one setting of the greetings. Opened from
// the HUD's "Chơi", and at a resident from their hearts (a conversation's header, the map card).

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Footprints, Headphones, KeyRound, MessageCircle } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { useTownOverview, useTownProgress } from '../../../core/town/store';
import { dueRelisten } from '../../../core/town/episodes';
import { goldNow } from '../../../core/town/goldNow';
import { goldWhy } from '../goldText';
import { blockText } from '../blockText';
import { blockFor } from '../blockFor';
import { useAiStatus } from '../../../core/ai';
import { useTownLife } from '../../../core/town/lifeStore';
import { canChatWith } from '../../chat/access';
import { TOWN_PLACES, townPlace } from '../../../data/town';
import type { PlaceId } from '../../../data/townWorld';
import { Hearts, HeartIcon, Portrait } from '../art';
import Bust from '../skin/Bust';
import { personStyle } from '../skin/person';
import { ADMIN } from '../../../core/admin';
import { cgOpen, cgRoutes } from '../../../core/town/cg';
import { useTownCg } from '../../../core/town/cgStore';
import { cgSrc } from '../cg/cgPicture';
import { goldText, heartsText, residentJournal, toNextText } from '../friends/friendModel';
import { setTownUi, useTownUi } from '../townUi';
import type { ActivityPanelProps } from './types';
import { MoodNote } from '../MakeUp';
import '../friends/friends.css';
import { tl, tr } from '../../../i18n';

const TASTE_LABEL = { loves: 'Rất thích', likes: 'Thích', dislikes: 'Không thích' } as const;

export default function JournalPanel({ focus, onTalk, onOpen }: ActivityPanelProps) {
  const [open, setOpen] = useState<string | null>(() => (focus && TOWN_PLACES.some((p) => p.id === focus) ? focus : null));
  return open ? <ResidentPage placeId={open} onBack={() => setOpen(null)} onTalk={onTalk} onChat={onOpen ? (id) => onOpen('chat', id) : undefined} onOpen={setOpen} /> : <ResidentList onOpen={setOpen} />;
}

function ResidentList({ onOpen }: { onOpen: (id: string) => void }) {
  const overview = useTownOverview();
  const ui = useTownUi();
  const progress = useTownProgress();
  const life = useTownLife();
  const [now] = useState(() => Date.now());
  // the closest friends first, then the town's order
  const rows = [...overview.places].sort((a, b) => b.friend.points - a.friend.points);
  return (
    <div className="town-journal">
      <ul className="town-journal-list" aria-label="Người dân">
        {rows.map((p) => (
          <li key={p.place.id}>
            <button type="button" className="town-journal-row" style={personStyle(p.place.id)} onClick={() => onOpen(p.place.id)}>
              <Portrait placeId={p.place.id as PlaceId} size={96} shape="card" frame="bust" />
              <span className="town-journal-who">
                <span className="town-journal-name">
                  {p.place.resident}
                  {dueRelisten(progress, p.place.id, now) && (
                    <span className="town-journal-due" title="Có tập nghe lại">
                      <Icon icon={Headphones} size={15} />
                      <span className="sr-only">Có tập nghe lại</span>
                    </span>
                  )}
                </span>
                {/* one short line: the hearts are on the picture, what the next episode waits for is on their page */}
                <span className="town-journal-sub">{blockFor(life, p.place.id, now) ? 'Chưa tiếp bạn' : p.friend.points > 0 ? p.friend.title : 'Chưa quen'}</span>
                {p.friend.hearts > 0 && <span className="sr-only">{heartsText(p.friend.hearts, p.friend.gold)}</span>}
              </span>
              {p.friend.hearts > 0 && (
                <span className="town-journal-hearts" aria-hidden="true">
                  <HeartIcon on gold={p.friend.gold > 0} size={14} />
                  <span className="tabular">{p.friend.gold > 0 ? p.friend.gold : p.friend.hearts}</span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <label className="town-journal-setting">
        <input type="checkbox" checked={ui.greet} onChange={(e) => setTownUi({ greet: e.target.checked })} />
        <span>
          Lời chào của cư dân
          <span className="town-journal-sub">Lại gần ai đó, họ chào bạn một câu (cần bật âm thanh trò chơi).</span>
        </span>
      </label>
      <p className="town-friend-note">Thân thiết là điểm trò chơi: nghe ai nhiều thì thân với người đó. Không phải thước đo khả năng nghe.</p>
    </div>
  );
}

/** The last big moment lived through with this person (core/town/cg), as the picture of their page; null = none yet. */
function useMoment(placeId: string): string | null {
  const seen = useTownCg();
  const life = useTownLife();
  const cgs = [...cgRoutes()].find(([id]) => id === placeId)?.[1] ?? [];
  const last = cgs.filter((c) => cgOpen(c, seen, life, ADMIN) && cgSrc(c.id)).at(-1);
  return last ? cgSrc(last.id) : null;
}

/** Everybody's face in a row: the way from one person's page to the next. */
function Faces({ at, onOpen }: { at: string; onOpen: (id: string) => void }) {
  const overview = useTownOverview();
  const rows = [...overview.places].sort((a, b) => b.friend.points - a.friend.points);
  return (
    <nav className="game-faces" aria-label="Người dân">
      {rows.map((p) => (
        <button key={p.place.id} type="button" className="game-face" aria-current={p.place.id === at ? 'page' : undefined} aria-label={p.place.resident} title={p.place.resident} onClick={() => onOpen(p.place.id)}>
          <Portrait placeId={p.place.id as PlaceId} size={48} shape="card" />
        </button>
      ))}
    </nav>
  );
}

function ResidentPage({ placeId, onBack, onTalk, onChat, onOpen }: { placeId: string; onBack: () => void; onOpen: (id: string) => void; onTalk?: (placeId: string, opts?: { relisten?: boolean; gold?: boolean }) => void; onChat?: (placeId: string) => void }) {
  const progress = useTownProgress();
  const life = useTownLife();
  const aiOn = useAiStatus().configured;
  const [now] = useState(() => Date.now());
  const block = blockFor(life, placeId, now);
  const j = residentJournal(progress, placeId, now, block ? blockText(block, townPlace(placeId)?.resident ?? '') : null);
  // "Nhắn tin" only once it can be used (an AI key, close enough: features/chat/access); otherwise not shown at all
  const chatOpen = aiOn && canChatWith(placeId, progress, life, now);
  const backRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
  }, [placeId]);
  const nothing = j.about.length === 0 && j.remembers.length === 0 && j.gifts.length === 0 && j.choices.length === 0;
  const canGo = j.next.status === 'ready';
  const gold = goldText(j.friend, j.resident);
  const moment = useMoment(placeId);
  // the person's private episode (docs/town.md §45), from ten golden hearts: shown only once there is something to say
  const goldPage = (() => {
    const g = goldNow(placeId, now);
    return g && g.status.status !== 'locked' ? g : null;
  })();
  return (
    <div className="town-journal is-person" style={personStyle(placeId)}>
      <div className="game-person-nav">
        <button ref={backRef} type="button" className="btn btn-ghost btn-sm town-journal-back" onClick={onBack}>
          <Icon icon={ArrowLeft} size={15} />
          Mọi người
        </button>
        <Faces at={placeId} onOpen={onOpen} />
      </div>
      <div className={'game-person-pic' + (moment ? ' has-moment' : '')}>
        {moment ? <img src={moment} alt="" decoding="async" /> : <Bust key={placeId} who={placeId as PlaceId} mood={j.friend.hearts >= 3 ? 'happy' : 'neutral'} />}
        <h3 className="game-plate town-journal-title">
          <span className="game-plate-name">{j.resident}</span>
        </h3>
      </div>
      <div className="game-person-side">
      <header className="town-journal-head">
        <div className="town-journal-who">
          <Hearts value={j.friend.hearts} gold={j.friend.gold} name={j.resident} size={22} />
          <span className="town-journal-sub">
            {j.friend.points > 0 ? tl`${j.resident} coi bạn là ${j.friend.title}. ${toNextText(j.friend)}` : tl`Chưa quen. Nghe ${j.resident} kể chuyện để thân hơn.`}
          </span>
          {gold && <span className="town-journal-sub">{gold}</span>}
          <MoodNote key={placeId} who={placeId} />
          {onChat && chatOpen && (
            <button type="button" className="btn btn-soft btn-sm town-journal-chat" onClick={() => onChat(placeId)}>
              <Icon icon={MessageCircle} size={15} />
              Nhắn tin
            </button>
          )}
        </div>
      </header>

      <section className="town-journal-sec game-paper game-card" aria-label="Tập tiếp theo">
        <h4 className="town-build-h">Tập tiếp theo</h4>
        <p className="town-journal-text">{j.next.text}</p>
        {canGo && onTalk && (
          <button type="button" className="btn btn-primary" onClick={() => onTalk(placeId)}>
            <Icon icon={Footprints} size={15} />
            Tới gặp {j.resident}
          </button>
        )}
      </section>

      {goldPage && onTalk && (
        <section className="town-journal-sec" aria-label={tl`Chuyện riêng của ${j.resident}`}>
          <h4 className="town-build-h">{tl`Chuyện riêng của ${j.resident}`}</h4>
          <p className="town-journal-text">
            {goldPage.status.status === 'done' ? tl`Bạn đã nghe: ${tr(goldPage.episode.title)}.` : goldPage.status.status === 'open' ? tl`${j.resident} muốn kể bạn nghe một chuyện: ${tr(goldPage.episode.title)}.` : goldWhy(goldPage.status, j.resident)}
          </p>
          {goldPage.status.status === 'done' && goldPage.episode.gold?.kept && <p className="town-journal-text">{tr(goldPage.episode.gold.kept)}</p>}
          {goldPage.status.status !== 'done' && (
            <button type="button" className="btn btn-soft btn-sm" disabled={goldPage.status.status !== 'open'} onClick={() => onTalk(placeId, { gold: true })}>
              <Icon icon={KeyRound} size={15} />
              {tl`Chuyện riêng của ${j.resident}`}
            </button>
          )}
        </section>
      )}

      {j.relisten && onTalk && (
        <section className="town-journal-sec" aria-label="Nghe lại">
          <h4 className="town-build-h">Nghe lại</h4>
          <p className="town-journal-text">{j.relisten.gold ? tl`Đến hạn nghe lại chuyện riêng: ${j.relisten.title}. Nghe lại đúng hẹn để nhớ lâu, không bắt buộc.` : tl`Đến hạn nghe lại Tập ${j.relisten.order}: ${j.relisten.title}. Nghe lại đúng hẹn để nhớ lâu, không bắt buộc.`}</p>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => onTalk(placeId, { relisten: true })}>
            <Icon icon={Headphones} size={15} />
            {j.relisten.gold ? tl`Nghe lại chuyện riêng` : tl`Nghe lại Tập ${j.relisten.order}`}
          </button>
        </section>
      )}

      {j.about.length > 0 && (
        <section className="town-journal-sec">
          <h4 className="town-build-h">Bạn biết về {j.resident}</h4>
          <ul className="town-journal-facts">
            {j.about.map((f) => (
              <li key={f.id}>{f.vi}</li>
            ))}
          </ul>
        </section>
      )}
      {j.gifts.length > 0 && (
        <section className="town-journal-sec">
          <h4 className="town-build-h">Quà</h4>
          <ul className="town-journal-facts">
            {j.gifts.map((g) => (
              <li key={g.gift.id}>
                <span>
                  <span className={'town-journal-taste is-' + g.taste}>{TASTE_LABEL[g.taste]}:</span> {g.gift.name}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {j.remembers.length > 0 && (
        <section className="town-journal-sec">
          <h4 className="town-build-h">{j.resident} nhớ về bạn</h4>
          <ul className="town-journal-facts">
            {j.remembers.map((f) => (
              <li key={f.id}>{f.vi}</li>
            ))}
          </ul>
        </section>
      )}
      {j.choices.length > 0 && (
        <section className="town-journal-sec">
          <h4 className="town-build-h">Bạn đã chọn</h4>
          <ul className="town-journal-facts">
            {j.choices.map((c) => (
              <li key={c.episode + c.intent}>
                <span className="town-journal-sub">{c.episode}</span>
                <span>
                  {c.intent}: “{c.vi}”
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {nothing && <p className="town-build-hint">Sổ tay còn trống. Điều {j.resident} kể, món {j.resident} thích và lựa chọn của bạn sẽ được ghi ở đây.</p>}
      </div>
    </div>
  );
}
