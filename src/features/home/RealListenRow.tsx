// Hôm nay's listening row while there is a piece of real speech to suggest (core/realListen.ts, docs/progress-report.md
// §7). It takes the place of the usual "Nghe tiếng Anh" row (`plain`), never a second row, and is never the primary.
// Always one <li> of the page's list, whatever it shows.
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { loadLessonProgress } from '../../core/lessons';
import { addListeningEntry, listeningToday, useListeningEntries, useListeningTimer } from '../../core/listening';
import { hrefFor } from '../../core/nav';
import { finished, opened, realListenText, rowMode, stateFor, type RealListenInput, type RealListenState } from '../../core/realListen';
import { useSettings } from '../../core/settings';
import { LESSONS } from '../../data/lessons';
import { tl } from '../../i18n';
import { getLibrary } from '../media/store';
import { RowText } from './HomeRow';
import { useLiveStats } from './hooks';
import { updateRealListen, useRealListenState } from './realListenStore';

const media = () => getLibrary().items;
const youtubeInApp = () => location.protocol !== 'file:';

export default function RealListenRow({ now, plain }: { now: number; plain: ReactNode }) {
  const stored = useRealListenState();
  const { attempts } = useLiveStats();
  const entries = useListeningEntries();
  const timer = useListeningTimer();
  const { listenGoal } = useSettings();
  const { state, settle } = useMemo(() => {
    const input: RealListenInput = { attempts, lessons: LESSONS, lessonProgress: loadLessonProgress(), media, youtubeInApp: youtubeInApp() };
    const state = stateFor(stored, now, input);
    // the choice made here is kept, unless the stored state moved on since: then it is asked again
    return { state, settle: (newest: RealListenState) => (newest === stored ? state : stateFor(newest, now, input)) };
  }, [stored, now, attempts]);
  useEffect(() => updateRealListen(settle), [settle]);

  // The buttons of the offer disappear with it: keep the keyboard's place on the row that comes back.
  const box = useRef<HTMLLIElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    box.current?.querySelector('a')?.focus({ preventScroll: true });
  });

  const today = listeningToday(entries, now, listenGoal);
  const mode = rowMode(state, Math.max(now, state.backAt ?? 0), {
    goal: listenGoal,
    minutesToday: today.minutes,
    hasTimer: timer !== null,
    loggedAt: entries.filter((e) => e.source !== 'app').map((e) => e.updatedAt),
  });

  if (mode.kind === 'plain') return <li ref={box}>{plain}</li>;
  const text = realListenText(mode.pick, media);

  if (mode.kind === 'offer') {
    const close = (minutes: number) => {
      if (minutes > 0) {
        addListeningEntry({ minutes, source: 'youtube', title: `YouGlish: ${mode.pick.phrase ?? ''}`, url: text.href, startedAt: state.leftAt });
      }
      refocus.current = true;
      updateRealListen(finished);
    };
    return (
      <li ref={box}>
        <div className="list-row home-offer" role="group" aria-label="Ghi giờ nghe">
          <span className="list-row-body">
            <RowText
              title={tl`Vừa nghe trên YouGlish? Bạn rời app khoảng ${mode.minutes} phút`}
              detail="App không biết bạn nghe bao lâu. Nghe ít hơn thì sửa trong Nhật ký nghe."
            />
          </span>
          <span className="home-offer-btns">
            <button type="button" className="btn" onClick={() => close(mode.minutes)}>
              {tl`Ghi ${mode.minutes} phút`}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => close(0)}>
              Không ghi
            </button>
          </span>
        </div>
      </li>
    );
  }

  // the whole row opens the piece (home-real-main reaches over it); the minutes at its end lead to Nhật ký nghe
  return (
    <li ref={box}>
      <div className="list-row home-real">
        <a
          className="list-row-body home-real-main"
          href={text.href}
          {...(text.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          onClick={() => updateRealListen((s) => opened(s, Date.now()))}
        >
          <RowText title={text.title} detail={text.detail} />
          {text.external && <span className="sr-only">(mở tab mới)</span>}
        </a>
        <span className="list-row-end">
          <a
            className="home-real-log tabular"
            href={hrefFor('listening')}
            title={today.minutes > 0 ? tl`Nghe tiếng Anh: ${today.minutes}/${today.goal} phút` : 'Ghi giờ nghe'}
          >
            {today.minutes > 0 ? tl`${today.minutes}/${today.goal} phút` : 'Ghi giờ'}
          </a>
          <Icon icon={text.external ? ExternalLink : ChevronRight} size={text.external ? 18 : 20} />
        </span>
      </div>
    </li>
  );
}
