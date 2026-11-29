// Westbay's registry office (docs/marriage-plan.md §6): Mrs Penrose's few words (a drama scene: numbers and days, heard
// first), then the decision. Filing costs DIVORCE_FEE xu (a store item of the town, core/town/economy 'divorce-<n>') and
// waits FILING_DAYS days, which the partner's scenes of those days can undo (core/town/lifeStore fileDivorce).

import { useState } from 'react';
import { relationsOf, FILING_DAYS } from '../../../core/town/life';
import { fileDivorce, useTownLife } from '../../../core/town/lifeStore';
import { REGISTRY_FILE, DIVORCE_FEE } from '../../../data/romance/drama';
import { townPlace } from '../../../data/town';
import { cityPerson } from '../../../core/town/cityPeople';
import DramaFlow from './DramaFlow';
import './romance.css';
import { tl } from '../../../i18n';

export interface RegistryPanelProps {
  sound: boolean;
  onClose: () => void;
  onReward?: (r: { label: string }) => void;
}

export default function RegistryPanel({ sound, onClose, onReward }: RegistryPanelProps) {
  const life = useTownLife();
  const [step, setStep] = useState<'talk' | 'decide' | 'done'>('talk');
  const [note, setNote] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const u = relationsOf(life, now).current;
  const name = u ? (townPlace(u.who)?.resident ?? cityPerson(u.who)?.name ?? '') : '';
  if (!life.profile || !u || (u.stage !== 'married' && u.stage !== 'separated')) {
    return (
      <div className="town-love">
        <p className="town-build-hint">Bà Penrose lo giấy tờ hộ tịch. Bạn chưa kết hôn, nên ở đây chưa có việc gì cho bạn.</p>
      </div>
    );
  }
  if (u.filed && step !== 'done') {
    return (
      <div className="town-love">
        <p className="town-build-hint">{tl`Đơn ly dị với ${name} đang chờ ${FILING_DAYS} ngày. Trong mấy ngày đó vẫn có thể rút lại.`}</p>
      </div>
    );
  }
  if (step === 'talk') {
    return (
      <div className="town-love">
        <DramaFlow scene={REGISTRY_FILE} partner="penrose" them="Bà Penrose" you={life.profile.name} playerGender={life.profile.gender} autoplay={sound} onDone={() => setStep('decide')} />
      </div>
    );
  }
  if (step === 'decide') {
    return (
      <div className="town-love">
        <p className="town-build-hint">{tl`Nộp đơn ly dị với ${name}? Lệ phí ${DIVORCE_FEE} xu. ${FILING_DAYS} ngày sau mới có hiệu lực; trong mấy ngày đó vẫn rút lại được.`}</p>
        <div className="town-talk-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Thôi, để nghĩ thêm
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const r = fileDivorce();
              if (r.ok) {
                setStep('done');
                setNote(tl`Đã nộp đơn. ${FILING_DAYS} ngày nữa mới có hiệu lực.`);
                onReward?.({ label: 'Đã nộp đơn ly dị' });
              } else setNote(r.reason === 'poor' ? tl`Còn thiếu ${r.missing ?? 0} xu.` : 'Chưa nộp được.');
            }}
          >
            Nộp đơn
          </button>
        </div>
        {note && (
          <p className="town-build-hint" role="status">
            {note}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className="town-love">
      <p className="town-build-hint" role="status">
        {note}
      </p>
    </div>
  );
}
