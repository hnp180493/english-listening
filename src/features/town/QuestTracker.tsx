// The quest followed, at the top of the stage under the level (owner, 2026-11-26: "hướng dẫn làm nhiệm vụ như GTA"):
// what to do, where, how far (the stage's way there: StageHandle.guideDistance); a tap opens every quest, and a quest
// picked there is followed and walked to. The stage draws the way and the arrows (StageProps.guide). The re-listens are
// practice the learner may ignore (owner 2026-12-14: "nghe lại để luyện tập là optional … collapse/expand chứ ko nó hiện
// dài thòn"): one folded row at the end of the list, opened only on a tap, no dot on the card.

import { useEffect, useState, type RefObject } from 'react';
import { ChevronDown, Navigation } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { metres } from './engine/draw/guide';
import type { TownStageHandle } from './engine/stage';
import { isPractice, type Quest } from './quests';
import { getTownUi, setTownUi } from './townUi';
import type { PlaceId } from '../../data/townWorld';
import { Portrait } from './art';
import { hasFace } from './skin/person';
import { tl } from '../../i18n';

export interface QuestTrackerProps {
  quests: readonly Quest[];
  /** The one followed (quests.ts followed). */
  current: Quest | null;
  stage: RefObject<TownStageHandle | null>;
  /** Follow this one and go there. */
  onPick: (q: Quest) => void;
  /** A chapter to get to in time: when its clock runs out (ms since the epoch); the card counts down. */
  deadline?: number | null;
}

export default function QuestTracker({ quests, current, stage, onPick, deadline = null }: QuestTrackerProps) {
  const [open, setOpen] = useState(false);
  // the re-listens' row: folded until the learner opens it, then kept open or shut on this browser (townUi)
  const [practiceOpen, setPracticeOpenState] = useState(() => getTownUi().practiceOpen);
  const setPracticeOpen = (f: (o: boolean) => boolean) =>
    setPracticeOpenState((o) => {
      const next = f(o);
      setTownUi({ practiceOpen: next });
      return next;
    });
  const [far, setFar] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  // the countdown of a chapter to get to in time
  useEffect(() => {
    if (!deadline) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [deadline]);
  const left = deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : null;
  // how far, read from the stage a few times a second (the way is found there)
  const hasTarget = !!current?.target;
  useEffect(() => {
    if (!hasTarget) return;
    const read = () => setFar(stage.current?.guideDistance() ?? null);
    const first = window.setTimeout(read, 0);
    const id = window.setInterval(read, 400);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [hasTarget, current?.id, stage]);
  if (!current) return null;
  // whom it is about, when it is about somebody
  const face = current.target?.kind === 'resident' && hasFace(current.target.id) ? current.target.id : null;
  const main = quests.filter((q) => !isPractice(q));
  const practice = quests.filter(isPractice);
  const shownFar = hasTarget ? far : null;
  return (
    <div className={'town-quest' + (open ? ' is-open' : '')}>
      <button type="button" className="town-quest-card" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={tl`Nhiệm vụ: ${current.title}. ${current.step}`}>
        {face ? (
          <Portrait placeId={face as PlaceId} size={44} shape="card" />
        ) : (
          <span className="town-quest-icon" aria-hidden="true">
            <Icon icon={Navigation} size={20} />
          </span>
        )}
        <span className="town-quest-text">
          <span className="town-quest-title">{current.title}</span>
          {left !== null ? (
            // against the clock: the time first, then how far (the step is in the list; a long one cut the time off)
            <span className="town-quest-step">
              <span className={'town-quest-clock tabular' + (left <= 15 ? ' is-low' : '')}>{left > 0 ? tl`Còn ${left} giây` : 'Hết giờ'}</span>
              {shownFar !== null && shownFar >= 1.6 && <span className="town-quest-far tabular"> · {metres(shownFar)}</span>}
            </span>
          ) : (
            <span className="town-quest-step">
              <span className="town-quest-do">{current.step}</span>
              {shownFar !== null && shownFar >= 1.6 && <span className="town-quest-far tabular"> · {metres(shownFar)}</span>}
            </span>
          )}
        </span>
        {quests.length > 1 && (
          <span className="town-quest-more" aria-hidden="true">
            <Icon icon={ChevronDown} size={16} />
          </span>
        )}
      </button>
      {open && (
        <ul className="town-quest-list" aria-label="Nhiệm vụ">
          {main.map(row)}
          {practice.length > 0 && (
            <li>
              <button type="button" className="town-quest-row town-quest-group" onClick={() => setPracticeOpen((o) => !o)} aria-expanded={practiceOpen}>
                <span className="town-quest-text">
                  <span className="town-quest-title">{tl`Luyện nghe lại · ${practice.length} bài`}</span>
                  <span className="town-quest-step">Không bắt buộc, nghe khi muốn ôn</span>
                </span>
                <span className="town-quest-more" aria-hidden="true">
                  <Icon icon={ChevronDown} size={16} />
                </span>
              </button>
            </li>
          )}
          {practiceOpen && practice.map(row)}
        </ul>
      )}
    </div>
  );

  function row(q: Quest) {
    return (
      <li key={q.id}>
        <button
          type="button"
          className={'town-quest-row' + (q.id === current!.id ? ' is-on' : '') + (isPractice(q) ? ' is-practice' : '')}
          aria-current={q.id === current!.id ? 'true' : undefined}
          onClick={() => {
            setOpen(false);
            onPick(q);
          }}
        >
          <span className="town-quest-tag">{q.tag}</span>
          <span className="town-quest-text">
            <span className="town-quest-title">{q.title}</span>
            <span className="town-quest-step">{q.step}</span>
          </span>
        </button>
      </li>
    );
  }
}
