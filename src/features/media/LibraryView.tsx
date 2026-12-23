// The library: the recording to go on with, then the others as rows. Without any, the form that adds the first one.

import { useState } from 'react';
import { Plus, TriangleAlert } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import { youTubeThumb } from '../../core/media/youtube';
import { hrefFor } from '../../core/nav';
import AddForm from './AddForm';
import { useItemActions } from './ItemActions';
import { donePercent, isStarted, relativeDay, sortItems, toContinue, type MediaItem, type MediaLibrary } from './library';
import { dismissSaveWarning, useSaveFailed } from './store';
import { getLang, tl, tr } from '../../i18n';

function kindLabel(item: MediaItem): string {
  return item.kind === 'youtube' ? 'YouTube' : item.fileType === 'audio' ? 'Audio' : 'Video';
}

/**
 * "mở hôm nay". The day is lower-cased after it is translated (the dictionary knows "Hôm nay", not "hôm nay");
 * in English only the words "Today" / "Yesterday" are, never a date.
 */
function openedLabel(openedAt: number, now: number): string {
  const day = relativeDay(openedAt, now);
  if (getLang() !== 'en') return tl`mở ${day.toLowerCase()}`;
  const en = tr(day);
  return tl`mở ${day === 'Hôm nay' || day === 'Hôm qua' ? en.toLowerCase() : en}`;
}

/** "YouTube · 3/8 câu · mở hôm qua": what it is, how far, last time. */
function Facts({ item, now, far = true }: { item: MediaItem; now: number; far?: boolean }) {
  const done = item.progress.done.length;
  const n = item.units.length;
  return (
    <>
      {kindLabel(item)}{' '}
      <span className="nowrap-seg">
        {'· '}
        {done === 0 || !far ? tl`${n} câu` : done >= n ? tl`xong cả ${n} câu` : tl`${done}/${n} câu`}
      </span>{' '}
      {item.openedAt ? (
        <span className="nowrap-seg">
          {'· '}
          {openedLabel(item.openedAt, now)}
        </span>
      ) : null}
    </>
  );
}

function Thumb({ item, className }: { item: MediaItem; className: string }) {
  const [failed, setFailed] = useState(false);
  if (item.kind !== 'youtube' || !item.youtubeId || failed) return null;
  return <img className={className} src={youTubeThumb(item.youtubeId)} alt="" loading="lazy" width={320} height={180} onError={() => setFailed(true)} />;
}

/** The one job of the page: go on where the learner left off. */
function NextItem({ item, now }: { item: MediaItem; now: number }) {
  const { menu, form } = useItemActions(item);
  const started = isStarted(item);
  const href = hrefFor('media', { id: item.id });
  return (
    <section className="media-next" aria-label={started ? 'Đang luyện' : undefined}>
      <Thumb item={item} className="media-next-thumb" />
      <div className="media-next-body">
        {form ?? (
          <>
            {started && <p className="media-next-tag">Đang luyện</p>}
            <h2>
              <a href={href}>{item.title}</a>
            </h2>
            <p className="media-facts">
              <Facts item={item} now={now} far={false} />
            </p>
            {item.progress.done.length > 0 && (
              <p className="media-next-far">
                <span className="progress" aria-hidden="true">
                  <span style={{ width: `${donePercent(item)}%` }} />
                </span>
                {tl`${item.progress.done.length}/${item.units.length} câu`}
              </p>
            )}
          </>
        )}
      </div>
      {!form && (
        <>
          <a className="btn btn-primary btn-lg media-next-go" href={href}>
            {started ? 'Luyện tiếp' : 'Bắt đầu'}
          </a>
          {menu}
        </>
      )}
    </section>
  );
}

function ItemRow({ item, now }: { item: MediaItem; now: number }) {
  const { menu, form } = useItemActions(item);
  return (
    <li>
      <div className="list-row media-row">
        <div className="list-row-body">
          {form ?? (
            <>
              <h2 className="media-row-title">
                <a href={hrefFor('media', { id: item.id })}>{item.title}</a>
              </h2>
              <p className="media-facts">
                <Facts item={item} now={now} />
              </p>
            </>
          )}
        </div>
        {!form && (
          <>
            <Thumb item={item} className="media-row-thumb" />
            {menu}
          </>
        )}
      </div>
    </li>
  );
}

export default function LibraryView({ library }: { library: MediaLibrary }) {
  const items = sortItems(library.items);
  const [now] = useState(() => Date.now());
  const saveFailed = useSaveFailed();
  if (items.length === 0) return <AddForm first />;

  const next = toContinue(items);
  const others = items.filter((i) => i !== next);
  const add = (
    <a className={'btn' + (next ? '' : ' btn-primary')} href={hrefFor('media', { add: '1' })}>
      <Icon icon={Plus} size={18} />
      Thêm video/audio
    </a>
  );

  return (
    <div className="stack-lg page-browse">
      <PageHeader title="Video thật" subtitle="Luyện nghe video YouTube hoặc audio của bạn, từng câu một." actions={add} />

      {saveFailed && (
        <p className="media-warn" role="status">
          <Icon icon={TriangleAlert} size={18} />
          <span>
            Chưa lưu được thay đổi vào trình duyệt (bộ nhớ có thể đã đầy). Hãy xoá bớt video cũ để giải phóng chỗ.{' '}
            <button type="button" className="media-link" onClick={dismissSaveWarning}>
              Đã hiểu
            </button>
          </span>
        </p>
      )}

      {next && <NextItem key={next.id} item={next} now={now} />}
      {others.length > 0 && (
        <ul className="list-rows media-rows" aria-label="Thư viện của bạn">
          {others.map((it) => (
            <ItemRow key={it.id} item={it} now={now} />
          ))}
        </ul>
      )}
    </div>
  );
}
