// The beat on the street after a tumble (./tumble.ts; docs/town.md §28 "A tumble and the hospital"): the learner is off
// the vehicle, a passer-by comes over and says two lines (heard first, then shown with their meaning), and the one
// button makes the hospital the quest followed. Nobody else is hurt and nothing worse is said. The passer-by is nobody
// met: the browser's voice, never a clip. One primary button.

import { useEffect, useRef, useState } from 'react';
import { tr } from '../../../i18n';
import { meaningUnder } from '../../../i18n/meaning';
import { Bandage, Volume2 } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { useShortcuts } from '../../../components/useShortcuts';
import { speak, stopSpeakingIfOwner } from '../../../core/tts';
import type { HospitalVisit } from '../../../data/city/hospital';
import { dictationAudio } from '../../dictation/decodeCache';
import { SoundBars } from '../art';
import { usePanelKeys } from '../panelKeys';
import './streets.css';

export default function TumblePanel({ visit, onGo, onHeal }: { visit: HospitalVisit; onGo: () => void; onHeal?: () => void }) {
  // a street fight lost (./fight.ts), not a fall
  const fought = visit.id === 'fight';
  const [owner] = useState<object>(() => ({}));
  const [sounding, setSounding] = useState(true);
  const boxRef = useRef<HTMLElement>(null);
  // (a replay or closing stops a run part way: the next line of the old one is not said)
  const run = useRef(0);
  const say = async (slow: boolean) => {
    const me = ++run.current;
    for (const l of visit.street.lines) {
      // ("Nghe chậm": slower and still connected, as the scanner's)
      await speak(dictationAudio({ text: l.text }).connected.trim(), { mode: 'connected', voice: { voice: 'scene-passer', gender: visit.street.gender }, browserOnly: true, owner, ...(slow ? { slow: true } : {}) });
      if (run.current !== me) return;
    }
    setSounding(false);
  };
  useEffect(() => {
    boxRef.current?.focus({ preventScroll: true });
    void say(false);
    const runs = run;
    return () => {
      runs.current++;
      stopSpeakingIfOwner(owner);
    };
    // (said once as the panel opens)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const replay = (slow: boolean) => {
    stopSpeakingIfOwner(owner);
    void say(slow);
    return true;
  };
  useShortcuts({ replay: () => replay(false), slow: () => replay(true) }, { root: boxRef });
  const go = () => {
    run.current++;
    stopSpeakingIfOwner(owner);
    onGo();
  };
  usePanelKeys(boxRef, go);
  return (
    <aside ref={boxRef} className="town-build town-activity-sheet str-stop" role="dialog" aria-label="Ngã xe" tabIndex={-1}>
      <header className="town-build-head">
        <h2 className="town-build-title">
          <Icon icon={Bandage} size={18} /> {fought ? 'Bạn bị đánh gục' : 'Bạn bị ngã xe'}
        </h2>
      </header>
      <div className="town-build-body town-activity-body">
        <p className="town-build-hint">{fought ? 'Một bên mắt sưng húp. Một người qua đường chạy lại hỏi han.' : 'Chỉ trầy xước nhẹ. Một người qua đường chạy lại hỏi han.'}</p>
        <button type="button" className="btn btn-ghost btn-sm str-stop-again" onClick={() => replay(false)}>
          <Icon icon={Volume2} size={15} />
          Nghe lại
        </button>
        {sounding ? (
          <SoundBars on />
        ) : (
          <ol className="str-lines">
            {visit.street.lines.map((l) => (
              <li key={l.text} className="str-stop-line">
                <span className="str-who">Người qua đường</span>
                <span lang="en">{l.text}</span>
                {meaningUnder(l.text, tr(l.vi)) != null && <span className="str-vi">{l.vi}</span>}
              </li>
            ))}
          </ol>
        )}
        <p className="town-build-hint">Xe cứu thương đưa bạn lên bệnh viện Westbay cho bác sĩ Osei xem. Không có gì nghiêm trọng.</p>
        <div className="town-talk-foot">
          {onHeal && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                run.current++;
                stopSpeakingIfOwner(owner);
                onHeal();
              }}
            >
              Chữa ngay (admin)
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={go}>
            Tới bệnh viện
          </button>
        </div>
      </div>
    </aside>
  );
}
