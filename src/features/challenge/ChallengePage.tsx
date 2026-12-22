// "Thử thách tuần" (docs/motivation.md §5): the week's eight hard sentences, dictated one after the other with the
// dictation card (features/dictation/Exercise). Only the first check of each sentence counts (a retry is practice);
// the score is kept when it beats the week's best (core/weeklyStore), and the best ever stands as a statue in the
// town's square. Nothing here records practice attempts: a test is not practice (core/weekly).

import { useMemo, useState } from 'react';
import { CircleHelp, Trophy } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import { rightOnFirstListen } from '../../core/dictation/listens';
import { hrefFor } from '../../core/nav';
import { bestEver, daysLeftInWeek, TIER_NAME, tierOf, weekBest, weeklyScore, weeklySentences, weekOf, WEEKLY_SIZE, type WeeklyAnswer } from '../../core/weekly';
import { recordWeeklyRun, useWeekly } from '../../core/weeklyStore';
import { SENTENCES } from '../../data/sentences';
import Exercise, { type CheckedInfo } from '../dictation/Exercise';
import { tl, tr } from '../../i18n';
import '../dictation/dictation.css';
import './challenge.css';

type Phase = { kind: 'intro' } | { kind: 'run'; index: number; take: number } | { kind: 'done'; score: number; beat: boolean };

export default function ChallengePage() {
  const [now] = useState(() => Date.now());
  const week = weekOf(now);
  const sentences = useMemo(() => weeklySentences(SENTENCES, week), [week]);
  const store = useWeekly();
  const best = weekBest(store, week);
  const ever = bestEver(store);
  const tier = tierOf(ever);
  const [phase, setPhase] = useState<Phase>({ kind: 'intro' });
  const [answers, setAnswers] = useState<(WeeklyAnswer | null)[]>([]);

  const start = () => {
    setAnswers(sentences.map(() => null));
    setPhase({ kind: 'run', index: 0, take: 0 });
  };

  const finish = (list: (WeeklyAnswer | null)[]) => {
    const score = weeklyScore(list.map((a) => a ?? { score: 0, firstListen: false }), sentences.length || WEEKLY_SIZE);
    const before = weekBest(store, week);
    recordWeeklyRun(score);
    setPhase({ kind: 'done', score, beat: before === null || score > before });
  };

  const next = (list: (WeeklyAnswer | null)[] = answers) => {
    if (phase.kind !== 'run') return;
    if (phase.index + 1 >= sentences.length) finish(list);
    else setPhase({ kind: 'run', index: phase.index + 1, take: 0 });
  };

  if (phase.kind === 'run') {
    const s = sentences[phase.index];
    const onChecked = (info: CheckedInfo) => {
      // only the first check of a sentence counts
      if (answers[phase.index]) return;
      const score = info.revealed ? 0 : info.score;
      const answer: WeeklyAnswer = { score, firstListen: rightOnFirstListen({ score, hinted: info.hinted, revealed: info.revealed, listens: info.listens }) };
      setAnswers((a) => a.map((x, i) => (i === phase.index ? answer : x)));
    };
    const top = (
      <div className="dict-goal">
        <div className="progress dict-goal-bar" role="progressbar" aria-valuemin={0} aria-valuemax={sentences.length} aria-valuenow={phase.index} aria-label={tl`Câu ${phase.index + 1}/${sentences.length}`}>
          <span style={{ width: `${(phase.index / sentences.length) * 100}%` }} />
        </div>
        <span className="dict-goal-v" aria-hidden="true">
          {tl`Câu ${phase.index + 1}/${sentences.length}`}
        </span>
      </div>
    );
    return (
      <div className="stack-lg page-focus chal-page">
        <PageHeader title="Thử thách tuần" subtitle="Chỉ lần Kiểm tra đầu tiên của mỗi câu được tính điểm." />
        <Exercise
          key={`${s.id}:${phase.take}`}
          sentence={s}
          autoPlay
          focusOnMount
          top={top}
          onChecked={onChecked}
          onNext={() => next()}
          onRetry={() => setPhase({ ...phase, take: phase.take + 1 })}
          onSkip={() => {
            const list = answers.map((x, i) => (i === phase.index && !x ? { score: 0, firstListen: false } : x));
            setAnswers(list);
            next(list);
          }}
        />
      </div>
    );
  }

  if (phase.kind === 'done') {
    const doneTier = tierOf(bestEver(store));
    return (
      <div className="stack-lg page-focus chal-page">
        <PageHeader title="Thử thách tuần" subtitle={tl`Tuần bắt đầu ${week}`} />
        <section className="card chal-result" aria-live="polite">
          <Icon icon={Trophy} size={28} className="chal-trophy" />
          <p className="chal-score tabular">{tl`${phase.score} điểm`}</p>
          <p className="chal-line">{phase.beat ? tr('Điểm cao nhất của bạn tuần này.') : tl`Chưa vượt điểm cao nhất tuần này (${best ?? 0}).`}</p>
          {doneTier && <p className="chal-line">{tl`Tượng của bạn ở quảng trường: ${tr(TIER_NAME[doneTier])}.`}</p>}
          <div className="chal-actions">
            <a className="btn btn-primary" href={hrefFor('town')}>
              Xem tượng trong thị trấn
            </a>
            <button type="button" className="btn btn-ghost" onClick={start}>
              Làm lại
            </button>
          </div>
        </section>
      </div>
    );
  }

  const left = daysLeftInWeek(now);
  return (
    <div className="stack-lg page-browse chal-page">
      <PageHeader title="Thử thách tuần" subtitle={tl`${WEEKLY_SIZE} câu khó, giống nhau cho cả tuần. Còn ${left} ngày.`} />
      <section className="card chal-intro">
        <dl className="chal-facts">
          <div>
            <dt>Tuần này</dt>
            <dd className="tabular">{best === null ? tr('Chưa làm') : tl`${best} điểm`}</dd>
          </div>
          <div>
            <dt>Cao nhất</dt>
            <dd className="tabular">{ever === null ? tr('Chưa có') : tl`${ever} điểm`}</dd>
          </div>
          <div>
            <dt>Tượng</dt>
            <dd>{tier ? tr(TIER_NAME[tier]) : tr('Chưa có')}</dd>
          </div>
        </dl>
        <button type="button" className="btn btn-primary btn-lg" onClick={start} disabled={sentences.length === 0}>
          Bắt đầu
        </button>
      </section>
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
