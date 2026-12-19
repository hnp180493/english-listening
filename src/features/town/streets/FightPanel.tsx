// A street fight on the stage (./fight.ts, run by ./streetsWorld.ts): both sides' punches left, the learner's punch
// ("Đấm", F), a red flash when one lands on them. Outside a fight, beside a driving car: "Cướp xe" (E, the same as the
// stage's own E). Nothing is stored.

import { useEffect } from 'react';
import { Car, HandFist, Heart } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { askJack, askPunch, useFightView, useJackable } from './fightStore';
import { FIGHT_HP, foeHpOf } from './fight';
import { tl } from '../../../i18n';

function Hearts({ left, of, who }: { left: number; of: number; who: string }) {
  return (
    <span className="str-fight-side" role="img" aria-label={tl`${who}: còn ${left} / ${of}`}>
      <span className="str-fight-who">{who}</span>
      <span className="str-fight-hearts" aria-hidden="true">
        {Array.from({ length: of }, (_, i) => (
          <Icon key={i} icon={Heart} size={16} className={i < left ? 'is-full' : 'is-gone'} />
        ))}
      </span>
    </span>
  );
}

export default function FightPanel() {
  const fight = useFightView();
  const jackable = useJackable();
  const on = !!fight;
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      if (e.code !== 'KeyF' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      askPunch();
    };
    // capture: the punch is taken before the "Chơi" menu's key (F too by default) sees it
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [on]);
  if (fight)
    return (
      <>
        {fight.hurtKey > 0 && <div key={fight.hurtKey} className="str-hurt-flash" aria-hidden="true" />}
        <div className="str-fight" role="group" aria-label="Đánh nhau">
          <div className="str-fight-bar">
            <Hearts left={fight.meHp} of={FIGHT_HP} who="Bạn" />
            <span className="str-fight-vs" aria-hidden="true">
              vs
            </span>
            <Hearts left={fight.foeHp} of={foeHpOf(fight.jack)} who="Tài xế" />
          </div>
          <button type="button" className="town-pill town-hud-btn str-punch" onClick={() => askPunch()} aria-keyshortcuts="F" title="Đấm (F)">
            <Icon icon={HandFist} size={18} />
            Đấm
          </button>
        </div>
      </>
    );
  if (!jackable) return null;
  return (
    <div className="str-fight">
      <button type="button" className="town-pill town-hud-btn str-jack" onClick={() => askJack()} aria-keyshortcuts="E" title="Lôi tài xế ra rồi lên xe (E)">
        <Icon icon={Car} size={16} />
        Cướp xe
      </button>
    </div>
  );
}
