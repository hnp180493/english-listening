import type { ReactNode } from 'react';
import OptionKey from '../OptionKey';
import './session.css';

export interface GradeOption {
  label: string;
  /** When the card comes back with this grade ("10 phút"). */
  when: string;
}

/**
 * "Lại · Khó · Được · Dễ": the learner's own grade, the last thing on a card (it goes to the next one). The grade the
 * app would give is the honey one, so there is no other next step on the screen. Number keys 1–4 (the page's handler).
 */
export default function SelfGrade({ question, options, suggested, onGrade }: { question: ReactNode; options: readonly GradeOption[]; suggested: number; onGrade: (index: number) => void }) {
  return (
    <div className="sess-grade">
      <p className="sess-grade-q">{question}</p>
      <div className="sess-grades" role="group" aria-label="Tự chấm mức nhớ">
        {options.map((o, i) => (
          <button key={o.label} type="button" className={'sess-grade-btn' + (i === suggested ? ' btn-primary' : '')} aria-keyshortcuts={String(i + 1)} onClick={() => onGrade(i)}>
            <OptionKey n={i + 1} />
            <span>{o.label}</span>
            <small className="tabular">{o.when}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
