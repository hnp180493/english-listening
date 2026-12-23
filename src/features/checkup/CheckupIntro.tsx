import { useState } from 'react';
import { ArrowRight, ChevronRight, CircleHelp, VolumeX } from 'lucide-react';
import { Icon } from '../../components/Icon';
import {
  CHECKUP_CADENCE_DAYS,
  checkupDue,
  DRAWN_FORM,
  MAX_PLAYS,
  RETAKE_WINDOW_DAYS,
  shortVoiceName,
  type CheckupResult,
} from '../../core/benchmark';
import { hrefFor } from '../../core/nav';
import { ttsSupported } from '../../core/tts';
import type { BenchmarkForm } from '../../data/benchmarkTypes';
import { dateVi, formName, minutesOf, partLabel, stepLabel, type TestState } from './checkupModel';
import { tl } from '../../i18n';

const SHOWN = 6;

export default function CheckupIntro({
  form,
  paused,
  results,
  voiceName,
  onStart,
  onResume,
  onAbandon,
  onShowResult,
}: {
  form: BenchmarkForm | null;
  /** A test left with ×: it goes on from where it stopped. */
  paused: { form: BenchmarkForm; state: TestState } | null;
  results: readonly CheckupResult[];
  voiceName: string | null;
  onStart: () => void;
  onResume: () => void;
  onAbandon: () => void;
  onShowResult: (id: string) => void;
}) {
  const canSpeak = ttsSupported();
  const [now] = useState(() => Date.now());
  const due = checkupDue(results, now, true);
  const recent = [...results].sort((a, b) => b.at - a.at).slice(0, SHOWN);
  const tooSoon = due.kind === null && due.daysSince !== null && due.daysSince < CHECKUP_CADENCE_DAYS;
  // A retake within a week is not counted in the report's trend: ask once before starting it.
  const retake = due.daysSince !== null && due.daysSince < RETAKE_WINDOW_DAYS;
  const [confirm, setConfirm] = useState<'retake' | 'quit' | null>(null);
  const voice = shortVoiceName(voiceName);

  const noVoice = !canSpeak && (
    <div className="callout callout-warn" role="alert">
      <Icon icon={VolumeX} size={16} />
      <div>Trình duyệt này không có giọng đọc tiếng Anh. Hãy dùng Chrome, Edge hoặc Safari bản mới.</div>
    </div>
  );

  return (
    <>
      {paused ? (
        <section className="ck-intro" aria-labelledby="ck-intro-title">
          <h2 id="ck-intro-title" className="section-title">
            Bài đang làm dở
          </h2>
          <p className="ck-fig">
            <b className="tabular">{stepLabel(paused.state, paused.form)}</b>
            <span>{partLabel(paused.state)}</span>
          </p>
          <p className="ck-rules">Các câu trả lời đã được lưu trên máy này. Làm tiếp ngay chỗ vừa dừng.</p>
          {noVoice}
          {confirm === 'quit' ? (
            <div className="callout callout-warn ck-ask" role="alert">
              <p>Bỏ bài đang làm? Các câu trả lời sẽ không được lưu.</p>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    setConfirm(null);
                    onAbandon();
                  }}
                >
                  Bỏ bài
                </button>
                <button type="button" className="btn btn-primary" onClick={onResume} autoFocus>
                  Làm tiếp
                </button>
              </div>
            </div>
          ) : (
            <div className="ck-actions">
              <button type="button" className="btn btn-primary btn-lg ck-go" onClick={onResume} disabled={!canSpeak}>
                Làm tiếp
                <Icon icon={ArrowRight} size={19} />
              </button>
              <button type="button" className="link-btn" onClick={() => setConfirm('quit')}>
                Bỏ bài
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="ck-intro" aria-labelledby="ck-intro-title">
          <h2 id="ck-intro-title" className="section-title">
            {results.length ? 'Kiểm tra lại' : 'Bài kiểm tra đầu vào'}
          </h2>
          {form && <p className="ck-lead">{tl`Khoảng ${minutesOf(form)} phút. Không có nghe chậm, không có gợi ý.`}</p>}
          <ol className="ck-parts">
            <li>
              <b>Chép chính tả</b>
              <span>{tl`Nghe ${form?.sentences.length ?? 20} câu, gõ lại.`}</span>
            </li>
            <li>
              <b>Nghe hiểu</b>
              <span>{tl`${form?.questions.length ?? 8} đoạn ngắn (có đoạn là hai người nói chuyện), mỗi đoạn một câu hỏi.`}</span>
            </li>
          </ol>
          <p className="ck-rules">
            {tl`Mỗi câu, mỗi đoạn nghe tối đa ${MAX_PLAYS} lần, ở tốc độ tự nhiên. Không nghe ra thì gõ phần nghe được, hoặc để trống.`}
          </p>
          {noVoice}
          {tooSoon && due.daysSince !== null && due.nextDueAt !== null && (
            <p className="ck-rules">
              {tl`Lần gần nhất cách đây ${due.daysSince === 0 ? 'chưa tới 1 ngày' : tl`${due.daysSince} ngày`}. Nên làm cách nhau khoảng 2 tuần (từ ${dateVi(due.nextDueAt)}) để thấy rõ thay đổi.`}
            </p>
          )}
          {confirm === 'retake' ? (
            <div className="callout callout-warn ck-ask" role="alert">
              <p>
                Bạn vừa làm bài cách đây chưa tới {RETAKE_WINDOW_DAYS} ngày. Làm lại sớm như vậy sẽ không được tính vào xu hướng trong báo cáo, vì điểm
                lần sau dễ cao hơn nhờ quen bài.
              </p>
              <div className="row">
                <button type="button" className="btn" onClick={onStart}>
                  Vẫn làm bài
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirm(null)} autoFocus>
                  Để sau
                </button>
              </div>
            </div>
          ) : (
            <div className="ck-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg ck-go"
                onClick={() => (retake ? setConfirm('retake') : onStart())}
                disabled={!canSpeak || !form}
              >
                Bắt đầu
                <Icon icon={ArrowRight} size={19} />
              </button>
              {voice && <span className="meta">Giọng: {voice}</span>}
            </div>
          )}
        </section>
      )}

      {recent.length > 0 && (
        <section>
          <div className="ck-sec-head">
            <h2 className="section-title">Các lần trước</h2>
            <a className="link-btn" href={hrefFor('stats', { view: 'report' })}>
              Xem báo cáo
            </a>
          </div>
          <ul className="list-rows">
            {recent.map((r) => (
              <li key={r.id}>
                <button type="button" className="list-row ck-past" onClick={() => onShowResult(r.id)}>
                  <span className="ck-past-score tabular">{r.score}</span>
                  <span className="list-row-body">
                    <span className="list-row-title">
                      <span className="list-row-text">
                        {dateVi(r.at)}
                        {r.form !== DRAWN_FORM && <> · {formName(r.form)}</>}
                      </span>
                    </span>
                    <span className="list-row-meta">
                      Chép chính tả {r.dictation.pct}% · nghe hiểu {r.comprehension.correct}/{r.comprehension.total}
                    </span>
                  </span>
                  <span className="list-row-end">
                    <Icon icon={ChevronRight} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <details className="how">
        <summary>
          <Icon icon={CircleHelp} size={18} />
          Vì sao nên kiểm tra định kỳ?
        </summary>
        <div className="stack-sm prose">
          <p>
            Luyện hằng ngày khó thấy mình tiến bộ. Cứ khoảng 2 tuần làm một bài với câu mới (không có trong phần luyện), bạn có một con số để so
            sánh với chính mình.
          </p>
          <p>
            Điểm = 60% số từ chép đúng + 40% số câu hỏi trả lời đúng. Mỗi lần, đề được rút ngẫu nhiên từ một kho câu, ưu tiên câu bạn chưa nghe hoặc nghe lâu nhất, nên không nhớ được đáp án. Câu được đọc bằng vài giọng khác nhau (Mỹ, Anh, Úc; nam và nữ), như nghe người thật.
          </p>
          <p>
            Mỗi câu nghe hiểu là 5 điểm, nên chênh dưới khoảng 10–15 điểm giữa hai lần có thể chỉ do đề; cần vài lần mới thấy xu hướng. Điểm này đo khả
            năng nghe giọng máy đọc câu soạn sẵn, thường cao hơn khi nghe người thật ngoài đời (nói nhanh hơn, có tiếng ồn). Bài kiểm tra không tính
            vào lượt luyện hay lịch ôn tập.
          </p>
        </div>
      </details>
    </>
  );
}
