import { Check, ChevronDown } from 'lucide-react';
import { Icon } from '../../components/Icon';
import Popover from '../../components/Popover';
import type { Lesson } from '../../data/lessonTypes';
import { NoBreakRespell } from './LessonBits';
import { tl, tr } from '../../i18n';

export interface PartsMenuProps {
  lesson: Lesson;
  /** "Phần 1/5" · "Câu 1/8" */
  label: string;
  /** Index of the part on screen; sections.length = the exercises. */
  at: number;
  onPart: (step: number) => void;
  onQuiz: () => void;
}

/** Where you are in the lesson, and a tap on it opens every part of it (back to one read before, or on to the exercises). */
export default function PartsMenu({ lesson, label, at, onPart, onQuiz }: PartsMenuProps) {
  const rows = [
    ...lesson.sections.map((s, i) => ({ key: `p${i}`, title: <NoBreakRespell text={s.title} />, go: () => onPart(i) })),
    { key: 'quiz', title: tl`Bài tập, ${lesson.quiz.length} câu`, go: onQuiz },
  ];
  return (
    <Popover
      triggerClassName="link-btn is-muted lessons-parts"
      trigger={
        <>
          <span className="tabular">{label}</span>
          <Icon icon={ChevronDown} size={18} />
        </>
      }
      triggerLabel={`${label}. ${tr('Các phần của bài học')}`}
      title="Các phần của bài học"
      panelClassName="lessons-parts-panel"
    >
      {(close) => (
        <ol className="lessons-parts-list">
          {rows.map((r, i) => (
            <li key={r.key}>
              <button
                type="button"
                aria-current={i === at ? 'step' : undefined}
                onClick={() => {
                  close();
                  if (i !== at) r.go();
                }}
              >
                <span className="tabular">{i + 1}</span>
                <span>{r.title}</span>
                {i === at && <Icon icon={Check} size={20} />}
              </button>
            </li>
          ))}
        </ol>
      )}
    </Popover>
  );
}
