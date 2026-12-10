import { AudioLines, LoaderCircle, Play, Square, Turtle, VolumeX } from 'lucide-react';
import { Icon } from '../../components/Icon';
import SwapLabel from '../../components/SwapLabel';
import { pendingWords } from '../../components/pendingLabel';
import { useSpeechPendingKind } from '../../core/tts';
import { CAREFUL_ARIA, CAREFUL_LABEL, CAREFUL_TITLE, CONNECTED_SLOW_TITLE, CONNECTED_TITLE } from '../../core/playback';
import type { Player } from './usePlayer';
import { useShortcutAria } from '../../components/useShortcuts';
import { tl } from '../../i18n';

const ICON = 17;

/**
 * The three listen buttons (normal / slow / chunks) + the chunk progress dots, in an inset panel.
 * Button widths are fixed in CSS (dictation.css): swapping "Nghe lại" ↔ "Dừng" must not resize the row.
 * `emphasis`: the "Nghe" button is the view's primary action (nothing heard or typed yet); otherwise it is a soft button.
 */
export default function ListenControls({ player, emphasis = false }: { player: Player; emphasis?: boolean }) {
  const { canSpeak, playing, pending, plays, chunkPos, chunkCount, play } = player;
  const pw = pendingWords(useSpeechPendingKind());
  const keyReplay = useShortcutAria('replay');
  const keySlow = useShortcutAria('slow');
  const keyChunks = useShortcutAria('chunks');
  // AI voice: a spinner while the clip is generated (a click still stops). Same box as Play so the button width holds.
  const stopIcon = pending ? (
    <Icon icon={LoaderCircle} size={ICON} className="icon-spin" />
  ) : (
    <Icon icon={Square} size={ICON} fill="currentColor" strokeWidth={1.5} />
  );
  const chunksOn = playing === 'chunks' && chunkCount > 0;
  return (
    <div className="panel dict-listen-panel">
      <div className="dict-listen" role="group" aria-label="Nghe câu">
        <button
          type="button"
          className={'btn btn-lg dict-play ' + (emphasis ? 'btn-primary' : 'btn-soft')}
          onClick={() => void play('normal')}
          disabled={!canSpeak}
          aria-pressed={playing === 'normal'}
          aria-busy={(pending && playing === 'normal') || undefined}
          aria-label={pending && playing === 'normal' ? pw.aria : undefined}
          aria-keyshortcuts={keyReplay}
          title={CONNECTED_TITLE}
        >
          {playing === 'normal' ? stopIcon : <Icon icon={Play} size={ICON} fill="currentColor" strokeWidth={1.5} />}
          <span className="dict-play-label-main">{playing === 'normal' ? (pending ? pw.label : 'Dừng') : plays > 0 ? 'Nghe lại' : 'Nghe'}</span>
        </button>
        <button
          type="button"
          className="btn btn-lg dict-play-alt"
          onClick={() => void play('slow')}
          aria-keyshortcuts={keySlow}
          disabled={!canSpeak}
          aria-pressed={playing === 'slow'}
          aria-busy={(pending && playing === 'slow') || undefined}
          aria-label={pending && playing === 'slow' ? pw.aria : undefined}
          title={CONNECTED_SLOW_TITLE}
        >
          {playing === 'slow' ? stopIcon : <Icon icon={Turtle} size={ICON} />}
          <span className="dict-play-label">{playing === 'slow' ? (pending ? pw.label : 'Dừng') : 'Chậm'}</span>
        </button>
        <button
          type="button"
          className="btn btn-lg dict-play-alt"
          onClick={() => void play('chunks')}
          aria-keyshortcuts={keyChunks}
          disabled={!canSpeak}
          aria-pressed={playing === 'chunks'}
          aria-busy={(pending && playing === 'chunks') || undefined}
          aria-label={pending && playing === 'chunks' ? pw.aria : undefined}
          title="Đọc từng cụm âm, có ngắt nghỉ (giọng trình duyệt)"
        >
          {playing === 'chunks' ? stopIcon : <Icon icon={AudioLines} size={ICON} />}
          <span className="dict-play-label">{playing === 'chunks' ? (pending ? pw.label : 'Dừng') : 'Từng cụm'}</span>
        </button>
      </div>
      {/* Always keep the row's height: showing "Cụm 1/3" only while playing used to shove the answer box down. */}
      <div className={'dict-chunks' + (chunksOn ? '' : ' is-idle')} aria-live={chunksOn ? 'polite' : undefined} aria-hidden={!chunksOn}>
        {chunkCount > 0 && (
          <>
            <span className="dict-chunks-k">
              Cụm {Math.max(1, chunkPos + 1)}/{chunkCount}
            </span>
            <span className="dict-dots" aria-hidden="true">
              {Array.from({ length: chunkCount }, (_, k) => (
                <i key={k} className={k === chunkPos ? 'is-on' : k < chunkPos ? 'is-done' : ''} />
              ))}
            </span>
          </>
        )}
      </div>
      {!canSpeak && (
        <div className="callout callout-warn dict-banner" role="alert">
          <Icon icon={VolumeX} size={16} />
          <div>Trình duyệt này không có giọng đọc tiếng Anh. Hãy dùng Chrome, Edge hoặc Safari bản mới.</div>
        </div>
      )}
    </div>
  );
}

/**
 * "Nghe rõ từng từ": the standard written text, slower: the contrast to the connected audio. Shown only after the
 * answer is checked (before, it would give the sentence away). A quiet ghost button under "how it is said".
 */
export function CarefulListen({ player }: { player: Player }) {
  const { canSpeak, playing, pending, play } = player;
  const pw = pendingWords(useSpeechPendingKind());
  const keyCareful = useShortcutAria('careful');
  if (!canSpeak) return null;
  const on = playing === 'careful';
  return (
    <div className="dict-careful">
      <button
        type="button"
        className={'btn btn-ghost btn-sm' + (on ? ' is-playing' : '')}
        onClick={() => void play('careful')}
        aria-keyshortcuts={keyCareful}
        aria-pressed={on}
        aria-busy={(pending && on) || undefined}
        aria-label={on ? undefined : CAREFUL_ARIA}
        title={tl`${CAREFUL_TITLE}, chậm: so với cách nói nhanh ở trên`}
      >
        {on ? (
          pending ? (
            <Icon icon={LoaderCircle} size={14} className="icon-spin" />
          ) : (
            <Icon icon={Square} size={14} fill="currentColor" strokeWidth={1.5} />
          )
        ) : (
          <Icon icon={Turtle} size={15} />
        )}
        <SwapLabel show={on ? (pending ? 2 : 1) : 0} labels={[CAREFUL_LABEL, 'Dừng', pw.label]} />
      </button>
      <span className="dict-small">để so với cách nói nhanh</span>
    </div>
  );
}
