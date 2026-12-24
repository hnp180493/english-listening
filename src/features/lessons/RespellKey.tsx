import { ChevronDown } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { RESPELL_TABLE } from './respellTable';

/**
 * A closed "how to read this" above the first word table of a part (owner, 2026-12-08: "giải thích cái gì mà không hiểu
 * gì hết?", then "xài ipa giùm cái").
 */
export default function RespellKey() {
  return (
    <details className="lessons-respell-key">
      <summary className="link-btn is-muted">
        Đọc cột cách đọc thế nào?
        <Icon icon={ChevronDown} size={18} />
      </summary>
      <p>
        Sau chữ <b>đọc</b> là cách đọc của từ, viết lại bằng chữ cái. Mỗi âm luôn được viết một kiểu:
      </p>
      <dl className="lessons-respell-list">
        {RESPELL_TABLE.map(([spell, ipa, example]) => (
          <div key={spell} className="lessons-respell-row">
            <dt className="respell" lang="en">
              {spell}
            </dt>
            <dd>
              <span className="ipa">{ipa}</span>
              <span className="lessons-respell-ex" lang="en">
                {example}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <p>
        <b>CHỮ IN HOA</b> là âm tiết được nhấn: HOH-ping = /ˈhoʊpɪŋ/.
      </p>
      <p>Ở chữ viết bên trái: chữ tô màu, gạch chân là chữ đang bàn tới; chữ mờ có gạch ngang là chữ câm.</p>
    </details>
  );
}
