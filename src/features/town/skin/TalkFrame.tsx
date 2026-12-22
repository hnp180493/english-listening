// The frame every conversation with one person stands in (docs/design-system.md "Giao diện game"): what is on (the
// episode, its steps) at the top left, the way out at the top right, the person head and shoulders, their name on a
// plate in their own colour, and the panel at the foot. The world stays in sight above the panel. Only the panel
// scrolls: the person, the name and the way out never leave.

import type { ReactNode, Ref } from 'react';
import { X } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import Bust, { type BustProps } from './Bust';
import { personStyle } from './person';

export interface TalkFrameProps {
  /** Who stands on the panel, and their face. */
  bust: BustProps;
  /** The name on the plate. */
  name: string;
  /** Where the talk happens, small beside the name. */
  place?: string;
  /** What else sits on the plate (their hearts). */
  plate?: ReactNode;
  /** What is on: "Tập 1" over "Ly cà phê đầu tiên", with its steps under it. */
  kind?: ReactNode;
  title?: ReactNode;
  steps?: ReactNode;
  onLeave: () => void;
  leaveLabel?: string;
  leaveTitle?: string;
  /** The panel: its name for a screen reader, its extra classes, its element. */
  label: string;
  className?: string;
  boxRef?: Ref<HTMLElement>;
  children: ReactNode;
}

export default function TalkFrame({ bust, name, place, plate, kind, title, steps, onLeave, leaveLabel = 'Rời cuộc trò chuyện', leaveTitle = 'Rời cuộc trò chuyện (Esc)', label, className, boxRef, children }: TalkFrameProps) {
  return (
    <>
      <div className="game-talk-top">
        {(kind || title || steps) && (
          <div className="game-talk-tag">
            {kind && <span className="game-talk-kind">{kind}</span>}
            {title && <b className="game-talk-title">{title}</b>}
            {steps}
          </div>
        )}
        <button type="button" className="game-sq town-talk-close" onClick={onLeave} aria-label={leaveLabel} title={leaveTitle} aria-keyshortcuts="Escape">
          <Icon icon={X} size={22} strokeWidth={3} />
        </button>
      </div>
      <div className="game-talk" style={personStyle(bust.who)}>
        <div className="game-talk-stand">
          <Bust {...bust} />
        </div>
        <div className="game-plate">
          <span className="game-plate-name">{name}</span>
          {place && <span className="game-plate-place">{place}</span>}
          {plate}
        </div>
        <section ref={boxRef} className={'town-talk' + (className ? ' ' + className : '')} role="group" aria-label={label} tabIndex={-1}>
          {children}
        </section>
      </div>
    </>
  );
}
