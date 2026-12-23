// "Giọng từng nhân vật" on the admin page (`#/duyet-k7q2m9x4?who=lily`; owner, 2026-12-06: "có router nào review giọng
// của nhân vật không? dạng như ?character=lily thì liệt kê hết tất cả giọng"). Every line one speaker says anywhere in
// the town or Westbay, read off the clip inventory (core/audioInventory: the list the Gemini generator works from), so
// nothing is missed: each with its clip state (Gemini, Kokoro, none = the browser's voice) and a ▶ that plays it the way
// the game does (speak with the speaker's voice). A speaker is a Gemini voice + accent note: two people who share both
// (none today) would share a list. The inventory is built here, once, when the sheet opens (a few seconds: it decodes
// every line); reading only.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Square, Volume2 } from 'lucide-react';
import { Icon } from '../../components/Icon';
import type { ClipEntry, ClipSource } from '../../core/audioInventory';
import { clipEngine, hasShippedClip, loadAudioManifest, type AudioManifest } from '../../core/audioManifest';
import { CITY_VOICES } from '../../core/town/cityVoices';
import { cityPerson } from '../../core/town/cityPeople';
import { PLAYER_FEMALE } from '../../core/town/romanceAudio';
import { CAST_VOICES, KID_VOICES, type CastVoice } from '../../core/town/voices';
import { speak, stopSpeaking } from '../../core/tts';
import { townPlace } from '../../data/town';
import { tl } from '../../i18n';
import { inspectablePeople } from './statePeople';

interface Speaker {
  /** voice|accent: what the inventory's clips carry. */
  id: string;
  name: string;
  /** What `?who=` matches: the name squeezed, the place or person id. */
  slugs: string[];
  voice: CastVoice;
  town: boolean;
  clips: ClipEntry[];
}

/** Open the state inspector for a person (the app is loaded again: the sheet opens from the address). */
function openState(id: string): void {
  const [path] = window.location.hash.split('?');
  window.location.hash = `${path}?state=${encodeURIComponent(id)}`;
  window.location.reload();
}

const voiceId = (voice: string, accent?: string | null) => `${voice}|${accent ?? ''}`;
const squeeze = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Everybody with a voice of their own, by voice id (town residents first). */
function namedVoices(): Map<string, { name: string; slugs: string[]; voice: CastVoice; town: boolean }> {
  const out = new Map<string, { name: string; slugs: string[]; voice: CastVoice; town: boolean }>();
  const put = (key: string, name: string, voice: CastVoice, town: boolean) => {
    const id = voiceId(voice.voice, voice.accent);
    const had = out.get(id);
    if (had) {
      had.name += ` / ${name}`;
      had.slugs.push(squeeze(name), key);
    } else out.set(id, { name, slugs: [squeeze(name), key], voice, town });
  };
  for (const [key, v] of Object.entries(CAST_VOICES)) put(key, key === 'player' ? 'Người chơi (nam)' : (townPlace(key)?.resident ?? key), v, true);
  put('player-female', 'Người chơi (nữ)', PLAYER_FEMALE, true);
  put('boy', 'Con trai', KID_VOICES.boy, true);
  put('girl', 'Con gái', KID_VOICES.girl, true);
  for (const [key, v] of Object.entries(CITY_VOICES)) put(key, cityPerson(key)?.name ?? key[0].toUpperCase() + key.slice(1), v, false);
  return out;
}

const SOURCE_NAMES: Partial<Record<ClipSource, string>> = {
  town: 'Thị trấn',
  'town-scenes': 'Thị trấn: cảnh nghe',
  'city-scenes': 'Westbay: cảnh và đi chơi',
  'city-jobs': 'Westbay: việc làm',
  'city-dispatch': 'Westbay: tổng đài',
  'city-shifts': 'Westbay: ca làm',
  'city-radio': 'Westbay: radio',
  'city-scanner': 'Westbay: bộ đàm',
  'city-romance': 'Westbay: tình cảm',
};

type Show = 'clip' | 'none' | 'all';
const PAGE = 200;

function clipState(m: AudioManifest | null, key: string): 'gemini' | 'kokoro' | 'none' {
  if (!m || !hasShippedClip(m, key)) return 'none';
  return clipEngine(m, key);
}

