// Admin sandbox (docs/mood.md): put anybody in any mood, and see every cause found for the one they are in, what they feel
// first on top. Inside the settings popover, under the clock's speed.

import { useState } from 'react';
import { ADMIN } from '../../core/admin';
import { MOODS, type MoodKind, type Strength } from '../../core/town/mood';
import { causesNow, setMood, useMood } from '../../core/town/moodStore';
import { TOWN_PLACES } from '../../data/town';
import { getLang, tr } from '../../i18n';
import { moodFix, moodLine, moodWord } from './moodText';
import './mood.css';

const when = (at: number): string => new Date(at).toLocaleString(getLang() === 'en' ? 'en-US' : 'vi-VN', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function AdminMood() {
  return ADMIN ? <Control /> : null;
}

function Control() {
  const [who, setWho] = useState<string>('park');
  const [mood, pickMood] = useState<MoodKind>('angry');
  const [strength, setStrength] = useState<Strength>(2);
  // (read again with every change of their mood)
  const now = useMood(who);
  const causes = causesNow(who);
  return (
    <fieldset className="town-set-group">
      <legend className="town-set-legend">Tâm trạng (admin)</legend>
      <div className="mood-admin-row">
        <select className="select" value={who} onChange={(e) => setWho(e.target.value)} aria-label="Người">
          {TOWN_PLACES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.resident}
            </option>
          ))}
        </select>
        <select className="select" value={mood} onChange={(e) => pickMood(e.target.value as MoodKind)} aria-label="Tâm trạng">
          {MOODS.filter((m) => m !== 'calm').map((m) => (
            <option key={m} value={m}>
              {moodWord({ mood: m })}
            </option>
          ))}
        </select>
        <select className="select" value={strength} onChange={(e) => setStrength(Number(e.target.value) as Strength)} aria-label="Mức">
          {[1, 2, 3].map((n) => (
            <option key={n} value={n}>
              {`${tr('Mức')} ${n}`}
            </option>
          ))}
        </select>
      </div>
      <div className="mood-admin-row">
        <button type="button" className="btn btn-soft btn-sm" onClick={() => setMood(who, mood, strength)}>
          Đặt
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMood(who, 'off', 0)}>
          Bỏ đặt
        </button>
      </div>
      {causes.length ? (
        <ul className="mood-admin-why">
          {causes.map((c) => (
            <li key={c.why + c.since}>{`${moodLine({ ...c, decline: null, face: 'neutral' })} · ${c.strength}/3 · ${c.why} · ${when(c.since)}`}</li>
          ))}
        </ul>
      ) : (
        <p className="town-set-sub">Bình thường, không có lý do gì.</p>
      )}
      {now.fix && <p className="town-set-sub">{moodFix(now, who)}</p>}
    </fieldset>
  );
}
