import { AudioLines, Turtle, VolumeX } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PlayButton from '../../components/PlayButton';
import { WordByWord } from '../../components/WordByWord';
import { refocusAnswer } from '../../components/session/refocusAnswer';
import { useShortcutAria } from '../../components/useShortcuts';
import { CAREFUL_ARIA, CAREFUL_LABEL, CAREFUL_TITLE, CONNECTED_SLOW_TITLE, CONNECTED_TITLE } from '../../core/playback';
import { tl } from '../../i18n';
import type { PlayMode, Player } from './usePlayer';

/**
 * The listen keys at the start of the dock: Nghe · Chậm · Từng cụm. After the check "Rõ từng từ" (the written text,
 * slower) takes the last place: before, it would give the sentence away, and after it "Từng cụm" has nothing left to
 * help with (its key, Ctrl+., still works). `go`: listening is the next step (nothing heard or typed yet). `box`: the
 * answer box a mouse click on them leaves the cursor in.
 */
export default function ListenKeys({ player, go = false, checked = false, box }: { player: Player; go?: boolean; checked?: boolean; box?: () => HTMLElement | null | undefined }) {
  const { canSpeak, playing, pending, chunkPos, chunkCount, play } = player;
  const aria = { normal: useShortcutAria('replay'), slow: useShortcutAria('slow'), chunks: useShortcutAria('chunks'), careful: useShortcutAria('careful') };
  if (!canSpeak) return null;
  const press = (mode: PlayMode) => {
    void play(mode);
    refocusAnswer(box?.()); // before the check, the cursor stays in the answer box; after it that box is gone
  };
  // the text is the player's own: each key only says which way
  const of = (mode: PlayMode) => ({ text: '', playing: playing === mode, pending: pending && playing === mode, onToggle: () => press(mode), keyShortcuts: aria[mode] });
  return (
    <>
      <PlayButton {...of('normal')} variant={go ? 'key-go' : 'key'} label="Nghe" title={CONNECTED_TITLE} />
      <PlayButton {...of('slow')} variant="key" icon={Turtle} label="Chậm" title={CONNECTED_SLOW_TITLE} />
      {checked && playing !== 'chunks' ? (
        <PlayButton {...of('careful')} variant="key" icon={WordByWord} label={CAREFUL_LABEL} ariaLabel={CAREFUL_ARIA} title={CAREFUL_TITLE} />
      ) : (
        <PlayButton
          {...of('chunks')}
          variant="key"
          icon={AudioLines}
          label="Từng cụm"
          playingLabel={chunkCount > 0 ? tl`Cụm ${Math.max(1, chunkPos + 1)}/${chunkCount}` : undefined}
          title="Đọc từng cụm âm, có ngắt nghỉ (giọng trình duyệt)"
        />
      )}
    </>
  );
}

/** Instead of a silent page: this browser has no English voice. */
export function NoVoice({ player }: { player: Player }) {
  if (player.canSpeak) return null;
  return (
    <div className="callout callout-warn dict-banner" role="alert">
      <Icon icon={VolumeX} size={16} />
      <div>Trình duyệt này không có giọng đọc tiếng Anh. Hãy dùng Chrome, Edge hoặc Safari bản mới.</div>
    </div>
  );
}