export default function VoicePreview() {
  const [speakers, setSpeakers] = useState<Speaker[] | null>(null);
  const [manifest, setManifest] = useState<AudioManifest | null>(null);
  const [failed, setFailed] = useState(false);
  const [who, setWho] = useState(() => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('who') ?? '');
  const [show, setShow] = useState<Show>('clip');
  const [careful, setCareful] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [playing, setPlaying] = useState<string | null>(null);
  const token = useRef(0);

  useEffect(() => {
    const run = { live: true };
    // (after a frame, so "Đang gom…" shows before the inventory's few seconds of decoding)
    const t = window.setTimeout(() => {
      void Promise.all([import('../../core/audioInventory'), loadAudioManifest()])
        .then(([inv, m]) => {
          if (!run.live) return;
          const named = namedVoices();
          const byVoice = new Map<string, Speaker>();
          for (const c of inv.buildAudioInventory().clips) {
            if (!c.voice) continue;
            const id = voiceId(c.voice, c.accent);
            let s = byVoice.get(id);
            if (!s) {
              const n = named.get(id);
              s = n
                ? { id, name: n.name, slugs: n.slugs, voice: n.voice, town: n.town, clips: [] }
                : { id, name: tl`Người lạ · ${c.voice} · ${c.accent ?? ''}`, slugs: [squeeze(`${c.voice}${c.accent ?? ''}`)], voice: { voice: c.voice, gender: 'female', ...(c.accent ? { accent: c.accent } : {}) }, town: false, clips: [] };
              byVoice.set(id, s);
            }
            s.clips.push(c);
          }
          const list = [...byVoice.values()].sort((a, b) => Number(b.town) - Number(a.town) || Number(a.name.startsWith('Người lạ')) - Number(b.name.startsWith('Người lạ')) || a.name.localeCompare(b.name));
          setManifest(m);
          setSpeakers(list);
        })
        .catch(() => run.live && setFailed(true));
    }, 30);
    return () => {
      run.live = false;
      window.clearTimeout(t);
      token.current += 1;
      stopSpeaking();
    };
  }, []);

  const speaker = useMemo(() => {
    if (!speakers) return null;
    const q = squeeze(who);
    return speakers.find((s) => s.id === who) ?? (q ? speakers.find((s) => s.slugs.includes(q)) ?? speakers.find((s) => s.slugs.some((x) => x.startsWith(q))) : undefined) ?? null;
  }, [speakers, who]);

  const lines = useMemo(() => {
    if (!speaker) return [];
    return speaker.clips.filter((c) => (careful || c.mode !== 'careful') && (show === 'all' || (show === 'clip') === (clipState(manifest, c.key) !== 'none')));
  }, [speaker, careful, show, manifest]);

  const groups = useMemo(() => {
    const out = new Map<string, ClipEntry[]>();
    for (const c of lines.slice(0, limit)) {
      const name = SOURCE_NAMES[c.source] ?? c.source;
      out.set(name, [...(out.get(name) ?? []), c]);
    }
    return [...out.entries()];
  }, [lines, limit]);

  const pick = (id: string) => {
    stop();
    setWho(id);
    setLimit(PAGE);
    const s = speakers?.find((x) => x.id === id);
    const slug = s?.slugs[0] ?? id;
    const [path] = window.location.hash.split('?');
    window.history.replaceState(null, '', `${path}?who=${encodeURIComponent(slug)}`);
  };
  // the person's id for the state inspector (a place or a Westbay person; the speaker may also be the player or a child: none)
  const stateId = speaker ? speaker.slugs.find((slug) => inspectablePeople().some((p) => p.id === slug)) : undefined;
  const say = (c: ClipEntry) => speak(c.text, { ...(c.mode === 'plain' ? {} : { mode: c.mode }), voice: speaker?.voice ?? { voice: c.voice ?? '', ...(c.accent ? { accent: c.accent } : {}) } });
  const stop = () => {
    token.current += 1;
    stopSpeaking();
    setPlaying(null);
  };
  const playAll = async () => {
    const mine = ++token.current;
    stopSpeaking();
    for (const c of lines.slice(0, limit)) {
      if (token.current !== mine) return;
      setPlaying(c.key);
      await say(c);
    }
    if (token.current === mine) setPlaying(null);
  };

  if (failed) return <p className="adm-scene">Không gom được danh sách câu.</p>;
  if (!speakers) return <p className="adm-scene">Đang gom mọi câu có giọng riêng…</p>;

  const all = speaker?.clips.filter((c) => careful || c.mode !== 'careful') ?? [];
  const made = all.filter((c) => clipState(manifest, c.key) !== 'none').length;

  return (
    <div className="stack-md">
      <p className="adm-scene">Mọi câu một người nói ở thị trấn và Westbay, lấy từ danh sách clip. Link riêng cho từng người: thêm ?who=tên vào địa chỉ trang này, ví dụ ?who=lily.</p>
      <div className="adm-bar">
        <label className="adm-field">
          <span className="adm-label">Ai nói</span>
          <select className="select" value={speaker?.id ?? ''} onChange={(e) => pick(e.target.value)}>
            {!speaker && <option value="">Chọn một người</option>}
            {speakers.map((s) => (
              <option key={s.id} value={s.id}>
                {tl`${s.name} (${s.clips.filter((c) => c.mode !== 'careful').length})`}
              </option>
            ))}
          </select>
        </label>
        <label className="adm-field">
          <span className="adm-label">Câu</span>
          <select className="select" value={show} onChange={(e) => { setShow(e.target.value === 'none' ? 'none' : e.target.value === 'all' ? 'all' : 'clip'); setLimit(PAGE); }}>
            <option value="clip">Đã có clip</option>
            <option value="none">Chưa có clip</option>
            <option value="all">Tất cả</option>
          </select>
        </label>
        {stateId && (
          <button type="button" className="btn btn-ghost" onClick={() => openState(stateId)}>
            Xem trạng thái người này
          </button>
        )}
        <label className="adm-check">
          <input type="checkbox" checked={careful} onChange={(e) => setCareful(e.target.checked)} />
          Cả bản rõ từng từ
        </label>
      </div>

      {speaker && (
        <section className="card adm-detail">
          <h2 className="adm-title">{speaker.name}</h2>
          <p className="adm-scene">{tl`Giọng ${speaker.voice.voice}${speaker.voice.accent ? ` · ${speaker.voice.accent}` : ''} · ${made}/${all.length} câu có clip`}</p>
          {lines.length > 0 && (
            <div className="adm-actions">
              {playing === null ? (
                <button type="button" className="btn btn-soft" onClick={() => void playAll()}>
                  <Icon icon={Play} size={16} />
                  {tl`Nghe hết (${Math.min(lines.length, limit)} câu)`}
                </button>
              ) : (
                <button type="button" className="btn btn-soft" onClick={stop}>
                  <Icon icon={Square} size={16} />
                  Dừng
                </button>
              )}
            </div>
          )}
          {lines.length === 0 && <p className="adm-scene">Không có câu nào ở đây.</p>}
          {groups.map(([name, list]) => (
            <div key={name}>
              <h3 className="adm-sub">{name}</h3>
              <ol className="adm-lines">
                {list.map((c) => {
                  const st = clipState(manifest, c.key);
                  return (
                    <li key={c.key} className={'adm-line' + (playing === c.key ? ' is-live' : '')}>
                      <div className="adm-line-head">
                        <span className="adm-who">
                          {c.ref}
                          {c.mode === 'careful' ? ' · rõ từng từ' : ''}
                          {' · '}
                          <span className={st === 'none' ? 'adm-noclip' : undefined}>{st === 'gemini' ? 'Gemini' : st === 'kokoro' ? 'Kokoro' : 'chưa có clip'}</span>
                        </span>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm btn-icon"
                          aria-label="Nghe"
                          onClick={() => {
                            // (a run of "Nghe hết" ends here: it would go on over this line)
                            stop();
                            void say(c);
                          }}
                        >
                          <Icon icon={Volume2} size={15} />
                        </button>
                      </div>
                      <p className="adm-en" lang="en">
                        {c.text}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
          {lines.length > limit && (
            <div className="adm-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setLimit((n) => n + PAGE)}>
                {tl`Xem thêm (còn ${lines.length - limit} câu)`}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
