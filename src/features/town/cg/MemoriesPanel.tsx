// "Kỷ niệm" (docs/portraits/cg.md): the romance routes' event CGs, a card each, route by route. A card stays locked
// (only a blur of the picture, no title) until the learner has come to that moment in the scene (core/town/cg cgOpen;
// the admin sandbox sees everything). An open card shows the picture big with the scene's lines as they were played,
// each English line with its ▶ (the same voices as the scene: core/town/romanceAudio), and "Nghe cả đoạn" to hear every
// spoken line in turn, the line playing marked.

import { useEffect, useRef, useState } from 'react';
import { ImageOff, Lock, Play, Square, Volume2 } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { ADMIN } from '../../../core/admin';
import { audioKey } from '../../../core/audioKey';
import { hasShippedClip, peekAudioManifest } from '../../../core/audioManifest';
import { speak, stopSpeaking } from '../../../core/tts';
import { cgLineIndex, cgOpen, cgRouteName, cgRoutes, playedLines, sceneOfCg } from '../../../core/town/cg';
import { useTownCg } from '../../../core/town/cgStore';
import type { TownLife } from '../../../core/town/life';
import { useTownLife } from '../../../core/town/lifeStore';
import { fillLine } from '../../../core/town/romance';
import { otherName, romancePlayback, type SceneCast } from '../../../core/town/romanceAudio';
import type { ChatLine } from '../../../core/town/romanceTypes';
import type { CgInfo } from '../../../data/cg';
import { suitorOf } from '../../../data/romance';
import type { PlaceId } from '../../../data/townWorld';
import { Portrait } from '../art';
import type { ActivityPanelProps } from '../activities/types';
import { cgSrc } from './cgPicture';
import CgViewer from './CgViewer';
import { tl, tr } from '../../../i18n';
import { meaningUnder } from '../../../i18n/meaning';
import '../romance/romance.css';
import './cg.css';

export default function MemoriesPanel(_props: ActivityPanelProps) {
  const seen = useTownCg();
  const life = useTownLife();
  const [open, setOpen] = useState<CgInfo | null>(null);
  // the routes this character can take (all of them before the character is made)
  const gender = life.profile?.gender;
  const routes = [...cgRoutes()].filter(([placeId]) => !gender || suitorOf(placeId)?.courtedBy === gender);
  const anyOpen = routes.some(([, cgs]) => cgs.some((c) => cgOpen(c, seen, life, ADMIN)));
  if (!routes.length) return <p className="town-build-hint">Chưa có kỷ niệm nào cho những người bạn có thể hẹn hò.</p>;
  const card = (c: CgInfo) => {
    const src = cgSrc(c.id);
    return (
      <li key={c.id}>
        {cgOpen(c, seen, life, ADMIN) ? (
          <button type="button" className="town-mem-card" onClick={() => setOpen(c)}>
            <span className="town-mem-pic">
              {src ? (
                <img src={src} alt="" loading="lazy" decoding="async" />
              ) : (
                <span className="town-mem-none">
                  <Icon icon={ImageOff} size={18} />
                  Chưa có tranh
                </span>
              )}
            </span>
            <span className="town-mem-title">{c.title}</span>
          </button>
        ) : (
          <div className="town-mem-card is-locked">
            <span className="town-mem-pic">
              {src && <img src={src} alt="" loading="lazy" decoding="async" />}
              <Icon icon={Lock} size={18} />
            </span>
            <span className="town-mem-title">Chưa mở</span>
          </div>
        )}
      </li>
    );
  };
  return (
    <div className="town-mem">
      <p className="town-build-hint">{anyOpen ? 'Những khoảnh khắc lớn bạn đã đi qua. Chạm vào tranh để xem lớn và nghe lại.' : 'Mỗi khoảnh khắc lớn khi hẹn hò sẽ thành một bức tranh ở đây.'}</p>
      {routes.map(([placeId, cgs]) => {
        const name = cgRouteName(placeId);
        const n = cgs.filter((c) => cgOpen(c, seen, life, ADMIN)).length;
        return (
          <section key={placeId} className="town-mem-route" aria-label={name}>
            <div className="town-mem-head">
              <span className="town-mem-face">
                <Portrait placeId={placeId as PlaceId} name={name} size={40} />
              </span>
              <h3 className="town-mem-name">{name}</h3>
              {n > 0 && <span className="town-mem-count">{tl`${n} / ${cgs.length} kỷ niệm`}</span>}
            </div>
            <ul className="town-mem-grid">{cgs.filter((c) => cgOpen(c, seen, life, ADMIN)).map(card)}</ul>
            {cgs.length > n && (
              <details className="town-mem-more">
                <summary className="town-mem-more-head">{tl`Còn ${cgs.length - n} kỷ niệm chưa mở`}</summary>
                <ul className="town-mem-grid">{cgs.filter((c) => !cgOpen(c, seen, life, ADMIN)).map(card)}</ul>
              </details>
            )}
          </section>
        );
      })}
      {open && (
        <CgViewer src={cgSrc(open.id)} title={open.title} onClose={() => setOpen(null)}>
          <MemoryLines cg={open} life={life} />
        </CgViewer>
      )}
    </div>
  );
}

