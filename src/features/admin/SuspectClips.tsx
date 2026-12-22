// "42 clip nghi bị cắt" on the admin page (`#/duyet-k7q2m9x4?nghi`; owner, 2026-12-22): each suspect clip (./clipsToHear)
// with ▶ and two answers, the next one playing by itself after an answer. The clip's own file is played, never the browser's
// voice in its place. The answers stay on this browser; "Chép danh sách hỏng" copies the keys, for `npm run
// audio:generate -- --keys …`. It changes no clip.

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Play, Square, X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { loadDevice, saveDevice } from '../../core/ai/deviceStorage';
import { clipUrl } from '../../core/audioManifest';
import { tl } from '../../i18n';
import { SUSPECT_CLIPS } from './clipsToHear';

const KEY = 'clip-ears';
type Verdict = 'ok' | 'bad';

function loadVerdicts(): Record<string, Verdict> {
  const raw = loadDevice<Record<string, unknown>>(KEY, {});
  return Object.fromEntries(SUSPECT_CLIPS.map((c) => [c.key, raw[c.key]] as const).filter((e): e is readonly [string, Verdict] => e[1] === 'ok' || e[1] === 'bad'));
}

export default function SuspectClips() {
  const [verdicts, setVerdicts] = useState(loadVerdicts);
  const [playing, setPlaying] = useState<string | null>(null);
  const [lost, setLost] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());

  const stop = () => {
    audio.current?.pause();
    audio.current = null;
    setPlaying(null);
  };
  useEffect(() => () => audio.current?.pause(), []);

  const play = (key: string) => {
    audio.current?.pause();
    const a = new Audio(clipUrl(`${key}.mp3`));
    audio.current = a;
    setPlaying(key);
    setLost(null);
    const over = (failed: boolean) => {
      if (audio.current !== a) return;
      setPlaying(null);
      if (failed) setLost(key);
    };
    a.onended = () => over(false);
    a.onerror = () => over(true);
    a.play().catch(() => over(true));
  };

  const judge = (key: string, v: Verdict) => {
    const next = { ...verdicts, [key]: v };
    setVerdicts(next);
    saveDevice(KEY, next);
    setCopied(false);
    const at = SUSPECT_CLIPS.findIndex((c) => c.key === key);
    const after = [...SUSPECT_CLIPS.slice(at + 1), ...SUSPECT_CLIPS.slice(0, at)].find((c) => !next[c.key]);
    if (!after) return stop();
    rows.current.get(after.key)?.scrollIntoView({ block: 'nearest' });
    play(after.key);
  };

  const bad = SUSPECT_CLIPS.filter((c) => verdicts[c.key] === 'bad');
  const heard = Object.keys(verdicts).length;
  const copy = () => {
    void navigator.clipboard?.writeText(bad.map((c) => c.key).join(',')).then(() => setCopied(true), () => setCopied(false));
  };

  return (
    <div className="stack-md">
      <p className="adm-scene">Các clip này dài hoặc ngắn bất thường so với số chữ, nên có thể bị cắt cụt hoặc dính câu khác. Nghe từng cái và so với chữ: đủ và đúng lời thì bấm Đúng, thiếu hoặc sai lời thì bấm Clip hỏng. Bấm xong tự phát câu kế.</p>
      {heard > 0 && (
        <div className="adm-actions">
          <p className="adm-scene" aria-live="polite">{tl`Đã nghe ${heard}/${SUSPECT_CLIPS.length}, hỏng ${bad.length}`}</p>
          {bad.length > 0 && (
            <button type="button" className="btn btn-soft btn-sm" onClick={copy}>
              <Icon icon={copied ? Check : Copy} size={15} />
              {copied ? 'Đã chép' : 'Chép danh sách hỏng'}
            </button>
          )}
        </div>
      )}
      <ol className="adm-lines">
        {SUSPECT_CLIPS.map((c) => (
          <li
            key={c.key}
            ref={(el) => {
              if (el) rows.current.set(c.key, el);
              else rows.current.delete(c.key);
            }}
            className={'adm-line' + (playing === c.key ? ' is-live' : '')}
          >
            <span className="adm-who">
              {c.voice}
              {' · '}
              <span>{c.rate > 14 ? 'ngắn bất thường' : 'dài bất thường'}</span>
            </span>
            <p className="adm-en" lang="en">
              {c.text}
            </p>
            <div className="adm-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => (playing === c.key ? stop() : play(c.key))}>
                <Icon icon={playing === c.key ? Square : Play} size={15} />
                {playing === c.key ? 'Dừng' : 'Nghe'}
              </button>
              <button type="button" className={`btn btn-sm ${verdicts[c.key] === 'ok' ? 'btn-soft' : 'btn-ghost'}`} aria-pressed={verdicts[c.key] === 'ok'} onClick={() => judge(c.key, 'ok')}>
                <Icon icon={Check} size={15} />
                Đúng
              </button>
              <button type="button" className={`btn btn-sm ${verdicts[c.key] === 'bad' ? 'btn-soft' : 'btn-ghost'}`} aria-pressed={verdicts[c.key] === 'bad'} onClick={() => judge(c.key, 'bad')}>
                <Icon icon={X} size={15} />
                Clip hỏng
              </button>
            </div>
            {lost === c.key && <p className="adm-scene" role="alert">Không tải được clip này.</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}
