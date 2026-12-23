import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Icon } from '../Icon';
import OptionKey from '../OptionKey';
import './session.css';

export interface Choice {
  id: string;
  text: ReactNode;
  /** A second line once answered (how it is really said …). */
  after?: ReactNode;
}

/**
 * "Pick one": the same list in a lesson's quiz, Phân biệt âm, Cụm từ and Ôn tập. Before: outlined rows, the number that
 * picks each. After: the right one has a green ring and a check, the one picked wrongly is struck with "bạn chọn"; the
 * others stay. Nothing is told by colour alone.
 */
export default function ChoiceList({
  choices,
  picked,
  right,
  onPick,
  label,
  lang = 'en',
  className,
}: {
  choices: readonly Choice[];
  /** Index picked; null while the question is open. */
  picked: number | null;
  /** Index of the right one (used once picked). */
  right: number;
  onPick: (index: number) => void;
  /** Accessible name of the group. */
  label: string;
  /** Language of the choices (English being taught, or a Vietnamese meaning). */
  lang?: 'en' | 'vi';
  className?: string;
}) {
  const done = picked !== null;
  return (
    <ul className={'sess-choices' + (className ? ' ' + className : '')} aria-label={label}>
      {choices.map((c, i) => {
        const isRight = done && i === right;
        const isWrong = done && i === picked && i !== right;
        return (
          <li key={c.id}>
            <button
              type="button"
              className={'sess-choice' + (isRight ? ' is-right' : isWrong ? ' is-wrong' : '')}
              onClick={() => !done && onPick(i)}
              aria-disabled={done || undefined}
              aria-pressed={done ? i === picked : undefined}
              aria-keyshortcuts={done ? undefined : String(i + 1)}
            >
              <OptionKey n={i + 1} />
              <span className="sess-choice-text" lang={lang === 'en' ? 'en' : undefined}>
                {isWrong ? <s>{c.text}</s> : <span>{c.text}</span>}
                {done && c.after && <span className="sess-choice-after">{c.after}</span>}
              </span>
              {isRight && <Icon icon={Check} size={21} strokeWidth={2.6} label="Đáp án đúng" />}
              {isWrong && <span className="sess-choice-mine">bạn chọn</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
