import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent, type RefObject } from 'react';
import './session.css';

export interface AnswerFieldProps {
  value: string;
  onChange: (v: string) => void;
  /** Enter (never a new line: an answer is one sentence). */
  onSubmit: () => void;
  /** Ruled lines before anything is typed: 1 for a phrase, 2 for a sentence. */
  rows?: number;
  placeholder: string;
  /** Accessible name (defaults to the placeholder). */
  ariaLabel?: string;
  id?: string;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  onKeyDown?: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  readOnly?: boolean;
  invalid?: boolean;
  describedBy?: string;
  maxLength?: number;
  /** Esc leaves it for the sheet around it, whose ✕ says "(Esc)" (features/town/panelKeys.ts escInField). */
  escLeaves?: boolean;
}

/**
 * Where the learner types what they heard: big letters on ruled lines, no box. A <textarea>, so a long sentence wraps
 * and grows line by line; Enter submits. No spelling help from the phone (it would give the answer away).
 */
export default function AnswerField({ value, onChange, onSubmit, rows = 2, placeholder, ariaLabel, id, inputRef, onKeyDown, readOnly, invalid, describedBy, maxLength = 400, escLeaves }: AnswerFieldProps) {
  const own = useRef<HTMLTextAreaElement>(null);
  const ref = inputRef ?? own;
  // grows with what is typed (field-sizing: content where the browser has it; this elsewhere)
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || (typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content'))) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value, ref]);
  return (
    <textarea
      ref={ref}
      id={id}
      className="sess-answer"
      lang="en"
      rows={rows}
      style={{ '--rows': rows } as CSSProperties}
      value={value}
      placeholder={placeholder}
      aria-label={ariaLabel ?? placeholder}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      readOnly={readOnly}
      maxLength={maxLength}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="none"
      spellCheck={false}
      enterKeyHint="done"
      data-esc-leaves={escLeaves ? '' : undefined}
      onChange={(e) => onChange(e.target.value.replace(/\s*\n\s*/g, ' '))}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || e.key !== 'Enter' || e.nativeEvent.isComposing || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
        e.preventDefault();
        if (!e.repeat) onSubmit();
      }}
    />
  );
}
