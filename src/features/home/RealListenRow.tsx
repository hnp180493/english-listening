// Hôm nay's listening row while there is a piece of real speech to suggest (core/realListen.ts, docs/progress-report.md
// §7). It takes the place of the usual "Nghe tiếng Anh" row (`plain`), never a second row, and is never the primary.
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { ExternalLink, Headphones } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { loadLessonProgress } from '../../core/lessons';
import { addListeningEntry, listeningToday, useListeningEntries, useListeningTimer } from '../../core/listening';
import { hrefFor } from '../../core/nav';
import { finished, opened, realListenText, rowMode, stateFor, type RealListenInput, type RealListenState } from '../../core/realListen';
import { useSettings } from '../../core/settings';
import { LESSONS } from '../../data/lessons';
import { tl } from '../../i18n';
import { getLibrary } from '../media/store';
import { useLiveStats } from './hooks';
import { updateRealListen, useRealListenState } from './realListenStore';
import './realListen.css';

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
  const box = useRef<HTMLDivElement>(null);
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

  if (mode.kind === 'plain') return <div ref={box} className="home-real-plain">{plain}</div>;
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
      <div ref={box} className="home-plan-item home-real-offer" role="group" aria-label="Ghi giờ nghe">
        <span className="home-plan-lead" aria-hidden="true">
          <Icon icon={Headphones} size={18} />
        </span>
        <span className="home-plan-text">
          <span className="home-plan-title">{tl`Vừa nghe trên YouGlish? Bạn rời app khoảng ${mode.minutes} phút`}</span>
          <span className="home-plan-detail">App không biết bạn nghe bao lâu. Nghe ít hơn thì sửa trong Nhật ký nghe.</span>
        </span>
        <span className="home-real-actions">
          <button type="button" className="btn btn-soft btn-sm" onClick={() => close(mode.minutes)}>
            {tl`Ghi ${mode.minutes} phút`}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => close(0)}>
            Không ghi
          </button>
        </span>
      </div>
    );
  }

  return (
    <div ref={box} className="home-real">
      <a
        className="home-plan-item home-real-main"
        href={text.href}
        {...(text.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        onClick={() => updateRealListen((s) => opened(s, Date.now()))}
      >
        <span className="home-plan-lead" aria-hidden="true">
          <Icon icon={Headphones} size={18} />
        </span>
        <span className="home-plan-text">
          <span className="home-plan-title">
            {text.title}
            {text.external && (
              <>
                <Icon icon={ExternalLink} size={14} className="home-real-ext" /> <span className="sr-only">(mở tab mới)</span>
              </>
            )}
          </span>
          <span className="home-plan-detail">{text.detail}</span>
        </span>
      </a>
      <a
        className="btn btn-ghost btn-sm home-real-log tabular"
        href={hrefFor('listening')}
        title={today.minutes > 0 ? tl`Nghe tiếng Anh: ${today.minutes}/${today.goal} phút` : 'Ghi giờ nghe'}
      >
        {today.minutes > 0 ? tl`${today.minutes}/${today.goal} phút` : 'Ghi giờ'}
      </a>
    </div>
  );
}
