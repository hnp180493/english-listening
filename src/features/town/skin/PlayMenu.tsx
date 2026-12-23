// "Chơi gì bây giờ?" (docs/design-system.md "Giao diện game"), the same in the town and in Westbay: the café counter as
// the big card, the other listening games in their own colours, then the people you know and your things as small
// tiles. What is not open yet is left out by the caller; a dot says "new" or "waiting for you".

import type { CSSProperties } from 'react';
import { ACTIVITIES, type ActivityId, type ActivityInfo } from '../activities/types';
import Bust from './Bust';
import { GameIcon } from './GameIcon';
import { ACTIVITY_ICON } from './iconOf';
import { tl, tr } from '../../../i18n';

/** Each game's own tile. The colours are measured with cream words on them (≥ 4.5:1). */
const GAME_TILE: Partial<Record<ActivityId, string>> = { delivery: 'is-clay', case: 'is-plum', fish: 'is-sea', farm: 'is-leaf' };

/** The two rows of small tiles. */
const PEOPLE: readonly ActivityId[] = ['journal', 'chat', 'love', 'memories'];
const THINGS: readonly ActivityId[] = ['character', 'wardrobe', 'home', 'garage', 'gifts', 'eggs', 'album'];

export interface PlayMenuProps {
  /** The activities open now. */
  shown: readonly ActivityId[];
  /** The one whose panel is open. */
  on?: ActivityId | null;
  fresh?: readonly ActivityId[];
  /** Something waiting (a message not read yet), with what it is. */
  pinged?: Partial<Record<ActivityId, string>>;
  disabled?: boolean;
  onPick: (id: ActivityId) => void;
  /** A quiet line at the foot. */
  note?: string | null;
}

const info = (id: ActivityId): ActivityInfo => ACTIVITIES.find((a) => a.id === id)!;

export default function PlayMenu({ shown, on = null, fresh, pinged, disabled = false, onPick, note }: PlayMenuProps) {
  const open = (ids: readonly ActivityId[]) => ids.filter((id) => shown.includes(id));
  const games = open(ACTIVITIES.filter((a) => a.group === 'game' && a.id !== 'cafe').map((a) => a.id));
  const cafe = shown.includes('cafe');
  const people = open(PEOPLE);
  // (whatever has no row of its own still shows, at the end of the things)
  const things = [...open(THINGS), ...shown.filter((id) => info(id).group === 'life' && !PEOPLE.includes(id) && !THINGS.includes(id))];
  const attrs = (id: ActivityId) => ({
    type: 'button' as const,
    title: pinged?.[id] ?? info(id).blurb,
    'aria-describedby': `game-menu-d-${id}`,
    disabled,
    onClick: () => onPick(id),
  });
  const more = (id: ActivityId) => (
    <span id={`game-menu-d-${id}`} className="sr-only">
      {pinged?.[id] ? `${tr(pinged[id])}. ${tr(info(id).blurb)}` : fresh?.includes(id) ? tl`Mới mở. ${info(id).blurb}` : info(id).blurb}
    </span>
  );
  const dot = (id: ActivityId) => (fresh?.includes(id) || !!pinged?.[id]) && <span className="game-dot" aria-hidden="true" />;
  const icon = (id: ActivityId, size: number) => <GameIcon name={ACTIVITY_ICON[id] ?? 'play'} size={size} />;
  const cells = (ids: readonly ActivityId[]) => (
    <ul className="game-cells">
      {ids.map((id) => (
        <li key={id}>
          <button {...attrs(id)} className={'game-cell' + (on === id ? ' is-on' : '')}>
            {icon(id, 42)}
            <span>{info(id).name}</span>
            {dot(id)}
            {more(id)}
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={'game-menu' + (cafe || games.length > 0 ? '' : ' is-single')}>
      {(cafe || games.length > 0) && (
        <section className="game-menu-games" aria-label="Trò chơi nghe">
          {cafe && (
            <button {...attrs('cafe')} className="game-hero" aria-label={info('cafe').name}>
              <b>{info('cafe').name}</b>
              <span className="game-hero-go" aria-hidden="true">
                Vào ca
              </span>
              <span className="game-hero-who">
                <Bust who="cafe" mood="happy" />
              </span>
              {dot('cafe')}
              {more('cafe')}
            </button>
          )}
          {games.length > 0 && (
            <ul className="game-tiles" style={{ '--n': games.length } as CSSProperties}>
              {games.map((id) => (
                <li key={id}>
                  <button {...attrs(id)} className={'game-tile ' + (GAME_TILE[id] ?? 'is-clay')}>
                    <span>{info(id).name}</span>
                    {icon(id, 54)}
                    {dot(id)}
                    {more(id)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      <div className="game-menu-life">
        {people.length > 0 && (
          <section aria-labelledby="game-menu-people">
            <h3 id="game-menu-people" className="game-menu-head">
              Bạn bè
            </h3>
            {cells(people)}
          </section>
        )}
        {things.length > 0 && (
          <section aria-labelledby="game-menu-things">
            <h3 id="game-menu-things" className="game-menu-head">
              Đồ đạc của bạn
            </h3>
            {cells(things)}
          </section>
        )}
        {note && <p className="game-menu-note">{note}</p>}
      </div>
    </div>
  );
}
