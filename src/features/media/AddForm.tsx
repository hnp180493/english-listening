// Adding a video: where it is (YouTube link, or a local file), its transcript, a name. One step under the other, then
// one button. `first`: the library is empty, so this is the whole page of Video thật.

import { useDeferredValue, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { CircleCheck, CircleHelp, FileText, TriangleAlert, Upload } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import Segmented from '../../components/Segmented';
import SwapLabel from '../../components/SwapLabel';
import { formatClock } from '../../core/media/transcript';
import { parseYouTubeId, youTubeThumb } from '../../core/media/youtube';
import { scrollBehavior } from '../../core/motion';
import { hrefFor, navigate } from '../../core/nav';
import { FORMAT_LABEL, decodeTextBytes, formatKB, previewTranscript } from './importer';
import {
  MAX_TITLE_LENGTH,
  MAX_TRANSCRIPT_BYTES,
  byteLength,
  createItem,
  findYouTubeDuplicate,
  guessFileType,
  isMediaFile,
  stripExtension,
  type MediaKind,
} from './library';
import { addItem, rememberFile, useMediaLibrary } from './store';
import { tl } from '../../i18n';

const PLACEHOLDER = `0:00 hey everyone, welcome back to the channel.
0:03 today I'm gonna show you how to…`;

/** What is wrong with a field, right under it. */
function Problem({ children }: { children: ReactNode }) {
  return (
    <p className="media-warn">
      <Icon icon={TriangleAlert} size={18} />
      <span>{children}</span>
    </p>
  );
}

function Step({ n, title, aside, children }: { n: number; title: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="media-step">
      <div className="media-step-head">
        <span className="media-step-n" aria-hidden="true">
          {n}
        </span>
        <h2>{title}</h2>
        {aside}
      </div>
      <div className="media-step-body">{children}</div>
    </section>
  );
}

export default function AddForm({ first }: { first?: boolean }) {
  const uid = useId();
  const [kind, setKind] = useState<MediaKind>('youtube');
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [subName, setSubName] = useState<string | null>(null);
  const [media, setMedia] = useState<File | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [subError, setSubError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<{ msg: string; id?: string } | null>(null);
  const [touched, setTouched] = useState(false);
  // null = nobody touched it: it opens by itself when a paste has no times
  const [howOpen, setHowOpen] = useState<boolean | null>(null);
  const howRef = useRef<HTMLDetailsElement>(null);

  const youtube = kind === 'youtube';
  const youtubeId = useMemo(() => parseYouTubeId(url), [url]);
  const library = useMediaLibrary();
  const duplicate = youtube ? findYouTubeDuplicate(library.items, youtubeId) : null;
  const deferredText = useDeferredValue(text);
  const preview = useMemo(() => previewTranscript(deferredText), [deferredText]);
  // a YouTube paste without any "0:05" lines: the learner most likely copied the text only
  const noTimes = youtube && !!deferredText.trim() && preview.format === 'unknown' && byteLength(deferredText) <= MAX_TRANSCRIPT_BYTES;

  const loadSubtitle = async (f: File | undefined) => {
    setSubError(null);
    if (!f) return;
    if (f.size > MAX_TRANSCRIPT_BYTES) {
      setSubError(tl`Tệp phụ đề quá lớn (${formatKB(f.size)}). Giới hạn ${formatKB(MAX_TRANSCRIPT_BYTES)}.`);
      return;
    }
    try {
      setText(decodeTextBytes(new Uint8Array(await f.arrayBuffer())));
      setSubName(f.name);
    } catch {
      setSubError('Không đọc được tệp phụ đề này.');
    }
  };

  const pickMedia = (f: File | undefined) => {
    setMediaError(null);
    if (!f) return;
    if (!isMediaFile(f.name, f.type)) {
      setMediaError('Hãy chọn tệp âm thanh hoặc video (MP3, M4A, WAV, MP4, WebM…).');
      return;
    }
    setMedia(f);
    if (!title.trim()) setTitle(stripExtension(f.name));
  };

  const hasSource = youtube ? !!youtubeId : !!media;
  const canSave = preview.ok && hasSource;

  const save = () => {
    setTouched(true);
    setSaveError(null);
    if (!canSave) return;
    const parsed = deferredText === text ? preview : previewTranscript(text);
    if (!parsed.ok) return;
    const item = createItem({
      kind,
      title,
      ...(youtube ? { youtubeId: youtubeId ?? undefined } : { fileName: media?.name, fileType: media ? guessFileType(media.name, media.type) : 'video' }),
      units: parsed.units,
    });
    if (!youtube && media) rememberFile(item.id, media);
    const res = addItem(item);
    if (res.ok) navigate('media', { id: item.id });
    else setSaveError({ msg: res.error, id: res.error.includes('phiên này') ? item.id : undefined });
  };

  const missing = !touched || canSave ? null : !hasSource ? (youtube ? 'Cần một link YouTube hợp lệ.' : 'Hãy chọn tệp âm thanh/video.') : 'Cần bản chép lời có mốc thời gian.';

  return (
    <div className="media-add stack-lg page-focus">
      <PageHeader
        title={first ? 'Video thật' : 'Thêm video/audio'}
        back={first ? undefined : { href: hrefFor('media'), label: 'Thư viện' }}
      />
      {first && <p className="muted media-lead">Luyện nghe video YouTube hoặc audio của bạn, từng câu một.</p>}

      <Step n={1} title={<label htmlFor={`${uid}-source`}>{youtube ? 'Chọn video có phụ đề' : 'Tệp âm thanh / video trên máy'}</label>}>
        <Segmented
          ariaLabel="Nguồn"
          value={kind}
          onChange={(k) => {
            setKind(k);
            setTouched(false);
            setMediaError(null);
          }}
          options={[
            { value: 'youtube' as MediaKind, label: 'YouTube' },
            { value: 'file' as MediaKind, label: 'Tệp trên máy' },
          ]}
        />
        {youtube ? (
          <>
            <input
              id={`${uid}-source`}
              className="input"
              type="url"
              inputMode="url"
              placeholder="https://www.youtube.com/watch?v=…"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              aria-invalid={url.trim() !== '' && !youtubeId}
              aria-describedby={`${uid}-source-status`}
            />
            <div id={`${uid}-source-status`} className="media-status" aria-live="polite">
              {url.trim() === '' ? null : !youtubeId ? (
                <Problem>Chưa nhận ra link YouTube. Hãy dán link dạng youtube.com/watch?v=… hoặc youtu.be/…</Problem>
              ) : duplicate ? (
                <Problem>
                  Video này đã có trong thư viện: <strong>{duplicate.title}</strong>. <a href={hrefFor('media', { id: duplicate.id })}>Mở để luyện tiếp</a>, hoặc lưu thêm một bản mới.
                </Problem>
              ) : (
                <p className="media-ok">
                  <img src={youTubeThumb(youtubeId)} alt="" width={96} height={54} loading="lazy" />
                  Đã nhận ra video
                </p>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="media-file-row">
              <span className="btn media-file-btn">
                <Icon icon={Upload} size={18} />
                <SwapLabel show={media ? 0 : 1} labels={['Đổi tệp…', 'Chọn tệp…']} />
                <input id={`${uid}-source`} type="file" accept="audio/*,video/*" className="media-file-input" onChange={(e) => pickMedia(e.target.files?.[0])} />
              </span>
              {media ? (
                <span className="media-filename" title={media.name}>
                  {media.name} <span className="muted">({formatKB(media.size)})</span>
                </span>
              ) : (
                <span className="meta">MP3, M4A, WAV, MP4, WebM…</span>
              )}
            </div>
            <p className="meta">Tệp chỉ mở trên máy bạn, không tải lên. Lần sau bạn chọn lại tệp này.</p>
            {mediaError && <Problem>{mediaError}</Problem>}
          </>
        )}
      </Step>

      <Step
        n={2}
        title={<label htmlFor={`${uid}-text`}>{youtube ? 'Dán bản chép lời' : 'Phụ đề (.srt / .vtt)'}</label>}
        aside={
          <span className="link-btn is-muted media-file-btn">
            <Icon icon={FileText} size={18} />
            Chọn tệp…
            <input
              type="file"
              accept=".srt,.vtt,.txt,text/vtt,application/x-subrip,text/plain"
              className="media-file-input"
              aria-label="Phụ đề (.srt / .vtt)"
              onChange={(e) => {
                void loadSubtitle(e.target.files?.[0]);
                e.target.value = ''; // picking the same file again must reload it
              }}
            />
          </span>
        }
      >
        <textarea
          id={`${uid}-text`}
          className="textarea media-paste"
          rows={4}
          spellCheck={false}
          placeholder={PLACEHOLDER}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setSubName(null);
          }}
          aria-describedby={`${uid}-preview`}
        />
        <div id={`${uid}-preview`} className="media-status" aria-live="polite">
          {subError && <Problem>{subError}</Problem>}
          {preview.error && (
            <Problem>
              {preview.error}
              {noTimes && (
                <>
                  {' '}
                  <button
                    type="button"
                    className="media-link"
                    onClick={() => {
                      setHowOpen(true);
                      requestAnimationFrame(() => howRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' }));
                    }}
                  >
                    Xem cách lấy bản chép lời
                  </button>
                </>
              )}
            </Problem>
          )}
          {preview.ok && (
            <>
              <p className="media-ok">
                <Icon icon={CircleCheck} size={18} />
                <span>
                  {subName && (
                    <>
                      <span className="media-filename">{subName}</span>
                      {' · '}
                    </>
                  )}
                  {FORMAT_LABEL[preview.format]}: <strong>{preview.units.length}</strong> câu luyện tập · khoảng {formatClock(preview.duration)}
                </span>
              </p>
              {preview.warning && <Problem>{preview.warning}</Problem>}
              <ol className="media-preview">
                {preview.units.slice(0, 3).map((u, i) => (
                  <li key={i}>
                    <span className="media-line-time">{formatClock(u.start)}</span> <span lang="en">{u.text}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </Step>

      <Step n={3} title={<label htmlFor={`${uid}-title`}>Tên gợi nhớ</label>} aside={<span className="meta">(không bắt buộc)</span>}>
        <input
          id={`${uid}-title`}
          className="input"
          maxLength={MAX_TITLE_LENGTH}
          placeholder={youtube ? 'Ví dụ: Phỏng vấn xin việc – phần 1' : 'Ví dụ: Podcast tập 12'}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </Step>

      <div className="media-save">
        {missing && (
          <div role="alert">
            <Problem>{missing}</Problem>
          </div>
        )}
        {saveError && (
          <div role="alert">
            <Problem>
              {saveError.msg}
              {saveError.id && (
                <>
                  {' '}
                  <button type="button" className="media-link" onClick={() => navigate('media', { id: saveError.id })}>
                    Vẫn mở để luyện
                  </button>
                </>
              )}
            </Problem>
          </div>
        )}
        <button type="button" className="btn btn-primary btn-lg" onClick={save} aria-disabled={!canSave}>
          Lưu và bắt đầu luyện
        </button>
      </div>

      {youtube && (
        <details ref={howRef} className="how" open={howOpen ?? noTimes} onToggle={(e) => setHowOpen(e.currentTarget.open)}>
          <summary>
            <Icon icon={CircleHelp} size={18} />
            Cách lấy bản chép lời từ YouTube
          </summary>
          <ol className="media-how">
            <li>
              Trên máy tính, mở video YouTube, bấm <strong>“…thêm”</strong> dưới video rồi <strong>“Hiện bản chép lời”</strong>.
            </li>
            <li>Chọn phụ đề tiếng Anh do người làm video tạo. Bản “tự động” hay sai chữ và thiếu dấu câu.</li>
            <li>Bấm vào tên bảng ở trên cùng (“Bản chép lời” hoặc “Transcript”), cuộn xuống cuối, giữ Shift rồi bấm vào cuối dòng cuối: cả bảng sẽ được bôi đen. Nhấn Ctrl + C (⌘ + C trên Mac) rồi dán vào ô “Bản chép lời” ở trên. Giữ nguyên các mốc giờ như 0:05, dính liền với chữ cũng được.</li>
          </ol>
          <p>Tránh video có chữ in sẵn trong hình: lúc chép sẽ thấy luôn đáp án.</p>
        </details>
      )}
    </div>
  );
}
