// "Cư dân giao việc" (docs/motivation.md §2): a resident asks the learner to write down one of their lines as they hear
// it. The dictation card of Chép chính tả (features/dictation/Exercise) in the resident's voice; all right pays xu and
// friendship once a day (core/town/requests). Opened from the quest list ("Nhờ việc"), `focus` = the resident's place.

import { useMemo, useState } from 'react';
import { helpedToday, REQUEST_XU, requestRight, requestSentence } from '../../../core/town/requests';
import { gradeRequest, requestNow, settleRequest } from '../../../core/town/requestStore';
import { loadTownProgress, useTownProgress } from '../../../core/town/store';
import { townDay } from '../../../core/town/progress';
import { quickChatVoice } from '../../../core/town/storyAudio';
import Exercise, { type CheckedInfo } from '../../dictation/Exercise';
import { tl, tr } from '../../../i18n';
import { Portrait } from '../art';
import type { PlaceId } from '../../../data/townWorld';
import type { ActivityPanelProps } from './types';
import '../../dictation/dictation.css';
import './delivery.css';

export default function RequestPanel({ onClose, onReward, focus }: ActivityPanelProps) {
  useTownProgress();
  const [now] = useState(() => Date.now());
  const request = useMemo(() => requestNow(focus, now), [focus, now]);
  const [take, setTake] = useState(0);
  const [paid, setPaid] = useState(false);

  if (!request) {
    return (
      <div className="town-dl town-req">
        <p className="town-build-hint">Hôm nay người này không nhờ việc gì. Xem danh sách nhiệm vụ để biết ai đang cần bạn.</p>
        <div className="town-talk-foot">
          <button type="button" className="btn btn-primary" onClick={onClose} autoFocus>
            Đóng
          </button>
        </div>
      </div>
    );
  }

  const done = paid || helpedToday(loadTownProgress(), request.placeId, now);
  const sentence = requestSentence(request);
  const voice = quickChatVoice(request.placeId, request.line);

  const onChecked = (info: CheckedInfo) => {
    gradeRequest(request, info, Date.now(), townDay(now));
    if (done || !requestRight(info)) return;
    // paid for the day it was asked: midnight may pass while the panel is open
    const pay = settleRequest(request.placeId, info, Date.now(), townDay(now));
    if (pay.xu > 0) {
      setPaid(true);
      onReward({ label: tl`${request.who} cảm ơn bạn`, xu: pay.xu });
    }
  };

  return (
    <div className="town-dl town-req">
      <div className="town-dl-emma">
        <Portrait placeId={request.placeId as PlaceId} size={56} />
        <div>
          <p className="town-dl-name">{request.who}</p>
          <p className="town-dl-sub">{done ? tr('Bạn đã giúp xong hôm nay. Nghe lại thoải mái nhé.') : request.missed ? tl`Câu này từng làm khó bạn. Nghe lại rồi chép giúp nhé, đúng hết được ${REQUEST_XU} xu.` : tl`Nhờ bạn nghe rồi chép lại câu này, chép đúng hết được ${REQUEST_XU} xu.`}</p>
        </div>
      </div>
      <div className="sess-embed">
        <Exercise
          key={take}
          sentence={sentence}
          autoPlay
          focusOnMount
          escLeaves
          voice={voice}
          nextLabel="Xong"
          onChecked={onChecked}
          onNext={onClose}
          onRetry={() => setTake((n) => n + 1)}
          onSkip={onClose}
        />
      </div>
    </div>
  );
}