/** The scene's lines as they were played, each English one with its ▶; the CG's own line marked. */
export function MemoryLines({ cg, life }: { cg: CgInfo; life: TownLife }) {
  // "Nghe cả đoạn": the line playing (null: none); a new run or a stop makes an older run end at its next line
  const [playing, setPlaying] = useState<number | null>(null);
  const run = useRef(0);
  useEffect(
    () => () => {
      run.current++;
      stopSpeaking();
    },
    [],
  );
  const scene = sceneOfCg(cg);
  if (!scene) return null;
  const them = cgRouteName(cg.placeId);
  const you = life.profile?.name ?? tr('Bạn');
  // a child's scene: the first child of that union
  const kid = Object.values(life.kids)
    .filter((k) => k.union?.startsWith(`u-${cg.placeId}-`))
    .sort((a, b) => a.born - b.born)[0];
  const cast: SceneCast = { placeId: cg.placeId, kid: kid?.gender };
  const lines = playedLines(scene, life.choices[scene.id]?.o ?? null, life.choices);
  const mark = scene.lines[cgLineIndex(cg, scene)];
  const fillVi = (t: string) => fillLine(tr(t), you, kid?.name ?? '');
  const play = (line: ChatLine): Promise<void> => {
    const p = line.en ? romancePlayback(line, cast, fillLine(line.en, you, kid?.name ?? '')) : null;
    if (!p) return Promise.resolve();
    const m = peekAudioManifest();
    const clip = p.clip && m && hasShippedClip(m, audioKey(p.mode, p.clip, p.voice)) ? p.clip : null;
    return speak(clip ?? p.fallback, { mode: p.mode, voice: p.voice, browserOnly: true });
  };
  const say = (line: ChatLine) => {
    run.current++;
    setPlaying(null);
    void play(line);
  };
  const stop = () => {
    run.current++;
    setPlaying(null);
    stopSpeaking();
  };
  const playAll = async () => {
    const me = ++run.current;
    for (let i = 0; i < lines.length; i++) {
      if (run.current !== me) return;
      if (!lines[i].en || lines[i].who === 'narr') continue;
      setPlaying(i);
      await play(lines[i]);
    }
    if (run.current === me) setPlaying(null);
  };
  const spoken = lines.some((l) => l.en && l.who !== 'narr');
  const name = (line: ChatLine) => (line.who === 'them' ? them : line.who === 'you' ? you : line.who === 'kid' ? kid?.name || tr('Bé') : line.who === 'other' ? otherName(line.as) : '');
  return (
    <>
      <p className="town-mem-scene">{fillVi(scene.scene)}</p>
      {spoken && (
        <div className="town-mem-playall">
          {playing === null ? (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void playAll()}>
              <Icon icon={Play} size={14} />
              Nghe cả đoạn
            </button>
          ) : (
            <button type="button" className="btn btn-ghost btn-sm" onClick={stop}>
              <Icon icon={Square} size={13} fill="currentColor" strokeWidth={1.5} />
              Dừng
            </button>
          )}
        </div>
      )}
      <ol className="town-chat-lines">
        {lines.map((line, i) => (
          <li key={i} className={'town-chat-line is-' + line.who + (line === mark ? ' is-cg' : '') + (i === playing ? ' is-playing' : '')}>
            {line.who === 'narr' ? (
              <p className="town-chat-narr">{fillVi(line.vi)}</p>
            ) : (
              <>
                <span className="town-chat-who" data-vi={line.who === 'you' || line.who === 'kid' ? '' : undefined}>
                  {name(line)}
                </span>
                {line.en && (
                  <p className="town-chat-en" lang="en">
                    {fillLine(line.en, you, kid?.name ?? '')}
                    <button type="button" className="btn btn-ghost btn-sm btn-icon town-chat-play" onClick={() => say(line)} aria-label="Nghe câu này" title="Nghe câu này">
                      <Icon icon={Volume2} size={15} />
                    </button>
                  </p>
                )}
                {(!line.en || meaningUnder(fillLine(line.en, you, kid?.name ?? ''), fillVi(line.vi)) != null) && <p className="town-chat-vi">{fillVi(line.vi)}</p>}
              </>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
