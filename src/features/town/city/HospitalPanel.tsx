// The visit to Westbay Hospital after a tumble (core/town/accident.ts; data/city/hospital.ts; docs/town.md §28 "A tumble
// and the hospital"): Dr Osei's advice and Nell's medicine, heard as any scene of the city (SceneFlow: the whole of it
// as sound only, the questions on the advice, then the words), in their own voices (core/town/cityAudio.ts). At the
// end: xu for the advice heard right, and the fee at the desk, small and never more than the learner has.

import { useCallback, useState } from 'react';
import { HOSPITAL_FEE } from '../../../core/town/accident';
import { finishVisit } from '../../../core/town/accidentStore';
import { cityLinePlayback } from '../../../core/town/cityAudio';
import { balance } from '../../../core/town/economy';
import { loadTownProgress } from '../../../core/town/store';
import { YOU, type SceneLine } from '../../../core/town/sceneTypes';
import { useTownLife } from '../../../core/town/lifeStore';
import { speak, warmSpeech } from '../../../core/tts';
import type { HospitalVisit } from '../../../data/city/hospital';
import { tl } from '../../../i18n';
import SceneFlow, { type FaceLook, type FlowEnd, type FlowResult } from '../scenes/SceneFlow';
import { speakerHasFace, speakerName } from '../scenes/speakers';
import { Portrait } from '../art';
import type { PlaceId } from '../../../data/townWorld';

const face = (who: string, look: FaceLook) =>
  speakerHasFace(who) ? <Portrait placeId={who as PlaceId} size={look.size} mood={look.mood} shape={look.card ? 'card' : 'round'} frame={look.card ? 'bust' : 'face'} world={look.card} outfit={look.outfit} pose={look.pose} name={speakerName(who)} /> : null;

export default function HospitalPanel({ visit, sound, onReward, onSpeaking, onClose }: { visit: HospitalVisit; sound: boolean; onReward: (r: { label: string; xu?: number }) => void; onSpeaking: (who: string | null) => void; onClose: () => void }) {
  const scene = visit.scene;
  const me = useTownLife().profile;
  const you = me?.gender;
  const playback = useCallback((line: SceneLine, careful: boolean) => cityLinePlayback(line, scene.level, careful, you ? { you } : {}), [scene.level, you]);
  const say = useCallback(
    (line: SceneLine, careful: boolean) => {
      const p = playback(line, careful);
      return speak(p.text, p.options);
    },
    [playback],
  );
  const warm = useCallback(
    (line: SceneLine) => {
      const p = playback(line, false);
      warmSpeech(p.text, p.options);
    },
    [playback],
  );
  const nameOf = useCallback((who: string) => (who === YOU ? (me?.name ?? 'Bạn') : speakerName(who)), [me?.name]);
  const speakingAs = useCallback((who: string | null) => onSpeaking(who === YOU ? 'player' : who), [onSpeaking]);
  // the visit is the one of the day it was opened on, also when it ends after midnight
  const [begun] = useState(() => Date.now());
  const done = useCallback(
    (r: FlowResult): FlowEnd => {
      const had = balance(loadTownProgress());
      const bill = finishVisit(r.right, Date.now(), begun);
      if (bill.xu > 0) onReward({ label: 'Nghe hiểu lời dặn của bác sĩ', xu: bill.xu });
      const notes: string[] = [];
      if (bill.fee > 0) notes.push(tl`Viện phí ở quầy: −${bill.fee} xu.`);
      // (no fee with xu in hand: this visit was billed already, in another tab)
      else if (had <= 0) notes.push('Bạn không còn xu nào, nên bệnh viện không thu viện phí.');
      if (bill.fee > 0 && bill.fee < HOSPITAL_FEE) notes.push(tl`Viện phí là ${HOSPITAL_FEE} xu, nhưng không bao giờ quá số xu bạn đang có.`);
      notes.push('Mau khỏe nhé. Xu và viện phí là điểm trò chơi, không đo trình độ.');
      return { xu: bill.xu, notes };
    },
    [onReward, begun],
  );
  return (
    <>
      <p className="city-ep-kicker">Bệnh viện Westbay · sau cú ngã</p>
      <SceneFlow scene={scene} intro={scene.scene} nameOf={nameOf} face={face} host="osei" say={say} warm={warm} onDone={done} onSpeaking={speakingAs} onClose={onClose} sound={sound} />
    </>
  );
}
