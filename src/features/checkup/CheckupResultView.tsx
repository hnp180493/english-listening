import { useMemo, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, TriangleAlert, Volume2, X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import SwapLabel from '../../components/SwapLabel';
import { PhDot } from '../../components/PhTag';
import { checkSentence, DRAWN_FORM, type CheckupResult, type SentenceCheck } from '../../core/benchmark';
import { hrefFor } from '../../core/nav';
import { sayOf } from '../../core/playback';
import type { BenchmarkForm, BenchmarkSentence } from '../../data/benchmarkTypes';
import AiExplain from '../ai/AiExplain';
import CheckedSentence from '../dictation/CheckedSentence';
import { safeDecode } from '../dictation/decodeCache';
import { comparisonFor, comparisonSummary, dateVi, dayMonthVi, durationVi, formName, missedIdsOf, phenomenonRows, weakestPhenomenon } from './checkupModel';
import { useCheckupAudio, type CheckupAudio, type LineVoices } from './useCheckupAudio';
import { tl, tr } from '../../i18n';

/** Rows of the review shown before "Xem cả 20 câu". */
const SHOWN = 6;

/**
 * "Mất âm H" → "mất âm H" (inside "Luyện …"); "T bật (giọng Mỹ)" keeps its capital letter. Called with the label
 * already translated: "Linking" → "Practice linking", "H-dropping" keeps its capital.
 */
function practiceLabel(label: string): string {
  return /^\p{Lu}\p{Ll}/u.test(label) ? label[0].toLowerCase() + label.slice(1) : label;
}

function Replay({
  audio,
  id,
  lines,
  say,
  voices,
}: {
  audio: CheckupAudio;
  id: string;
  lines: readonly string[];
  say?: string | readonly (string | undefined)[];
  voices?: LineVoices;
}) {
  const on = audio.playing === id;
  return (
    <button
      type="button"
      className="link-btn"
      onClick={() => (on ? audio.stop() : void audio.play(id, lines, say, voices))}
      disabled={!audio.canSpeak}
      aria-pressed={on}
    >
      <Icon icon={Volume2} size={18} />
      <SwapLabel show={on ? 1 : 0} labels={['Nghe lại', 'Dừng']} />
    </button>
  );
}

/** One item of the test: how it went, what it was; it opens to the full answer (made only then). */
function ReviewRow({ ok, okLabel, badLabel, n, text, end, children }: { ok: boolean; okLabel: string; badLabel: string; n: string; text: ReactNode; end?: ReactNode; children: () => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="ck-rev" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <Icon icon={ok ? Check : X} size={18} strokeWidth={2.4} label={ok ? okLabel : badLabel} className={ok ? 'ck-ok' : 'ck-bad'} />
        <span className="ck-rev-text">
          <span className="ck-rev-n">{n}</span> {text}
        </span>
        {end && <span className="meta tabular">{end}</span>}
      </summary>
      {open && <div className="ck-rev-body">{children()}</div>}
    </details>
  );
}

function SentenceReview({ s, typed, plays, check, audio }: { s: BenchmarkSentence; typed: string; plays: number; check: SentenceCheck; audio: CheckupAudio }) {
  const decoded = safeDecode(s.text);
  const blank = !typed.trim();
  const right = check.item.correctWords === check.item.totalWords && check.item.extraWords === 0;
  return (
    <>
      <CheckedSentence
        title={blank ? 'Bạn để trống câu này' : undefined}
        sub={blank && plays > 0 ? tl`đã nghe ${plays} lần` : undefined}
        decoded={decoded}
        units={check.units}
        vi={s.vi}
        missedIds={missedIdsOf(decoded.annotations, check.units)}
        seen={check.seen}
        listens={{ normal: plays, slow: 0, chunks: 0 }}
        onPlay={audio.stop}
      />
      <div className="sess-links">
        <Replay audio={audio} id={s.id} lines={[s.text]} say={sayOf(s)} voices={s.voice} />
        {!blank && !right && <AiExplain text={s.text} typed={typed} units={check.units} annotations={decoded.annotations} />}
      </div>
    </>
  );
}

export default function CheckupResultView({
  result,
  results,
  form,
  justFinished,
  saveFailed,
  onBack,
}: {
  result: CheckupResult;
  results: readonly CheckupResult[];
  form: BenchmarkForm | null;
  justFinished: boolean;
  saveFailed: boolean;
  onBack: () => void;
}) {
  const audio = useCheckupAudio();
  const [all, setAll] = useState(false);
  const info = useMemo(() => comparisonFor(results, result.id), [results, result.id]);
  const cmp = info?.cmp ?? null;
  const rows = useMemo(() => phenomenonRows(result, cmp), [result, cmp]);
  const missedRows = rows.filter((r) => r.missed > 0);
  const cleanRows = rows.filter((r) => r.missed === 0);
  // the example in the explainer: the row with the most sentences ("sai 7/9" explains better than "sai 1/1")
  const ex = missedRows.reduce<(typeof missedRows)[number] | null>((best, r) => (!best || r.seen > best.seen ? r : best), null);
  const weakest = weakestPhenomenon(result);
  const weakRow = rows.find((r) => r.p === weakest) ?? null;
  const baseline = !cmp || cmp.isBaseline;
  const prev = info?.prev ?? null;
  const first = info?.first ?? null;
  const showPrev = !!prev && !!first && prev.id !== first.id;

  const sentences = useMemo(() => {
    if (!form) return [];
    return form.sentences.map((s) => {
      const item = result.dictation.items.find((i) => i.id === s.id);
      const check = checkSentence(s, item?.typed ?? '', item?.plays ?? 0);
      return { s, item, check };
    });
  }, [form, result]);
  const shownSentences = all ? sentences : sentences.slice(0, SHOWN);

  const reportHref = hrefFor('stats', { view: 'report' });
  const when = [
    justFinished ? tr('Vừa xong') : dateVi(result.at),
    ...(result.form === DRAWN_FORM ? [] : [formName(result.form)]),
    tl`làm trong ${durationVi(result.durationSec)}`,
  ].join(' · ');

  return (
    <>
      <div className="ck-cols">
        <div className="ck-col">
          <section aria-labelledby="ck-score-title">
            <p className="meta ck-when">{when}</p>
            <h2 id="ck-score-title" className="ck-score">
              <b className="tabular">{result.score}</b>
              <span>/100 điểm</span>
            </h2>
            <dl className="ck-two">
              <div>
                <dt>Chép chính tả</dt>
                <dd className="tabular">{result.dictation.pct}%</dd>
                <dd className="meta">
                  {result.dictation.correct}/{result.dictation.words} từ đúng
                  {result.dictation.extra > 0 ? tl` · thừa ${result.dictation.extra}` : ''}
                </dd>
              </div>
              <div>
                <dt>Nghe hiểu</dt>
                <dd className="tabular">
                  {result.comprehension.correct}/{result.comprehension.total}
                </dd>
                <dd className="meta">câu trả lời đúng</dd>
              </div>
            </dl>
            {info && <p className="ck-sum">{comparisonSummary(info)}</p>}
            {!baseline && cmp?.voiceChanged && (
              <p className="ck-caveat">Giọng đọc lần này khác với lần trước, nên so sánh điểm chỉ mang tính tham khảo.</p>
            )}
            {!baseline && cmp?.versionChanged && (
              <p className="ck-caveat">
                Cách kiểm tra đã đổi: bài dài gấp đôi, nhiều giọng và có hội thoại. Điểm lần này không so trực tiếp được với các lần làm bài kiểu cũ.
              </p>
            )}
            {!baseline && cmp?.audioModeChanged && (
              <p className="ck-caveat">
                Lần này câu được đọc kiểu nói nối âm như ngoài đời, các lần trước đọc rõ từng từ (dễ hơn): điểm hai kiểu
                không so trực tiếp được.
              </p>
            )}
            {saveFailed && (
              <div className="callout callout-warn ck-savefail" role="alert">
                <Icon icon={TriangleAlert} size={16} />
                <div>Không lưu được kết quả vào bộ nhớ của trình duyệt. Kết quả chỉ còn đến khi bạn đóng trang.</div>
              </div>
            )}
            <div className="ck-actions">
              {weakest && weakRow ? (
                <a className="btn btn-primary btn-lg ck-go" href={hrefFor('dictation', { focus: weakest })}>
                  Luyện {practiceLabel(tr(weakRow.label))}
                  <Icon icon={ArrowRight} size={19} />
                </a>
              ) : (
                <a className="btn btn-primary btn-lg ck-go" href={reportHref}>
                  Xem báo cáo tiến bộ
                  <Icon icon={ArrowRight} size={19} />
                </a>
              )}
              {weakest && (
                <a className="link-btn" href={reportHref}>
                  Xem báo cáo
                </a>
              )}
            </div>
          </section>

          {!baseline && first && cmp && (
            <section>
              <h2 className="section-title">So với các lần trước</h2>
              <table className="ck-cmp">
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="sr-only">Mục</span>
                    </th>
                    <th scope="col">
                      Lần đầu<span className="ck-cmp-date">{dayMonthVi(first.at)}</span>
                    </th>
                    {showPrev && prev && (
                      <th scope="col">
                        Lần trước<span className="ck-cmp-date">{dayMonthVi(prev.at)}</span>
                      </th>
                    )}
                    <th scope="col">
                      Lần này<span className="ck-cmp-date">{dayMonthVi(result.at)}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Điểm</th>
                    <td>{first.score}</td>
                    {showPrev && prev && <td>{prev.score}</td>}
                    <td className="ck-cmp-now">{result.score}</td>
                  </tr>
                  <tr>
                    <th scope="row">Chép chính tả</th>
                    <td>{first.dictation.pct}%</td>
                    {showPrev && prev && <td>{prev.dictation.pct}%</td>}
                    <td className="ck-cmp-now">{result.dictation.pct}%</td>
                  </tr>
                  <tr>
                    <th scope="row">Nghe hiểu</th>
                    <td>
                      {first.comprehension.correct}/{first.comprehension.total}
                    </td>
                    {showPrev && prev && (
                      <td>
                        {prev.comprehension.correct}/{prev.comprehension.total}
                      </td>
                    )}
                    <td className="ck-cmp-now">
                      {result.comprehension.correct}/{result.comprehension.total}
                    </td>
                  </tr>
                </tbody>
              </table>
            </section>
          )}
        </div>

        {rows.length > 0 && (
          <section className="ck-col-side">
            <h2 className="section-title">Chỗ hay nghe sai</h2>
            {missedRows.length > 0 && (
              <ul className="ck-snd">
                {missedRows.map((r) => (
                  <li key={r.p}>
                    <PhDot p={r.p} />
                    <span>{r.label}</span>
                    <b className="tabular">{r.missPct}%</b>
                    <span className="meta ck-snd-sub">
                      {tl`sai ${r.missed}/${r.seen} câu`}
                      {r.firstMissPct !== null && r.firstMissPct !== r.missPct && tl`, lần đầu sai ${r.firstMissPct}%`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {cleanRows.length > 0 && (
              <p className="ck-clean">
                <Icon icon={Check} size={18} strokeWidth={2.4} className="ck-ok" />
                <span>
                  Nghe đúng hết: {cleanRows.map((r) => tr(r.label)).join(', ')}.
                </span>
              </p>
            )}
            <p className="ck-caveat">
              {ex
                ? tl`Tính trên ${result.dictation.items.length} câu chép chính tả. «Sai ${ex.missed}/${ex.seen} câu» nghĩa là ${ex.seen} câu có hiện tượng đó, và ${ex.missed} câu trong số ấy bạn chép sai ngay chỗ đó. Ít câu thì chưa chắc.`
                : tl`Tính trên ${result.dictation.items.length} câu chép chính tả.`}
            </p>
          </section>
        )}
      </div>

      {form && (
        <section>
          <h2 className="section-title">Xem lại phần chép chính tả</h2>
          <div className="ck-review">
            {shownSentences.map(({ s, item, check }, k) => (
              <ReviewRow
                key={s.id}
                ok={check.item.totalWords > 0 && check.item.correctWords === check.item.totalWords && check.item.extraWords === 0}
                okLabel="Đúng hết"
                badLabel="Có lỗi"
                n={tl`Câu ${k + 1}`}
                text={
                  <span className="ck-rev-en" lang="en">
                    {s.text}
                  </span>
                }
                end={`${check.item.correctWords}/${check.item.totalWords}`}
              >
                {() => <SentenceReview s={s} typed={item?.typed ?? ''} plays={item?.plays ?? 0} check={check} audio={audio} />}
              </ReviewRow>
            ))}
          </div>
          {sentences.length > shownSentences.length && (
            <button type="button" className="link-btn" onClick={() => setAll(true)}>
              {tl`Xem cả ${sentences.length} câu`}
            </button>
          )}
        </section>
      )}

      {form && (
        <section>
          <h2 className="section-title">Xem lại phần nghe hiểu</h2>
          <div className="ck-review">
            {form.questions.map((q, k) => {
              const a = result.comprehension.items.find((i) => i.id === q.id);
              const chosen = a?.chosen ?? null;
              const ok = chosen === q.answer;
              return (
                <ReviewRow key={q.id} ok={ok} okLabel="Đúng" badLabel="Sai" n={tl`Đoạn nghe ${k + 1}`} text={q.question}>
                  {() => (
                    <>
                      <div className="ck-lines" lang="en">
                        {q.lines.map((l, i) => (
                          <p key={i}>{l}</p>
                        ))}
                      </div>
                      {!ok && (
                        <p className="ck-ans">
                          <span className="meta">Bạn chọn</span>
                          {chosen === null ? <span className="muted">chưa chọn</span> : <s>{q.options[chosen]}</s>}
                        </p>
                      )}
                      <p className="ck-ans">
                        <span className="meta">Đáp án</span>
                        <b>{q.options[q.answer]}</b>
                      </p>
                      <p className="ck-why">{q.why}</p>
                      <div className="sess-links">
                        <Replay audio={audio} id={q.id} lines={q.lines} say={q.say} voices={q.voices} />
                        {!!a?.plays && <span className="meta ck-plays">{tl`Lúc làm bài nghe ${a.plays} lần`}</span>}
                      </div>
                    </>
                  )}
                </ReviewRow>
              );
            })}
          </div>
        </section>
      )}

      <div>
        <button type="button" className="link-btn" onClick={onBack}>
          <Icon icon={ArrowLeft} size={18} />
          Về trang kiểm tra
        </button>
      </div>
    </>
  );
}
