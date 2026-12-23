import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowRight, ClipboardPaste, Pencil, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { Icon } from '../../components/Icon';
import SwapLabel from '../../components/SwapLabel';
import PlayButton from '../../components/PlayButton';
import {
  addCustom,
  CUSTOM_ERROR_TEXT,
  estimateLevel,
  MAX_CUSTOM,
  MAX_TEXT_CHARS,
  MAX_VI_CHARS,
  parseBulk,
  removeCustom,
  updateCustom,
  validateCustomText,
  wordCount,
  type CustomSentence,
} from '../../core/dictation/custom';
import type { ProgressMap } from '../../core/dictation/progress';
import { LEVEL_LABEL } from './constants';
import { annotationCount, detectedPhenomena, listPlayback } from './decodeCache';
import { CONNECTED_TITLE } from '../../core/playback';
import { scrollBehavior } from '../../core/motion';
import { PHENOMENON_INFO } from '../../core/phenomena';
import AiGenerator from '../ai/AiGenerator';
import type { GeneratedItem } from '../../core/aiTasks';
import { useAiStatus } from '../../core/ai';
import { asIs, tl, tr } from '../../i18n';
import LoadMore from '../../components/LoadMore';

type Form = { kind: 'add' } | { kind: 'edit'; id: string } | { kind: 'bulk' } | { kind: 'ai' } | null;

const SEARCH_FROM = 6; // show the search box once the list is this long
const PAGE = 20; // rows shown at first, then "Xem thêm" adds as many

/** Live preview of how a typed sentence will be practised. */
function Preview({ text }: { text: string }) {
  const clean = text.trim();
  const phen = useMemo(() => (clean ? detectedPhenomena(clean) : []), [clean]);
  if (!clean || !/[a-z]/i.test(clean)) return null;
  const level = estimateLevel(wordCount(clean), annotationCount(clean));
  return (
    <div className="meta dict-mgr-preview" aria-live="polite">
      {tr(LEVEL_LABEL[level])}
      {phen.length > 0 ? <> · {phen.map((p) => tr(PHENOMENON_INFO[p]?.label ?? p)).join(', ')}</> : <> · {tr('Chưa thấy chỗ nối âm nào, câu vẫn dùng để chép được.')}</>}
    </div>
  );
}

