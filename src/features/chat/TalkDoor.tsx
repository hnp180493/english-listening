// What stands before a talk face to face (docs/chat.md §18): talk freely, or get something done ("Tình huống"). One choice,
// then the talk itself (./TalkPanel) takes the sheet. No request here.

import { useState } from 'react';
import { Check, ChevronRight, MessagesSquare } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { recordOf } from '../../core/chat/situations';
import { useSituations } from '../../core/chat/situationStore';
import { situationsOf, type Situation } from '../../data/city/situations';
import { tl, tr } from '../../i18n';
import { LEVEL_LABEL } from '../dictation/constants';
import Stander from '../town/skin/Stander';
import { chatName } from './context';
import TalkPanel, { type TalkPanelProps } from './TalkPanel';
import './talk.css';

export default function TalkDoor(props: Omit<TalkPanelProps, 'situation'>) {
  const [picked, setPicked] = useState<Situation | 'free' | null>(null);
  const store = useSituations();
  if (picked) return <TalkPanel {...props} situation={picked === 'free' ? null : picked} />;
  const name = chatName(props.who);
  const errands = situationsOf(props.who);
  return (
    <div className="talk">
      <Stander who={props.who} name={name} />
      <div className="talk-free">
        <button type="button" className="btn btn-primary" onClick={() => setPicked('free')}>
          <Icon icon={MessagesSquare} size={18} />
          Nói tự do
        </button>
        <p className="meta">{tl`Chuyện gì cũng được với ${name}.`}</p>
      </div>
      {errands.length > 0 && (
        <section className="talk-door">
          <h3 className="section-title">Tình huống</h3>
          <ul className="list-rows">
            {errands.map((s, i) => {
              const was = recordOf(store, s.id);
              const level = tr(LEVEL_LABEL[s.level]);
              return (
                <li key={s.id}>
                  <button type="button" className="list-row" onClick={() => setPicked(s)}>
                    <span className="list-row-lead">{was ? <Icon icon={Check} size={18} label="Đã xong" /> : i + 1}</span>
                    <span className="list-row-body">
                      <span className="list-row-title">
                        <span className="list-row-text">{s.title}</span>
                      </span>
                      <span className="list-row-meta">{was ? (was.runs.some((r) => !r.hint) ? tl`${level} · đã xong, không cần gợi ý` : tl`${level} · đã xong, có gợi ý`) : level}</span>
                    </span>
                    <span className="list-row-end">
                      <Icon icon={ChevronRight} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
