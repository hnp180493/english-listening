import { Check } from 'lucide-react';
import { Icon } from '../../components/Icon';
import OptionKey from '../../components/OptionKey';
import PlayButton from '../../components/PlayButton';
import { ttsSupported } from '../../core/tts';
import { tl } from '../../i18n';

export interface CompareRowsProps {
  options: readonly string[];
  /** The one that was read. */
  right: number;
  /** The one the learner chose. */
  picked: number;
  /** The round plays them itself, and number keys do the same: each row shows its number. */
  keys?: boolean;
  playing?: (i: number) => boolean;
  onToggle?: (i: number) => void;
}

/** The two or three sentences of a question, each with its ▶: heard one after the other, the difference comes out. */
export default function CompareRows({ options, right, picked, keys = false, playing, onToggle }: CompareRowsProps) {
  const tts = ttsSupported();
  return (
    <ul className="pairs-cmp" aria-label="Nghe so sánh">
      {options.map((opt, i) => (
        <li key={i}>
          {tts && (
            <span className="pairs-cmp-play">
              <PlayButton
                text={opt}
                variant="bare"
                ariaLabel={tl`Nghe: ${opt}`}
                playing={playing?.(i)}
                onToggle={onToggle && (() => onToggle(i))}
                keyShortcuts={keys ? String(i + 1) : undefined}
              />
            </span>
          )}
          {keys && <OptionKey n={i + 1} />}
          <span className="pairs-cmp-main">
            <span className="pairs-cmp-text" lang="en">
              {opt}
            </span>
            {i === right ? (
              <span className="pairs-cmp-end">
                câu được đọc
                <Icon icon={Check} size={20} strokeWidth={2.6} />
              </span>
            ) : (
              i === picked && <span className="pairs-cmp-end">bạn chọn</span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
