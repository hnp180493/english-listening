// "Kỷ niệm" (docs/portraits/cg.md): the romance routes' event CGs, a card each, route by route. A card stays locked
// (only a blur of the picture, no title) until the learner has come to that moment in the scene (core/town/cg cgOpen;
// the admin sandbox sees everything). An open card shows the picture big with the scene's lines as they were played,
// each English line with its ▶ (the same voices as the scene: core/town/romanceAudio).

import { useEffect, useState } from 'react';
import { ImageOff, Lock, Volume2 } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { ADMIN } from '../../../core/admin';
import { audioKey } from '../../../core/audioKey';
import { hasShippedClip, peekAudioManifest } from '../../../core/audioManifest';
import { speak, stopSpeaking } from '../../../core/tts';
import { cgLineIndex, cgOpen, cgRoutes, playedLines, sceneOfCg } from '../../../core/town/cg';
import { useTownCg } from '../../../core/town/cgStore';
import type { TownLife } from '../../../core/town/life';
import { useTownLife } from '../../../core/town/lifeStore';
import { fillLine } from '../../../core/town/romance';
import { romancePlayback, type SceneCast } from '../../../core/town/romanceAudio';
import type { ChatLine } from '../../../core/town/romanceTypes';
import type { CgInfo } from '../../../data/cg';
import { suitorOf } from '../../../data/romance';
import { townPlace } from '../../../data/town';
import type { PlaceId } from '../../../data/townWorld';
import { Portrait } from '../art';
import type { ActivityPanelProps } from '../activities/types';
import { cgSrc } from './cgPicture';
import CgViewer from './CgViewer';
import { tl, tr } from '../../../i18n';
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
  return (
    <div className="town-mem">
      <p className="town-build-hint">{anyOpen ? 'Những khoảnh khắc lớn bạn đã đi qua. Chạm vào tranh để xem lớn và nghe lại.' : 'Mỗi khoảnh khắc lớn khi hẹn hò sẽ thành một bức tranh ở đây.'}</p>
      {routes.map(([placeId, cgs]) => {
        const name = townPlace(placeId)?.resident ?? '';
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
            <ul className="town-mem-grid">
              {cgs.map((c) => {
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
              })}
            </ul>
          </section>
        );
      })}
      <details className="how">
        <summary>Kỷ niệm mở thế nào?</summary>
        <p>Mỗi bức tranh là một khoảnh khắc lớn trong chuyện tình: lời tỏ tình, buổi hẹn, lời cầu hôn, đám cưới, những ngày sau đó. Đi tới khoảnh khắc ấy trong Hẹn hò & gia đình thì tranh mở, và từ đó xem lại được cả lời thoại của cảnh.</p>
        <p>Tranh nào chưa vẽ thì cảnh vẫn chơi như thường; vẽ xong là tự hiện.</p>
      </details>
      {open && (
        <CgViewer src={cgSrc(open.id)} title={open.title} onClose={() => setOpen(null)}>
          <MemoryLines cg={open} life={life} />
        </CgViewer>
      )}
    </div>
  );
}

/** The scene's lines as they were played, each English one with its ▶; the CG's own line marked. */
function MemoryLines({ cg, life }: { cg: CgInfo; life: TownLife }) {
  useEffect(() => () => stopSpeaking(), []);
  const scene = sceneOfCg(cg);
  if (!scene) return null;
  const them = townPlace(cg.placeId)?.resident ?? '';
  const you = life.profile?.name ?? tr('Bạn');
  // a child's scene: the first child of that union
  const kid = Object.values(life.kids)
    .filter((k) => k.union?.startsWith(`u-${cg.placeId}-`))
    .sort((a, b) => a.born - b.born)[0];
  const cast: SceneCast = { placeId: cg.placeId, kid: kid?.gender };
  const lines = playedLines(scene, life.choices[scene.id]?.o ?? null);
  const mark = scene.lines[cgLineIndex(cg, scene)];
  const fillVi = (t: string) => fillLine(tr(t), you, kid?.name ?? '');
  const say = (line: ChatLine) => {
    const p = line.en ? romancePlayback(line, cast, fillLine(line.en, you, kid?.name ?? '')) : null;
    if (!p) return;
    const m = peekAudioManifest();
    const clip = p.clip && m && hasShippedClip(m, audioKey(p.mode, p.clip, p.voice)) ? p.clip : null;
    void speak(clip ?? p.fallback, { mode: p.mode, voice: p.voice, browserOnly: true });
  };
  const name = (who: ChatLine['who']) => (who === 'them' ? them : who === 'you' ? you : who === 'kid' ? kid?.name || tr('Bé') : '');
  return (
    <>
      <p className="town-mem-scene">{fillVi(scene.scene)}</p>
      <ol className="town-chat-lines">
        {lines.map((line, i) => (
          <li key={i} className={'town-chat-line is-' + line.who + (line === mark ? ' is-cg' : '')}>
            {line.who === 'narr' ? (
              <p className="town-chat-narr">{fillVi(line.vi)}</p>
            ) : (
              <>
                <span className="town-chat-who">{name(line.who)}</span>
                {line.en && (
                  <p className="town-chat-en" lang="en">
                    {fillLine(line.en, you, kid?.name ?? '')}
                    <button type="button" className="btn btn-ghost btn-sm btn-icon town-chat-play" onClick={() => say(line)} aria-label="Nghe câu này" title="Nghe câu này">
                      <Icon icon={Volume2} size={15} />
                    </button>
                  </p>
                )}
                <p className="town-chat-vi">{fillVi(line.vi)}</p>
              </>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