export default function CustomManager({
  list,
  progress,
  onChange,
  onPractice,
}: {
  list: CustomSentence[];
  progress: ProgressMap;
  onChange: (next: CustomSentence[], removedId?: string) => void;
  /** Practise the list, or start with one sentence. */
  onPractice: (id?: string) => void;
}) {
  const uid = useId();
  // "Tạo bằng AI" only with a configured AI provider: without one the manager looks exactly as before
  const aiReady = useAiStatus().configured;
  // the form opens only on request (an empty list shows one "Thêm câu" action instead)
  const [form, setForm] = useState<Form>(null);
  const [limit, setLimit] = useState(PAGE);
  const [text, setText] = useState('');
  const [vi, setVi] = useState('');
  const [bulk, setBulk] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const firstFieldRef = useRef<HTMLTextAreaElement>(null);
  const initialFormRef = useRef(form);
  const emptyAddRef = useRef<HTMLButtonElement>(null);
  const refocusRef = useRef(false);

  // focus the form when the learner opens it (not on first render: no keyboard pop-up on page load); closing it
  // on an empty list returns focus to the empty state's "Thêm câu"
  useEffect(() => {
    if (!form && refocusRef.current) {
      refocusRef.current = false;
      emptyAddRef.current?.focus({ preventScroll: true });
      return;
    }
    if (form === initialFormRef.current) return;
    const el = firstFieldRef.current;
    if (!form || !el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() });
  }, [form]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(''), 4000);
    return () => clearTimeout(t);
  }, [flash]);

  const openForm = (f: Form) => {
    setError(null);
    setConfirmId(null);
    if (f?.kind === 'edit') {
      const c = list.find((x) => x.id === f.id);
      setText(c?.text ?? '');
      setVi(c?.vi ?? '');
    } else if (f?.kind === 'add') {
      setText('');
      setVi('');
    } else if (f?.kind === 'bulk') {
      setBulk('');
    }
    setForm(f);
  };

  const closeForm = () => {
    refocusRef.current = true;
    setForm(null);
    setError(null);
  };

  const submitOne = (e: FormEvent) => {
    e.preventDefault();
    if (!form || form.kind === 'bulk' || form.kind === 'ai') return;
    if (form.kind === 'add') {
      const r = addCustom(list, [{ text, vi }], Date.now(), annotationCount);
      if (r.rejected.length) {
        setError(CUSTOM_ERROR_TEXT[r.rejected[0].error]);
        return;
      }
      onChange(r.list);
      setFlash(tl`Đã thêm: “${asIs(r.added[0]?.text ?? '')}”`);
      setText('');
      setVi('');
      setError(null);
      firstFieldRef.current?.focus();
    } else {
      const r = updateCustom(list, form.id, { text, vi }, annotationCount, Date.now(), progress[form.id]?.lastAt);
      if (r.error) {
        setError(CUSTOM_ERROR_TEXT[r.error]);
        return;
      }
      onChange(r.list);
      setFlash('Đã lưu thay đổi.');
      closeForm();
    }
  };

  const bulkItems = useMemo(() => parseBulk(bulk), [bulk]);
  const bulkLines = useMemo(() => bulk.split(/\r?\n/).filter((l) => /[\p{L}\p{N}]/u.test(l)).length, [bulk]);
  const bulkValid = useMemo(() => {
    let acc = list;
    let ok = 0;
    for (const item of bulkItems) {
      if (validateCustomText(item.text, acc)) continue;
      ok++;
      acc = [...acc, { id: `tmp${ok}`, text: item.text, vi: '', level: 1, createdAt: 0 }];
    }
    return ok;
  }, [bulkItems, list]);

  const submitBulk = (e: FormEvent) => {
    e.preventDefault();
    const r = addCustom(list, bulkItems, Date.now(), annotationCount);
    if (r.added.length === 0) {
      setError(bulkLines ? 'Không có câu mới hợp lệ (trùng hoặc không phải tiếng Anh).' : 'Hãy dán ít nhất một câu.');
      return;
    }
    onChange(r.list);
    const skipped = Math.max(0, bulkLines - r.added.length);
    setFlash(tl`Đã thêm ${r.added.length} câu${skipped ? tl`, bỏ qua ${skipped} dòng trùng hoặc không hợp lệ` : ''}.`);
    closeForm();
  };

  const addGenerated = (items: GeneratedItem[]) => {
    const r = addCustom(list, items, Date.now(), annotationCount);
    if (r.added.length === 0) {
      setError(r.rejected[0] ? CUSTOM_ERROR_TEXT[r.rejected[0].error] : 'Không có câu mới để thêm.');
      return;
    }
    onChange(r.list);
    setFlash(tl`Đã thêm ${r.added.length} câu do AI tạo${r.rejected.length ? tl`, bỏ qua ${r.rejected.length} câu` : ''}.`);
    closeForm();
  };

  const onFormKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeForm();
    }
  };

  const remove = (id: string) => {
    onChange(removeCustom(list, id), id);
    setConfirmId(null);
    setFlash('Đã xóa câu.');
  };

  const q = query.trim().toLowerCase();
  const shown = useMemo(() => {
    const sorted = [...list].sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id));
    return q ? sorted.filter((c) => c.text.toLowerCase().includes(q) || c.vi.toLowerCase().includes(q)) : sorted;
  }, [list, q]);

  const editing = form?.kind === 'edit' ? form.id : null;
  const full = list.length >= MAX_CUSTOM;
  const empty = list.length === 0;

  return (
    <section className="dict-mgr">
      {empty && !form && <p className="dict-empty">Thêm câu bạn gặp trong phim, podcast hay công việc để luyện nghe.</p>}
      {!form && (
        <div className="dict-mgr-head">
          {empty ? (
            <button ref={emptyAddRef} type="button" className="btn btn-primary btn-lg" onClick={() => openForm({ kind: 'add' })}>
              <Icon icon={Plus} size={19} />
              Thêm câu
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-lg" onClick={() => onPractice()}>
              {tl`Luyện ${list.length} câu này`}
              <Icon icon={ArrowRight} size={19} />
            </button>
          )}
          {!empty && (
            <button type="button" className="link-btn" onClick={() => openForm({ kind: 'add' })} disabled={full}>
              <Icon icon={Plus} size={18} />
              Thêm câu
            </button>
          )}
          <button type="button" className="link-btn" onClick={() => openForm({ kind: 'bulk' })} disabled={full}>
            <Icon icon={ClipboardPaste} size={18} />
            Dán nhiều câu
          </button>
          {aiReady && (
            <button type="button" className="link-btn" onClick={() => openForm({ kind: 'ai' })} disabled={full}>
              <Icon icon={Sparkles} size={18} />
              Tạo bằng AI
            </button>
          )}
        </div>
      )}

      <div className="dict-mgr-flash" role="status" aria-live="polite">
        {flash}
      </div>

      {(form?.kind === 'add' || form?.kind === 'edit') && (
        <form className="dict-mgr-form" onSubmit={submitOne} onKeyDown={onFormKey}>
          <label className="field-label" htmlFor={`${uid}-en`}>
            {form.kind === 'add' ? 'Câu tiếng Anh' : 'Sửa câu tiếng Anh'} <span className="dict-req">*</span>
          </label>
          <textarea
            id={`${uid}-en`}
            ref={firstFieldRef}
            className="textarea dict-mgr-en"
            lang="en"
            rows={2}
            value={text}
            maxLength={MAX_TEXT_CHARS + 50}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Ví dụ: I was going to call you, but I forgot."
            aria-invalid={!!error}
            aria-describedby={error ? `${uid}-err` : undefined}
            autoComplete="off"
            spellCheck
          />
          <label className="field-label dict-mgr-label2" htmlFor={`${uid}-vi`}>
            Nghĩa tiếng Việt <span className="dict-opt">(không bắt buộc)</span>
          </label>
          <input
            id={`${uid}-vi`}
            className="input"
            value={vi}
            maxLength={MAX_VI_CHARS}
            onChange={(e) => setVi(e.target.value)}
            placeholder="Ví dụ: Mình định gọi cho bạn mà quên mất."
            autoComplete="off"
          />
          <Preview text={text} />
          {error && (
            <p id={`${uid}-err`} className="dict-mgr-err" role="alert">
              {error}
            </p>
          )}
          <div className="dict-mgr-form-btns">
            <button type="submit" className="btn btn-primary">
              <SwapLabel show={form.kind === 'add' ? 0 : 1} labels={['Thêm', 'Lưu']} />
            </button>
            <button type="button" className="btn btn-ghost" onClick={closeForm}>
              {form.kind === 'add' ? 'Đóng' : 'Hủy'}
            </button>
          </div>
        </form>
      )}

      {form?.kind === 'bulk' && (
        <form className="dict-mgr-form" onSubmit={submitBulk} onKeyDown={onFormKey}>
          <label className="field-label" htmlFor={`${uid}-bulk`}>
            Dán nhiều câu, mỗi dòng một câu
          </label>
          <textarea
            id={`${uid}-bulk`}
            ref={firstFieldRef}
            className="textarea dict-mgr-bulk"
            lang="en"
            rows={6}
            value={bulk}
            onChange={(e) => {
              setBulk(e.target.value);
              if (error) setError(null);
            }}
            placeholder={'Turn it off, please.\nWhat do you want to do? | Bạn muốn làm gì?\n- I could have told you.'}
            aria-describedby={`${uid}-bulk-help`}
          />
          <p id={`${uid}-bulk-help`} className="dict-mgr-tip">
            Ghi nghĩa sau dấu <code>|</code> hoặc phím Tab. Gạch đầu dòng, số thứ tự và câu trùng được bỏ qua.
          </p>
          {bulkItems.length > 0 && (
            <p className="dict-mgr-count" aria-live="polite">
              {/* the count is inside <b>: tr gets it explicitly so "câu" agrees with it in English */}
              Sẽ thêm <b>{bulkValid}</b> {tr('câu', bulkValid)}
              {bulkLines - bulkValid > 0 ? tl` · bỏ qua ${bulkLines - bulkValid} dòng trùng/không hợp lệ` : ''}
            </p>
          )}
          {error && (
            <p className="dict-mgr-err" role="alert">
              {error}
            </p>
          )}
          <div className="dict-mgr-form-btns">
            <button type="submit" className="btn btn-primary" disabled={bulkValid === 0}>
              Thêm {bulkValid > 0 ? bulkValid : ''} câu
            </button>
            <button type="button" className="btn btn-ghost" onClick={closeForm}>
              Hủy
            </button>
          </div>
        </form>
      )}

      {form?.kind === 'ai' && (
        <>
          <AiGenerator existing={list.map((c) => c.text)} onAdd={addGenerated} onClose={closeForm} />
          {error && (
            <p className="dict-mgr-err" role="alert">
              {error}
            </p>
          )}
        </>
      )}

      {list.length > 0 && (
        <div className="dict-mgr-listwrap">
          {list.length >= SEARCH_FROM && (
            <div className="dict-mgr-searchwrap">
              <Icon icon={Search} size={16} className="dict-mgr-search-icon" />
              <input
                type="search"
                className="input dict-mgr-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm câu…"
                aria-label="Tìm trong câu của tôi"
              />
            </div>
          )}
          {shown.length === 0 ? (
            <p className="muted">Không có câu nào khớp “{query}”.</p>
          ) : (
            <ul className="list-rows">
              {shown.slice(0, limit).map((c) => {
                const p = progress[c.id];
                const phen = detectedPhenomena(c.text);
                // glued into one line below, so each label is translated on its own
                const meta = [
                  tr(LEVEL_LABEL[c.level]),
                  phen
                    .slice(0, 2)
                    .map((ph) => tr(PHENOMENON_INFO[ph]?.label ?? ph))
                    .join(', '),
                  p?.attempts ? tl`tốt nhất ${Math.round(p.best * 100)}%` : '',
                ].filter(Boolean);
                return (
                  <li key={c.id} className={'dict-mgr-item' + (editing === c.id ? ' is-editing' : '')}>
                    <PlayButton text={listPlayback(c).text} mode="connected" variant="bare" ariaLabel={tl`Nghe câu: ${asIs(c.text)}`} title={CONNECTED_TITLE} />
                    <div className="dict-mgr-item-main">
                      <p className="dict-mgr-text" lang="en">
                        {c.text}
                      </p>
                      {c.vi && <p className="dict-mgr-vi muted">{c.vi}</p>}
                      <p className="meta dict-mgr-meta">{meta.join(' · ')}</p>
                    </div>
                    {confirmId === c.id ? (
                      <div className="dict-mgr-actions dict-mgr-confirm" role="group" aria-label="Xác nhận xóa">
                        <span>Xóa câu này?</span>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => remove(c.id)}>
                          <Icon icon={Trash2} size={15} />
                          Xóa
                        </button>
                        <button type="button" className="btn btn-sm btn-ghost" onClick={() => setConfirmId(null)} autoFocus>
                          Không
                        </button>
                      </div>
                    ) : (
                      <div className="dict-mgr-actions">
                        <button type="button" className="link-btn" onClick={() => onPractice(c.id)}>
                          Luyện
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost btn-icon"
                          onClick={() => openForm({ kind: 'edit', id: c.id })}
                          aria-label={tl`Sửa câu: ${asIs(c.text)}`}
                          title="Sửa"
                        >
                          <Icon icon={Pencil} size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost btn-icon dict-mgr-del"
                          onClick={() => setConfirmId(c.id)}
                          aria-label={tl`Xóa câu: ${asIs(c.text)}`}
                          title="Xóa"
                        >
                          <Icon icon={Trash2} size={15} />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {shown.length > limit && (
            <LoadMore onMore={() => setLimit((n) => n + PAGE)} count={limit} />
          )}
        </div>
      )}
    </section>
  );
}
