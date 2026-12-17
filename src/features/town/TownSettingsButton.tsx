// The town's and Westbay's one settings button on the HUD (owner, 2026-11-30: "nhét chung mấy cái nào là setting cho gọn
// cũng đc, ví dụ âm thanh"): it takes the place of the old sound button and opens a small popover with what this
// browser remembers for the game (townUi, device-local): the game's sound effects, the residents' greetings (in the
// town), and in Westbay the voice of the city's people (core/town/cityVoices: the Gemini clips where the owner has
// made them, or the browser's voice always; with how many lines have a clip). A link to the app's own Cài đặt.

import { useState } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import Popover from '../../components/Popover';
import { Icon } from '../../components/Icon';
import { manifestClipsFrom, peekAudioManifest } from '../../core/audioManifest';
import { navigate } from '../../core/nav';
import { useSettings } from '../../core/settings';
import { setTownUi, useTownUi } from './townUi';
import { GFX_LABEL, GFX_OPTIONS, gfxSummary, useAutoLevel, useGfxChoice } from './graphicsUi';
import { setGfxChoice } from '../../core/town/graphics';
import { SoftSwitch } from './softStage';
import AdminMood from './AdminMood';
import AdminTimeScale from './AdminTimeScale';
import { asIs, getLang, tl } from '../../i18n';
import './townSettings.css';

const num = (n: number) => asIs(n.toLocaleString(getLang() === 'en' ? 'en-US' : 'vi-VN'));

export default function TownSettingsButton({ city = false, onCinema }: { city?: boolean; onCinema?: () => void }) {
  const ui = useTownUi();
  const gfx = useGfxChoice();
  const autoLevel = useAutoLevel();
  const settings = useSettings();
  // Westbay: how many of the city's lines have a clip, counted when the popover opens
  const [counts, setCounts] = useState<{ made: number; total: number } | null>(null);
  const browserOnly = settings.voiceEngine === 'browser';
  return (
    <Popover
      className="town-set"
      triggerClassName="town-pill town-hud-btn town-hud-icon"
      triggerLabel="Cài đặt"
      triggerTitle="Cài đặt"
      trigger={<Icon icon={SettingsIcon} size={17} />}
      title="Cài đặt"
      onOpenChange={(open) => {
        if (!open || !city || counts) return;
        // (the list of the city's lines loads only here: it reads every job, scene and drama of Westbay)
        void import('../../core/town/westbayLines').then(({ CITY_CLIP_GROUPS, westbayLineCount }) => {
          const m = peekAudioManifest();
          setCounts({ made: m ? manifestClipsFrom(m, CITY_CLIP_GROUPS) : 0, total: westbayLineCount() });
        });
      }}
    >
      {(close) => (
        <div className="town-set-pop">
          <label className="town-set-row">
            <input type="checkbox" checked={ui.sound} onChange={(e) => setTownUi({ sound: e.target.checked })} />
            <span>Âm thanh trò chơi</span>
          </label>
          {!city && (
            <label className="town-set-row">
              <input type="checkbox" checked={ui.greet} onChange={(e) => setTownUi({ greet: e.target.checked })} />
              <span>
                Lời chào của cư dân
                <span className="town-set-sub">Lại gần ai đó, họ chào bạn một câu (cần bật âm thanh trò chơi).</span>
              </span>
            </label>
          )}
          <fieldset className="town-set-group">
            <legend className="town-set-legend">Đồ họa</legend>
            {GFX_OPTIONS.map((o) => (
              <label key={o.value} className={'town-set-row' + (gfx === o.value ? ' is-on' : '')}>
                <input type="radio" name="town-set-gfx" value={o.value} checked={gfx === o.value} onChange={() => setGfxChoice(o.value)} />
                <span>{o.value === 'auto' ? tl`${GFX_LABEL.auto} (máy này: ${GFX_LABEL[autoLevel]})` : o.label}</span>
              </label>
            ))}
            <p className="town-set-sub">{gfx === 'auto' ? 'Tự hạ khi hình giật. Khử răng cưa đổi khi vào lại thị trấn.' : gfxSummary(gfx)}</p>
            <SoftSwitch variant="pop" />
          </fieldset>
          <AdminTimeScale />
          <AdminMood />
          {city && (
            <fieldset className="town-set-group">
              <legend className="town-set-legend">Giọng người Westbay</legend>
              {(['gemini', 'browser'] as const).map((v) => (
                <label key={v} className={'town-set-row' + (ui.cityVoice === v ? ' is-on' : '')}>
                  <input type="radio" name="town-set-city-voice" value={v} checked={ui.cityVoice === v} onChange={() => setTownUi({ cityVoice: v })} disabled={browserOnly} />
                  <span>{v === 'gemini' ? 'Giọng Gemini (câu nào có clip)' : 'Giọng trình duyệt'}</span>
                </label>
              ))}
              {browserOnly ? (
                <p className="town-set-sub">Cài đặt đang chọn giọng trình duyệt cho cả ứng dụng, nên ở đây cũng vậy.</p>
              ) : counts ? (
                <p className="town-set-sub">
                  {tl`${num(counts.made)} / ${num(counts.total)} câu có clip.`} Câu chưa có clip thì nghe giọng trình duyệt.
                </p>
              ) : null}
            </fieldset>
          )}
          {onCinema && (
            <button
              type="button"
              className="btn btn-soft btn-sm town-set-more"
              onClick={() => {
                close();
                onCinema();
              }}
            >
              Cinema: xem toàn cảnh
            </button>
          )}
          <p className="town-set-sub">Chỉ trên trình duyệt này. Không bao giờ gọi giọng AI trả phí.</p>
          <button
            type="button"
            className="btn btn-soft btn-sm town-set-more"
            onClick={() => {
              close();
              navigate('settings');
            }}
          >
            Cài đặt khác
          </button>
        </div>
      )}
    </Popover>
  );
}
