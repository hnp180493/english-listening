// "Video thật": practise with real native speech (YouTube or the learner's own files).
// Routes: #/media → library; #/media?add=1 → add one; #/media?id=<itemId>[&unit=<n>] → player (at transcript line n
// when given).

import { ArrowLeft } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import { hrefFor, useRoute } from '../../core/nav';
import AddForm from './AddForm';
import LibraryView from './LibraryView';
import PlayerView from './PlayerView';
import { parseUnitParam } from './unitParam';
import { useMediaLibrary } from './store';
import './media.css';

export default function MediaPage() {
  const { params } = useRoute();
  const library = useMediaLibrary();
  const id = params.id;
  const unit = parseUnitParam(params.unit);

  if (id) {
    const item = library.items.find((i) => i.id === id);
    if (item) return <PlayerView key={`${item.id}:${unit ?? ''}`} item={item} prefs={library.prefs} startUnit={unit} />;
    return (
      <div className="media-missing stack-lg page-focus">
        <PageHeader title="Không tìm thấy mục này" />
        <p>Có thể bạn đã xoá nó, hoặc dữ liệu trình duyệt đã bị dọn.</p>
        <a className="btn btn-primary btn-lg" href={hrefFor('media')}>
          <Icon icon={ArrowLeft} size={18} />
          Về thư viện
        </a>
      </div>
    );
  }
  if (params.add) return <AddForm />;
  return <LibraryView library={library} />;
}
