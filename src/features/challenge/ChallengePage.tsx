// "Thử thách tuần" (docs/motivation.md §5): the week's eight hard sentences, dictated one after the other with the
// dictation card (features/dictation/Exercise). Only the first check of each sentence counts (a retry is practice);
// the score is kept when it beats the week's best (core/weeklyStore), and the best ever stands as a statue in the
// town's square. Nothing here records practice attempts: a test is not practice (core/weekly).

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CircleHelp } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import SessionScreen, { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { useWarmAhead, WARM_AHEAD } from '../../components/session/useWarmAhead';
import { rightOnFirstListen } from '../../core/dictation/listens';
import { hrefFor } from '../../core/nav';
import { bestEver, daysLeftInWeek, TIER_NAME, tierOf, weekBest, weeklyScore, weeklySentences, weekOf, WEEKLY_SIZE, type WeeklyAnswer } from '../../core/weekly';
import { recordWeeklyRun, useWeekly } from '../../core/weeklyStore';
import { SENTENCES } from '../../data/sentences';
import Exercise, { type CheckedInfo } from '../dictation/Exercise';
import { sentenceLine } from '../dictation/sentenceAudio';
import { tl, tr } from '../../i18n';
import '../dictation/dictation.css';
import './challenge.css';

type Phase = { kind: 'intro' } | { kind: 'run'; index: number; take: number } | { kind: 'done'; score: number; beat: boolean };

export default function ChallengePage() {
  const [now, setNow] = useState(() => Date.now());
  const week = weekOf(now);
  const sentences = useMemo(() => weeklySentences(SENTENCES, week), [week]);
  const store = useWeekly();
  const best = weekBest(store, week);
  const ever = bestEver(store);
  const tier = tierOf(ever);
  const [phase, setPhase] = useState<Phase>({ kind: 'intro' });
  const [answers, setAnswers] = useState<(WeeklyAnswer | null)[]>([]);
  // the sentence on screen whose answer was checked: its tick is full
  const [checkedKey, setCheckedKey] = useState('');

  // the sentences to come; on the intro, the first one
  const from = phase.kind === 'run' ? phase.index + 1 : 0;
  const upcoming = useMemo(() => (phase.kind === 'done' ? [] : sentences.slice(from, from + (phase.kind === 'intro' ? 1 : WARM_AHEAD)).map((s) => sentenceLine(s))), [phase.kind, from, sentences]);
  useWarmAhead(upcoming);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [phase]);

  const start = () => {
    setNow(Date.now()); // the page may have been open since last week
    setAnswers(sentences.map(() => null));
    setCheckedKey('');
    setPhase({ kind: 'run', index: 0, take: 0 });
  };

  const finish = (list: (WeeklyAnswer | null)[]) => {
    const score = weeklyScore(list.map((a) => a ?? { score: 0, firstListen: false }), sentences.length || WEEKLY_SIZE);
    const before = weekBest(store, week);
    recordWeeklyRun(score, week);
    setPhase({ kind: 'done', score, beat: before === null || score > before });
  };

  const next = (list: (WeeklyAnswer | null)[] = answers) => {
    if (phase.kind !== 'run') return;
    if (phase.index + 1 >= sentences.length) finish(list);
    else setPhase({ kind: 'run', index: phase.index + 1, take: 0 });
  };

  if (phase.kind === 'run') {
    const s = sentences[phase.index];
    const key = `${s.id}:${phase.take}`;
    const onChecked = (info: CheckedInfo) => {
      setCheckedKey(key);
      // only the first check of a sentence counts
      if (answers[phase.index]) return;
      const score = info.revealed ? 0 : info.score;
      const answer: WeeklyAnswer = { score, firstListen: rightOnFirstListen({ score, hinted: info.hinted, revealed: info.revealed, listens: info.listens }) };
      setAnswers((a) => a.map((x, i) => (i === phase.index ? answer : x)));
    };
    return (
      <SessionScreen
        title="Thử thách tuần"
        onExit={() => setPhase({ kind: 'intro' })}
        steps={{ total: sentences.length, done: phase.index + (checkedKey === key ? 1 : 0), open: checkedKey !== key }}
        count={`${phase.index + 1}/${sentences.length}`}
      >
        <Exercise
          key={key}
          sentence={s}
          autoPlay
          focusOnMount
          note={answers[phase.index] && checkedKey !== key ? 'Lần này chỉ để luyện, điểm của câu đã tính ở lần đầu.' : 'Chỉ lần Kiểm tra đầu tiên của mỗi câu được tính điểm.'}
          nextLabel={phase.index + 1 >= sentences.length ? 'Xem điểm' : undefined}
          onChecked={onChecked}
          onNext={() => next()}
          onRetry={() => setPhase({ ...phase, take: phase.take + 1 })}
          onSkip={() => {
            const list = answers.map((x, i) => (i === phase.index && !x ? { score: 0, firstListen: false } : x));
            setAnswers(list);
            next(list);
          }}
        />
      </SessionScreen>
    );
  }

  if (phase.kind === 'done') {
    const doneTier = tierOf(bestEver(store));
    return (
      <SessionScreen title="Thử thách tuần" onExit={() => setPhase({ kind: 'intro' })} steps={{ total: sentences.length, done: sentences.length }}>
        <SessionBody>
          <div aria-live="polite">
            <h2 className="sess-done">{tl`Xong ${sentences.length} câu!`}</h2>
            <p className="sess-fig">
              <b className="tabular">{phase.score}</b>
              <span>điểm tuần này</span>
            </p>
            <p className="chal-line">{phase.beat ? tr('Điểm cao nhất của bạn tuần này.') : tl`Chưa vượt điểm cao nhất tuần này (${best ?? 0}).`}</p>
            {doneTier && <p className="chal-line">{tl`Tượng của bạn ở quảng trường: ${tr(TIER_NAME[doneTier])}.`}</p>}
          </div>
        </SessionBody>
        <SessionDock>
          <button type="button" className="dock-key" onClick={start}>
            Làm lại
          </button>
          <a className="btn btn-primary btn-lg dock-main" href={hrefFor('town')}>
            Xem tượng trong thị trấn
          </a>
        </SessionDock>
      </SessionScreen>
    );
  }

  const left = daysLeftInWeek(now);
  return (
    <div className="stack-lg page-focus chal-page">
      <PageHeader title="Thử thách tuần" />
      <p className="chal-lead">{tl`${WEEKLY_SIZE} câu khó, giống nhau cho cả tuần. Còn ${left} ngày.`}</p>
      <button type="button" className="btn btn-primary btn-lg chal-start" onClick={start} disabled={sentences.length === 0}>
        Bắt đầu
        <Icon icon={ArrowRight} size={19} />
      </button>
      {ever !== null && (
        <dl className="chal-facts">
          <div>
            <dt>Tuần này</dt>
            <dd className="tabular">{best === null ? tr('Chưa làm') : tl`${best} điểm`}</dd>
          </div>
          <div>
            <dt>Cao nhất</dt>
            <dd className="tabular">{tl`${ever} điểm`}</dd>
          </div>
          {tier && (
            <div>
              <dt>Tượng</dt>
              <dd>{tr(TIER_NAME[tier])}</dd>
            </div>
          )}
        </dl>
      )}
      <details className="how">
        <summary>
          <Icon icon={CircleHelp} size={18} />
          Điểm và tượng tính thế nào?
        </summary>
        <ul className="stack-sm chal-how">
          <li>Đúng hết câu sau 1 lần nghe: trọn điểm câu đó. Nghe lại nhiều lần mới đúng: 85%. Chưa đúng hết: 70% số từ đúng.</li>
          <li>Chỉ lần Kiểm tra đầu tiên của mỗi câu được tính; Làm lại chỉ để luyện.</li>
          <li>Có điểm là có tượng đồng ở quảng trường thị trấn. Từ 70 điểm là tượng bạc, từ 90 điểm là tượng vàng.</li>
          <li>Bài thử thách không tính vào mục tiêu ngày và báo cáo tiến bộ.</li>
        </ul>
      </details>
    </div>
  );
}
