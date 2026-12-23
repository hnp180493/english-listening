import { ChevronDown } from 'lucide-react';
import { Icon } from '../../components/Icon';

/**
 * How to read the "đọc …" column of a word table (owner, 2026-12-08: "giải thích cái gì mà không hiểu gì hết?", then
 * "xài ipa giùm cái"): each respelling of src/core/decoder/tables.ts with the IPA sound it stands for and one example.
 */
const KEY: readonly (readonly [string, string, string])[] = [
  ['ei', '/eɪ/', 'heit = hate'],
  ['ai', '/aɪ/', 'kait = kite'],
  ['oh', '/oʊ/', 'hohp = hope'],
  ['ee', '/i/', 'peet = Pete'],
  ['i', '/ɪ/', 'kit'],
  ['oo', '/u/', 'skool = school'],
  ['yoo', '/ju/', 'kyoot = cute'],
  ['u', '/ʌ/ (cut), /ʊ/ (put)', 'luv = love'],
  ['a', '/æ/ (hat), /ɑ/ (hop)', 'hap = hop'],
  ['e', '/ɛ/', 'pet'],
  ['o', '/ɔ/', 'gon = gone'],
  ['au · oi', '/aʊ/ · /ɔɪ/', 'nau = now, boi = boy'],
  ['ə', '/ə/', 'ə-BAUT = about'],
  ['er', '/ɝ/', 'berd = bird'],
  ['ar · or', '/ɑr/ · /ɔr/', 'kar = car, for'],
  ['eer · eər', '/ɪr/ · /ɛr/', 'neer = near, heər = hair'],
];

/** A closed "how to read this" above the first word table of a part. */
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
        {KEY.map(([spell, ipa, example]) => (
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
