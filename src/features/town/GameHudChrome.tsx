// Shared HUD chrome for the immersive maps: a short icon column (phone: down the right edge) and a Menu that holds
// secondary actions. Westbay uses exactly three icons — Menu, Cinema, Thu nhỏ — so the column stays short; Today's
// unfinished-dot lives on Menu. Popover must NOT use sheetToBody while the stage is full (inertOutside locks the page).

import { useState, type ReactNode, type Ref } from 'react';
// ReactNode: soundChip / menuExtra
import { CalendarDays, Maximize2, Menu, Minimize2, Users, Video, X } from 'lucide-react';
import Popover from '../../components/Popover';
import { Icon } from '../../components/Icon';
import { getLang } from '../../i18n';
import { TownSettingsPanel } from './TownSettingsButton';

export type GameHudChromeProps = {
  /** Westbay: today / people sheets. */
  onToday: () => void;
  onPeople: () => void;
  todayOpen?: boolean;
  peopleOpen?: boolean;
  /** Dot on Menu when hôm nay còn việc / chương. */
  todayDot?: boolean;
  cinema?: boolean;
  onCinema?: () => void;
  onCinemaExit?: () => void;
  full: boolean;
  onFull: () => void;
  /** Report Menu open so Esc can close Menu before cinema. */
  onMenuOpenChange?: (open: boolean) => void;
  /** Settings panel is for Westbay (city voices). */
  city?: boolean;
  /** Extra row under Menu items (rare). */
  menuExtra?: ReactNode;
};

/** The three-icon column + Menu for Westbay (and later the town's immersive chrome). */
export default function GameHudChrome({
  onToday,
  onPeople,
  todayOpen,
  peopleOpen,
  todayDot,
  cinema,
  onCinema,
  onCinemaExit,
  full,
  onFull,
  onMenuOpenChange,
  city = true,
  menuExtra,
}: GameHudChromeProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const en = getLang() === 'en';
  return (
    <div className="town-hud-btns game-hud-chrome">
      <Popover
        className="game-hud-menu"
        triggerClassName={'town-pill town-hud-btn town-hud-icon' + (menuOpen || todayOpen || peopleOpen ? ' is-on' : '')}
        triggerLabel={todayDot ? 'Menu: còn việc hôm nay' : 'Menu'}
        triggerTitle="Menu"
        trigger={
          <>
            <Icon icon={Menu} size={17} />
            {todayDot && !menuOpen && <span className="town-hud-dot" aria-hidden="true" />}
          </>
        }
        title="Menu"
        onOpenChange={(open) => {
          setMenuOpen(open);
          onMenuOpenChange?.(open);
        }}
      >
        {(close) => (
          <div className="game-hud-menu-body">
            <ul className="game-hud-menu-list">
              <li>
                <button
                  type="button"
                  className={'game-hud-menu-item' + (todayOpen ? ' is-on' : '')}
                  onClick={() => {
                    close();
                    onToday();
                  }}
                >
                  <Icon icon={CalendarDays} size={17} />
                  Hôm nay
                  {todayDot && <span className="town-hud-dot game-hud-menu-dot" aria-hidden="true" />}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={'game-hud-menu-item' + (peopleOpen ? ' is-on' : '')}
                  onClick={() => {
                    close();
                    onPeople();
                  }}
                >
                  <Icon icon={Users} size={17} />
                  Người quen
                </button>
              </li>
            </ul>
            <div className="game-hud-menu-set">
              <p className="game-hud-menu-set-head">Cài đặt</p>
              <TownSettingsPanel city={city} close={close} />
            </div>
            {menuExtra}
          </div>
        )}
      </Popover>

      {onCinema && !cinema && (
        <button type="button" className="town-pill town-hud-btn town-hud-icon" onClick={onCinema} aria-label="Cinema: xem toàn cảnh" title="Cinema: xem toàn cảnh từ trên cao">
          <Icon icon={Video} size={17} />
        </button>
      )}
      {cinema && onCinemaExit && (
        <button type="button" className="town-pill town-hud-btn town-hud-icon is-on" onClick={onCinemaExit} aria-keyshortcuts="Escape" aria-label="Thoát cinema" title="Thoát cinema (Esc)">
          <Icon icon={X} size={17} />
        </button>
      )}

      <button
        type="button"
        className="town-pill town-hud-btn town-hud-icon"
        onClick={onFull}
        aria-label={full ? (en ? 'Exit full screen' : 'Thu nhỏ') : 'Toàn màn hình'}
        title={full ? 'Thu nhỏ (F11)' : 'Toàn màn hình'}
      >
        <Icon icon={full ? Minimize2 : Maximize2} size={17} />
      </button>
    </div>
  );
}

/** Desktop center status: place + day only. Xu lives once in CityHudCounts (coin flies). */
export function CityStatusPill({ weekday }: { weekday: string }) {
  return (
    <div className="city-status" aria-hidden="true">
      <span className="city-status-name">Westbay</span>
      <span className="city-status-sep">·</span>
      <span className="city-day">{weekday}</span>
    </div>
  );
}

/** Phone / top-right counts: short weekday + xu (one xuRef for coin flies). */
export function CityHudCounts({
  weekday,
  weekdayShort,
  balance,
  xuRef,
  soundChip,
}: {
  weekday: string;
  weekdayShort: string;
  balance: number;
  xuRef?: Ref<HTMLSpanElement>;
  soundChip: ReactNode;
}) {
  return (
    <div className="town-hud-counts city-hud-counts">
      {soundChip}
      <span ref={xuRef} className="town-pill town-xu" role="img" aria-label={`Westbay, ${weekday}, ${balance} xu`}>
        <span className="city-hud-weekday-short">{weekdayShort}</span>
        <span className="tabular" aria-hidden="true">
          {balance}
        </span>
      </span>
    </div>
  );
}
