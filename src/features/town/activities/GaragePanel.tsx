// "Gara" (owner, 2026-11-26: "phải có mua đứt luôn chứ, tiền càng nhiều thì đồ càng xịn"): vehicles bought outright
// with xu (data/townGarage.ts), each dearer one faster. Bought ones stay the learner's (the town's `bought` list); one
// is picked (this browser, townUi `ride`) and the "Gọi …" button at the stage's corner brings it, in the town or in
// Westbay (RideButton). No spot in the world: it opens from the HUD's "Chơi".

import { useState, useSyncExternalStore } from 'react';
import { Check, CircleHelp } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { TOW_FEE, isDurable, isWrecked, repairCost, wearStage } from '../../../core/town/carWear';
import { carDurability, carScratches, carWearVersion, repairCar, subscribeCarWear, towCar } from '../../../core/town/carWearStore';
import { buyTownItem, useTownOverview, useTownProgress } from '../../../core/town/store';
import { GARAGE, type GarageVehicle } from '../../../data/townGarage';
import { Coin } from '../art';
import { pickedVehicle } from '../garagePick';
import { playSfx } from '../sfx';
import { xu } from '../shellModel';
import { setTownUi, useTownUi } from '../townUi';
import type { ActivityPanelProps } from './types';
import '../friends/friends.css';
import { getLang, tl, tr } from '../../../i18n';

/** On foot (sim.ts PLAYER_SPEED, tiles/s): "nhanh gấp … lần đi bộ". */
const WALK = 1.6;

export default function GaragePanel({ sound, onReward }: ActivityPanelProps) {
  const progress = useTownProgress();
  const { balance } = useTownOverview();
  const ui = useTownUi();
  // (a repair or a tow, here or at the stage's button, draws the list again)
  useSyncExternalStore(subscribeCarWear, carWearVersion);
  const [note, setNote] = useState<string | null>(null);
  const owned = new Set(progress.bought);
  const picked = pickedVehicle(progress.bought, ui.ride);

  const buy = (g: GarageVehicle) => {
    const r = buyTownItem(g.id);
    if (!r.ok) {
      setNote(r.reason === 'poor' ? tl`Còn thiếu ${xu(r.missing)}.` : 'Chưa mua được, thử lại nhé.');
      return;
    }
    playSfx('pop', sound);
    // the one just bought is the one called (it is the best, or the learner wanted it now)
    setTownUi({ ride: g.id });
    setNote(tl`${tr(g.name)} là của bạn. Đóng bảng này rồi bấm “${tr(g.kind === 'horse' ? 'Gọi ngựa' : 'Gọi xe')}” ở góc dưới.`);
    onReward({ label: tl`Đã mua ${tr(g.name)}` });
  };

  const fix = (g: GarageVehicle) => {
    const r = repairCar(g.id, g.cost);
    if (r.ok) {
      playSfx('coin', sound);
      setNote(tl`${tr(g.name)} đã sửa xong như mới, ${xu(r.cost)}.`);
    } else setNote(tl`Còn thiếu xu để sửa: cần ${xu(r.cost)}.`);
  };
  const tow = (g: GarageVehicle) => {
    const { fee } = towCar(g.id);
    setNote(fee > 0 ? tl`Xe cứu hộ đã kéo ${tr(g.name)} về gara, ${xu(fee)}. Xe chạy được nhưng còn móp: sửa để như mới.` : tl`Xe cứu hộ đã kéo ${tr(g.name)} về gara. Xe chạy được nhưng còn móp: sửa để như mới.`);
  };

  return (
    <div className="town-shop">
      <p className="town-shop-balance">
        Bạn có <Coin size={16} />
        <span className="tabular">{balance.toLocaleString(getLang() === 'en' ? 'en-US' : 'vi-VN')}</span>
        <span className="sr-only"> xu</span>
      </p>
      <p className="town-build-hint town-shop-note" role="status">
        {note ?? ''}
      </p>
      <ul className="town-shop-list town-garage-list" aria-label="Xe trong gara">
        {GARAGE.map((g) => {
          const mine = owned.has(g.id);
          const using = picked?.id === g.id;
          const times = (g.speed / WALK).toFixed(1);
          return (
            <li key={g.id} className={'town-garage-row' + (using ? ' is-on' : '')}>
              <span className="town-garage-text">
                <span className="town-garage-name">{g.name}</span>
                <span className="town-garage-blurb">{g.blurb}</span>
                <span className="town-garage-speed">{tl`Nhanh gấp ${times} lần đi bộ`}</span>
                {mine && isDurable(g.kind) && (carDurability(g.id) < 100 || carScratches(g.id) > 0) && (
                  <span className={`town-garage-wear is-${wearStage(carDurability(g.id))}`}>
                    {isWrecked(carDurability(g.id)) ? 'Xe chết máy, cần kéo về gara.' : carDurability(g.id) >= 100 ? 'Xe bị xước sơn.' : tl`Xe còn ${carDurability(g.id)}%: móp, chạy chậm hơn.`}{' '}
                    {isWrecked(carDurability(g.id)) ? (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => tow(g)}>
                        {tl`Kéo về · ${TOW_FEE} xu`}
                      </button>
                    ) : (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => fix(g)} disabled={repairCost(carDurability(g.id), g.cost, carScratches(g.id)) > balance}>
                        {tl`Sửa xe · ${repairCost(carDurability(g.id), g.cost, carScratches(g.id))} xu`}
                      </button>
                    )}
                  </span>
                )}
              </span>
              {!mine ? (
                <button type="button" className="btn btn-soft btn-sm town-garage-btn" onClick={() => buy(g)} disabled={g.cost > balance} aria-label={tl`Mua ${tr(g.name)}, ${xu(g.cost)}`}>
                  <Coin size={14} />
                  <span className="tabular">{g.cost}</span>
                </button>
              ) : using ? (
                <span className="town-garage-using">
                  <Icon icon={Check} size={16} />
                  Đang dùng
                </span>
              ) : (
                <button type="button" className="btn btn-ghost btn-sm town-garage-btn" onClick={() => setTownUi({ ride: g.id })}>
                  Dùng xe này
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <details className="how">
        <summary>
          <Icon icon={CircleHelp} size={18} />
          Xe của mình khác xe mượn thế nào?
        </summary>
        <p>
          Xe đạp công cộng, xe máy cho thuê, xe hãng taxi hay ngựa nông trại thì mượn rồi trả, đậu ở chỗ của nó. Xe mua ở gara là của bạn mãi: bấm “Gọi …” ở góc dưới là xe tới ngay chỗ bạn đứng, ở thị trấn hay ở Westbay. Xe càng đắt chạy càng nhanh. Mua
          bằng xu kiếm được từ việc nghe.
        </p>
        <p>
          Xe đụng mạnh thì móp, bốc khói và chạy chậm lại; hỏng hẳn thì chết máy, người lái vẫn không sao. Bạn sửa xe ở đây bằng xu (hỏng càng nhiều, sửa càng đắt), hoặc gọi xe cứu hộ kéo về. Đụng nhẹ chỉ kêu một tiếng, xe không hề hấn gì.
        </p>
      </details>
    </div>
  );
}
