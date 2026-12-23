// "Kiểm tra định kỳ": a listening check taken every ~2 weeks. Since 2026-12-20 each test is DRAWN from the pool (20
// dictation sentences + 8 passages, several voices: core/benchmark drawCheckup); results of the old forms A–F stay.
// Scoring/storage: src/core/benchmark.ts. Step machine: ./checkupModel.ts. Nothing here records practice attempts.

import { useCallback, useEffect, useRef, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import { focusPageHeading } from '../../components/shellFocus';
import SessionScreen from '../../components/session/SessionScreen';
import ShortcutsHelp from '../../components/ShortcutsHelp';
import type { ShortcutAction } from '../../core/shortcuts';
import {
  buildCheckupResult,
  clearCheckupDraft,
  loadAbandoned,
  DRAWN_FORM,
  drawCheckup,
  formOfResult,
  itemsLastHeard,
  loadCheckupDraft,
  recordAbandoned,
  saveCheckupDraft,
  saveCheckupResult,
  useCheckups,
  wasAbandoned,
  type CheckupResult,
} from '../../core/benchmark';
import { BENCHMARK_FORMS } from '../../data/benchmark';
import { CHECKUP_POOL } from '../../data/benchmarkPool';
import { testVoiceLabel } from './useCheckupAudio';
import CheckupIntro from './CheckupIntro';
import { beginTest, continueTest, formOfTest, itemsDone, newTest, noteVoice, pauseTest, resumeDraft, stepLabel, type TestState } from './checkupModel';
import CheckupResultView from './CheckupResultView';
import CheckupTest from './CheckupTest';
import { useVoiceName } from './useCheckupAudio';
import '../dictation/dictation.css'; // CheckedSentence on the result screen
import './checkup.css';

type View = { kind: 'intro' } | { kind: 'test'; resumed: boolean } | { kind: 'result'; id: string; justFinished: boolean; saveFailed: boolean };

/** The one shared key the test answers (only while there are plays left): listening again. */
const SHARED: readonly ShortcutAction[] = ['replay'];

const SHORTCUTS = [
  { keys: ['Enter'], text: 'Nghe (lần đầu), rồi sang câu tiếp' },
  { keys: ['1–4'], text: 'Chọn đáp án (phần 2)' },
];

function initial(): { test: TestState | null; view: View } {
  const draft = loadCheckupDraft();
  const left = resumeDraft(draft, BENCHMARK_FORMS, CHECKUP_POOL);
  const test = left && continueTest(left, Date.now(), draft?.savedAt);
  return { test, view: test ? { kind: 'test', resumed: true } : { kind: 'intro' } };
}

export default function CheckupPage() {
  const results = useCheckups();
  const voiceName = useVoiceName();
  const [init] = useState(initial);
  // a test in progress: kept while it is paused (× in the test), until it is handed in or given up
  const [test, setTest] = useState<TestState | null>(init.test);
  // Latest test state for callbacks that arrive after an await (the voice that actually spoke).
  const testRef = useRef<TestState | null>(init.test);
  const [view, setView] = useState<View>(init.view);
  // The just-finished result, in case storage refused it and the store does not list it.
  const [local, setLocal] = useState<CheckupResult | null>(null);

  const pageRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    // the button that led here is gone (the test puts the focus itself)
    if (view.kind !== 'test') focusPageHeading(pageRef.current);
  }, [view.kind]);

  const update = useCallback((next: TestState) => {
    testRef.current = next;
    setTest(next);
    saveCheckupDraft(next);
  }, []);

  const voiceHeard = useCallback(
    (label: string | null) => {
      const cur = testRef.current;
      if (!cur) return;
      const next = noteVoice(cur, label);
      if (next !== cur) update(next);
    },
    [update],
  );

  const form = test ? formOfTest(test, BENCHMARK_FORMS, CHECKUP_POOL) : null;
  const [abandoned, setAbandoned] = useState(loadAbandoned);
  // the next test, drawn once per visit to the intro (the items heard least recently first)
  const [upcoming, setUpcoming] = useState(() => drawCheckup(CHECKUP_POOL, itemsLastHeard(results, abandoned, BENCHMARK_FORMS)));
  const redraw = (taken: readonly CheckupResult[]) => setUpcoming(drawCheckup(CHECKUP_POOL, itemsLastHeard(taken, loadAbandoned(), BENCHMARK_FORMS)));

  const start = () => {
    if (!upcoming) return;
    const now = Date.now();
    update(beginTest(newTest(upcoming, now, null), now)); // the voice is recorded when it actually speaks
    setView({ kind: 'test', resumed: false });
  };

  const finish = (s: TestState) => {
    const f = formOfTest(s, BENCHMARK_FORMS, CHECKUP_POOL);
    if (!f) return;
    const result = buildCheckupResult({
      form: f,
      dictation: s.dictation,
      comprehension: s.comprehension,
      voiceName: s.voiceName ?? testVoiceLabel(voiceName, f.id === DRAWN_FORM),
      startedAt: s.startedAt,
      pausedMs: s.pausedMs,
      now: Date.now(),
      seenBefore: wasAbandoned(abandoned, s.form, s.startedAt, s.items ? [...s.items.s, ...s.items.q] : undefined),
    });
    const ok = saveCheckupResult(result); // also clears the draft
    setLocal(result);
    testRef.current = null;
    setTest(null);
    setView({ kind: 'result', id: result.id, justFinished: true, saveFailed: !ok });
    redraw([...results, result]); // `results` is this render's list, without the test just finished
  };

  const abandon = () => {
    const cur = testRef.current;
    // Something was heard: this form is used up (the next start gives another form, a later result is flagged).
    const heard = cur && [...Object.values(cur.dictation), ...Object.values(cur.comprehension)].some((a) => (a?.plays ?? 0) > 0);
    if (cur && heard) {
      recordAbandoned(cur.form, Date.now(), cur.items ? [...cur.items.s, ...cur.items.q] : undefined);
      setAbandoned(loadAbandoned());
    }
    redraw(results);
    clearCheckupDraft();
    testRef.current = null;
    setTest(null);
    setView({ kind: 'intro' });
  };

  if (view.kind === 'test' && test && form) {
    return (
      <SessionScreen
        title="Kiểm tra định kỳ"
        onExit={() => {
          update(pauseTest(testRef.current ?? test, Date.now()));
          setView({ kind: 'intro' });
        }}
        exitLabel="Tạm dừng"
        steps={{ total: form.sentences.length + form.questions.length, done: itemsDone(test, form) }}
        count={<span aria-live="polite">{stepLabel(test, form)}</span>}
        help={<ShortcutsHelp look="text" shared={SHARED} items={SHORTCUTS} />}
      >
        <CheckupTest form={form} state={test} resumed={view.resumed} onChange={update} onVoice={voiceHeard} onFinish={finish} />
      </SessionScreen>
    );
  }

  if (view.kind === 'result') {
    const result = results.find((r) => r.id === view.id) ?? (local?.id === view.id ? local : null);
    if (result) {
      const list = results.some((r) => r.id === result.id) ? results : [...results, result];
      return (
        <div className="stack-lg page-browse ck-page" ref={pageRef}>
          <PageHeader title="Kết quả kiểm tra" subtitle="Điểm 0–100: 60% chép chính tả, 40% nghe hiểu." />
          <CheckupResultView
            result={result}
            results={list}
            form={formOfResult(result, BENCHMARK_FORMS, CHECKUP_POOL)}
            justFinished={view.justFinished}
            saveFailed={view.saveFailed}
            onBack={() => setView({ kind: 'intro' })}
          />
        </div>
      );
    }
  }

  return (
    <div className="stack-lg page-focus ck-page" ref={pageRef}>
      <PageHeader title="Kiểm tra định kỳ" subtitle="Bài nghe để đo tiến bộ." />
      <CheckupIntro
        form={upcoming}
        paused={test && form ? { form, state: test } : null}
        results={results}
        voiceName={testVoiceLabel(voiceName, upcoming.id === DRAWN_FORM)}
        onStart={start}
        onResume={() => {
          if (testRef.current) update(continueTest(testRef.current, Date.now()));
          setView({ kind: 'test', resumed: false });
        }}
        onAbandon={abandon}
        onShowResult={(id) => setView({ kind: 'result', id, justFinished: false, saveFailed: false })}
      />
    </div>
  );
}
