import type { CSSProperties } from 'react';
import { CircleHelp } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PlayButton from '../../components/PlayButton';
import { PHENOMENA } from '../../core/types';
import { PHENOMENON_INFO } from '../../core/phenomena';
import { naturalRate } from '../../core/playback';
import { getLang, tl } from '../../i18n';

type ColorStyle = CSSProperties & { '--dec-color'?: string };

/** Opt-in cheat-sheet of the 8 phenomena: a closed details.how, always last on the page. */
export default function PhenomenaGuide() {
  return (
    <details className="how dec-guide">
      <summary>
        <Icon icon={CircleHelp} size={18} />
        {tl`Học nhanh ${PHENOMENA.length} hiện tượng`}
      </summary>
      <ul className="dec-guide-list">
        {PHENOMENA.map((p) => {
          const info = PHENOMENON_INFO[p];
          if (!info) return null;
          const style: ColorStyle = { '--dec-color': info.color };
          return (
            <li key={p} className="dec-guide-item" style={style}>
              <div>
                <strong className="dec-guide-name" title={getLang() === 'en' ? undefined : info.en}>
                  {info.label}
                </strong>
                <p className="dec-guide-text">{info.summary}</p>
              </div>
              <div className="dec-guide-ex">
                <PlayButton text={info.example.say} rate={naturalRate()} mode="connected" variant="bare" ariaLabel={tl`Nghe "${info.example.written}"`} />
                <span lang="en">
                  {info.example.written}
                  <span className="respell-sep" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="sr-only">đọc là</span>
                <span className="respell dec-guide-spoken" lang="en">
                  {info.example.spoken}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
