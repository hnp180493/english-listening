// What a learner does to an item of the library besides opening it: rename, start over, delete. Behind one "…" button;
// the question it leads to takes the place of the item's text, never a box over it.

import { useState, type ReactNode } from 'react';
import { MoreHorizontal, PencilLine, RotateCcw, Trash2 } from 'lucide-react';
import { Icon } from '../../components/Icon';
import Popover from '../../components/Popover';
import { MAX_TITLE_LENGTH, isStarted, renameItem, resetProgress, type MediaItem } from './library';
import { deleteItem, updateItem } from './store';
import { tl } from '../../i18n';

type Asking = 'none' | 'rename' | 'reset' | 'delete';

export function useItemActions(item: MediaItem): { menu: ReactNode; form: ReactNode | null } {
  const [asking, setAsking] = useState<Asking>('none');
  const [name, setName] = useState(item.title);
  const cancel = () => setAsking('none');

  const menu = (
    <Popover
      className="media-item-menu"
      triggerClassName="btn btn-ghost btn-icon"
      trigger={<Icon icon={MoreHorizontal} size={20} />}
      triggerLabel={tl`Tùy chọn cho ${item.title}`}
      title="Tùy chọn"
      align="end"
    >
      {(close) => {
        const row = (what: Asking, icon: typeof Trash2, label: string) => (
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              if (what === 'rename') setName(item.title);
              setAsking(what);
              close();
            }}
          >
            <Icon icon={icon} size={18} />
            {label}
          </button>
        );
        return (
          <div className="media-menu">
            {row('rename', PencilLine, 'Đổi tên')}
            {isStarted(item) && row('reset', RotateCcw, 'Luyện lại từ đầu')}
            {row('delete', Trash2, 'Xoá')}
          </div>
        );
      }}
    </Popover>
  );

  const cancelBtn = (focus: boolean) => (
    <button type="button" className="btn btn-ghost" onClick={cancel} autoFocus={focus}>
      Huỷ
    </button>
  );

  const form =
    asking === 'rename' ? (
      <form
        className="media-ask"
        onSubmit={(e) => {
          e.preventDefault();
          const t = name.trim().slice(0, MAX_TITLE_LENGTH);
          if (t) updateItem(item.id, (it) => renameItem(it, t));
          cancel();
        }}
      >
        <input
          className="input"
          value={name}
          maxLength={MAX_TITLE_LENGTH}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') cancel();
          }}
          aria-label="Tên mới"
          autoFocus
        />
        <div className="row">
          <button type="submit" className="btn">
            Lưu
          </button>
          {cancelBtn(false)}
        </div>
      </form>
    ) : asking === 'delete' ? (
      <div className="media-ask" role="alert">
        <p>Xoá “{item.title}” và toàn bộ tiến độ?</p>
        <div className="row">
          <button type="button" className="btn btn-danger" onClick={() => deleteItem(item.id)}>
            Xoá
          </button>
          {cancelBtn(true)}
        </div>
      </div>
    ) : asking === 'reset' ? (
      <div className="media-ask" role="alert">
        <p>Xoá điểm và dấu đã xong để luyện lại từ đầu?</p>
        <div className="row">
          <button
            type="button"
            className="btn"
            onClick={() => {
              updateItem(item.id, (it) => resetProgress(it));
              cancel();
            }}
          >
            Làm lại
          </button>
          {cancelBtn(true)}
        </div>
      </div>
    ) : null;

  return { menu, form };
}
