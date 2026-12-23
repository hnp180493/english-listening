import { Fragment } from 'react';
import OptionKey from '../../components/OptionKey';
import { splitWords } from '../../core/dictation/normalize';
import type { SpotItem } from '../../data/lessonTypes';
import { cleanWord, spotOptions } from './logic';

/**
 * "Tap where it happens": the sentence itself, big. Each word, or each place between two words, is a button with the
 * number key that picks it. The options are logic.ts spotOptions, in the order of the sentence.
 */
export default function SpotSentence({ item, onPick }: { item: SpotItem; onPick: (index: number) => void }) {
  const words = splitWords(item.text).filter((w) => cleanWord(w));
  const options = spotOptions(item.text, item.unit);
  const option = (i: number, className: string, text?: string) => (
    <button type="button" className={className} aria-label={`${i + 1}. ${options[i]}`} aria-keyshortcuts={i < 9 ? String(i + 1) : undefined} onClick={() => onPick(i)}>
      {text ?? (
        <svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true">
          <path d="M3 2 Q50 38 97 2" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      <OptionKey n={i + 1} />
    </button>
  );
  return (
    <div className={'lessons-spot' + (item.unit === 'boundary' ? ' is-gaps' : '')} role="group" aria-label={item.unit === 'boundary' ? 'Chạm vào chỗ nối giữa hai từ:' : 'Chạm vào một từ:'} lang="en">
      {words.map((w, i) => (
        <Fragment key={i}>
          {item.unit === 'word' ? option(i, 'lessons-spot-word', w) : <span>{w}</span>}
          {item.unit === 'boundary' && i + 1 < words.length && option(i, 'lessons-spot-gap')}
        </Fragment>
      ))}
    </div>
  );
}
