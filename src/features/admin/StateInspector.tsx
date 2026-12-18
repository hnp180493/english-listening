// "Rà trạng thái một người" (`#/duyet-k7q2m9x4?state=zoe`; owner, 2026-12-18): why the game behaves as it does for one
// person, in plain words, from the stored data. READ ONLY (./stateSource never writes): the REAL data by default, or the
// sandbox's. The facts come from ./stateInspect, which asks the game's own functions.

import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { getLang, tl } from '../../i18n';
import type { EpisodeBlock } from '../../core/town/episodeBlock';
import { moodWord } from '../town/moodText';
import { inspectablePeople } from './statePeople';
import { declineWord, explainPerson, type StateView } from './stateInspect';
import { hasData, readState, type Source } from './stateSource';

const param = (name: string): string => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get(name) ?? '';

/** Put `?state=` (and the source) in the address without reloading, so the view can be sent as a link. */
function remember(who: string, source: Source): void {
  const [path, q = ''] = window.location.hash.split('?');
  const p = new URLSearchParams(q);
  p.set('state', who);
  if (source === 'sandbox') p.set('src', 'sandbox');
  else p.delete('src');
  window.history.replaceState(null, '', `${path}?${p.toString()}`);
}

const locale = () => (getLang() === 'en' ? 'en-GB' : 'vi-VN');
const when = (at: number): string => new Date(at).toLocaleString(locale(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const duration = (ms: number): string => {
  const min = Math.round(ms / 60_000);
  return min < 120 ? tl`${min} phút` : tl`${Math.round(min / 6) / 10} giờ`;
};

function blockWords(b: EpisodeBlock): string {
  const why = b.why === 'shop' ? tl`cửa hàng đóng` : tl`giữ khoảng cách`;
  return b.days === null ? tl`bị chặn: ${why}` : tl`bị chặn: ${why} (còn khoảng ${b.days} ngày)`;
}

export default function StateInspector() {
  const people = useMemo(() => inspectablePeople(), []);
  const [who, setWho] = useState(() => {
    const p = param('state');
    return people.some((x) => x.id === p) ? p : (people.find((x) => x.id === 'cinema')?.id ?? people[0].id);
  });
  const [source, setSource] = useState<Source>(() => (param('src') === 'sandbox' ? 'sandbox' : 'real'));
  const [tick, setTick] = useState(0);
  const present = hasData(source);
  const view = useMemo(() => {
    void tick;
    return present ? explainPerson(readState(who, source)) : null;
  }, [who, source, tick, present]);

  const change = (w: string, s: Source) => {
    setWho(w);
    setSource(s);
    remember(w, s);
  };

  return (
    <div className="stack-md adm-state">
      <p className="adm-scene">Chỉ đọc, không ghi gì. Mặc định đọc dữ liệu thật của bạn; chọn "Sandbox" để đọc dữ liệu của chế độ admin. Link riêng: thêm ?state=zoe vào địa chỉ trang này.</p>
      <div className="adm-bar">
        <label className="adm-field">
          <span className="adm-label">Người</span>
          <select className="select" value={who} onChange={(e) => change(e.target.value, source)}>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.city ? tl`${p.name} (Westbay)` : p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="adm-field">
          <span className="adm-label">Đọc dữ liệu</span>
          <select className="select" value={source} onChange={(e) => change(who, e.target.value === 'sandbox' ? 'sandbox' : 'real')}>
            <option value="real">Thật (của bạn)</option>
            <option value="sandbox">Sandbox (chế độ admin)</option>
          </select>
        </label>
        <button type="button" className="btn btn-soft" onClick={() => setTick((n) => n + 1)}>
          <RefreshCw size={16} aria-hidden /> Đọc lại
        </button>
      </div>
      {!view ? <p className="adm-scene">Chưa có dữ liệu trò chơi ở nguồn này.</p> : <Body v={view} />}
    </div>
  );
}

function Body({ v }: { v: StateView }) {
  const h = v.hearts;
  const mood = v.mood.mood;
  return (
    <div className="stack-md">
      <section className="adm-state-card" aria-label={v.name}>
        <h3 className="adm-state-h">{v.name}</h3>
        <dl className="adm-state-dl">
          <dt>Quan hệ</dt>
          <dd>{v.relationText}</dd>
          <dt>Tim</dt>
          <dd>
            {h.cap !== null && h.uncappedHearts !== h.hearts ? tl`${h.hearts} tim (bị chặn trần: thật ra ${h.uncappedHearts}), ${h.title}` : tl`${h.hearts} tim, ${h.title}`}
            {h.gold > 0 && tl` · ${h.gold} tim vàng`}
          </dd>
          <dt>Ôm hôn</dt>
          <dd>{v.affection.hugRefused ? tl`${v.affection.stage}; hôm nay họ từ chối vì ${v.affection.hugRefused}` : v.affection.stage}</dd>
          <dt>Tâm trạng</dt>
          <dd>
            {mood.strength === 0 ? tl`bình thường` : tl`${moodWord(mood)} (mức ${mood.strength})`}
            {mood.decline && tl` · quay lưng: ${declineWord(mood.decline)}`}
          </dd>
          <dt>Tập tiếp theo</dt>
          <dd>{v.guide.block ? blockWords(v.guide.block) : v.guide.next || tl`không có`}</dd>
          <dt>Hướng dẫn chỉ tới</dt>
          <dd>
            {v.guide.points || tl`không ai`}
            {v.guide.without && v.guide.without !== v.guide.points && tl` (nếu không chặn: ${v.guide.without})`}
          </dd>
        </dl>
        {v.windows.length > 0 && (
          <ul className="adm-state-list" aria-label="Đang chờ / từ chối">
            {v.windows.map((w) => (
              <li key={w.id}>{w.text}</li>
            ))}
          </ul>
        )}
      </section>

      <details className="how">
        <summary>{tl`Lịch sử quan hệ (${v.unions.length} lần, ${v.history.length} sự kiện)`}</summary>
        {v.unions.length === 0 ? (
          <p className="adm-scene">Chưa từng hẹn hò.</p>
        ) : (
          <ul className="adm-state-list">
            {v.unions.map((u) => (
              <li key={u.start}>
                {tl`Bắt đầu ${when(u.start)}`}
                {u.ended ? tl`; kết thúc: ${u.ended}` : tl`; đang diễn ra`}
                {u.why && tl`; lý do: ${u.why}`}
              </li>
            ))}
          </ul>
        )}
        <ul className="adm-state-list">
          {v.history.map((r) => (
            <li key={`${r.at}-${r.what}`}>
              <span className="adm-who">{when(r.at)}</span> {r.what}
              {r.detail && ` · ${r.detail}`}
              {r.gameDay !== null && tl` · ngày game ${r.gameDay}, cách đây ${r.daysAgo} ngày game`}
            </li>
          ))}
        </ul>
        {v.clock.unstamped > 0 && <p className="adm-scene">{tl`${v.clock.unstamped} sự kiện chưa có mốc giờ game trên máy này: mọi lời chờ của chúng chưa bắt đầu đếm.`}</p>}
      </details>

      <details className="how">
        <summary>Tâm trạng và nguyên nhân</summary>
        {v.mood.causes.length === 0 ? (
          <p className="adm-scene">Không có gì làm họ buồn hay vui: bình thường.</p>
        ) : (
          <ul className="adm-state-list">
            {v.mood.causes.map((c) => (
              <li key={`${c.cause.why}-${c.cause.since}`}>
                {tl`${moodWord(c.cause)} (mức ${c.cause.strength}) vì ${c.label}, từ ${when(c.cause.since)}`}
                {c.cause.until ? tl`; hết lúc ${when(c.cause.until)}` : ''}
                {c.cause.decline ? tl`; quay lưng: ${declineWord(c.cause.decline)}` : ''}
                {c.cause.fix ? tl`; cách gỡ: ${c.cause.fix}` : ''}
              </li>
            ))}
          </ul>
        )}
        {v.mood.notes.length > 0 && (
          <ul className="adm-state-list">
            {v.mood.notes.map((n) => (
              <li key={`${n.at}-${n.text}`}>
                <span className="adm-who">{when(n.at)}</span> {n.text}
              </li>
            ))}
          </ul>
        )}
      </details>

      <details className="how">
        <summary>{tl`Trí nhớ chat (${v.chat.notes.length} ghi chú, ${v.chat.texts} tin nhắn)`}</summary>
        {v.chat.lastText && <p className="adm-scene">{tl`Tin cuối: ${when(v.chat.lastText)}`}</p>}
        {v.chat.summary && (
          <p className="adm-scene">
            <b>Tóm tắt</b> ({when(v.chat.summary.at)}): <span>{v.chat.summary.text}</span>
          </p>
        )}
        {v.chat.story && (
          <p className="adm-scene">
            <b>Câu chuyện</b> ({when(v.chat.story.at)}): <span>{v.chat.story.text}</span>
          </p>
        )}
        {v.chat.notes.length === 0 ? (
          <p className="adm-scene">Chưa có ghi chú nào.</p>
        ) : (
          <ul className="adm-state-list">
            {v.chat.notes.map((n) => (
              <li key={n.ref}>
                <span className="adm-who">{n.ref}</span> [{n.kind}, {n.weight}] <span>{n.text}</span> <span className="adm-who">{tl`viết ${when(n.at)}, sửa ${when(n.up)}`}</span>
              </li>
            ))}
          </ul>
        )}
      </details>

      <details className="how">
        <summary>Chat sẽ nói gì về hai người (đúng như gửi cho AI)</summary>
        {v.chat.facts ? <pre className="adm-state-pre">{v.chat.facts}</pre> : <p className="adm-scene">Người này không nhắn tin được.</p>}
      </details>

      <details className="how">
        <summary>Đồng hồ game và đồng bộ</summary>
        <ul className="adm-state-list">
          <li>{tl`Ngày game ${v.clock.day}, giờ ${v.clock.hour} (đọc từ bộ nhớ máy này).`}</li>
          <li>Một ngày game = 14 phút 20 giây thật. Đồng hồ đứng yên khi tắt app hoặc ra khỏi thị trấn, chạy nửa tốc độ khi đang nói chuyện.</li>
          <li>
            {tl`Đã giữ lại ${duration(v.clock.heldTotal)} thời gian thật.`}
            {v.clock.sleepDays > 0 && tl` Đã ngủ qua ${v.clock.sleepDays} ngày.`}
          </li>
          <li>{tl`${v.clock.stamped} sự kiện đã có mốc "thấy lần đầu" trên máy này (mọi lời chờ tính từ mốc đó).`}</li>
          <li>{v.sync.lastSyncAt ? tl`Đồng bộ tài khoản lần cuối: ${when(v.sync.lastSyncAt)}.` : v.source === 'sandbox' ? tl`Sandbox không đồng bộ.` : tl`Máy này chưa đồng bộ lần nào (hoặc chưa đăng nhập).`}</li>
        </ul>
        <p className="adm-scene">Đồng hồ đọc từ bộ nhớ, nên nếu game đang mở ở tab khác thì giờ có thể lệch vài phút.</p>
      </details>
    </div>
  );
}
