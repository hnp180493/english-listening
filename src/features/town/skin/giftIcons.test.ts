import { describe, expect, it } from 'vitest';
import { TOWN_GIFTS } from '../../../data/townGifts';
import { ACTIVITIES } from '../activities/types';
import { ACTIVITY_ICON, GIFT_ICON } from './iconOf';

describe('the pictures of the game menu and the shop', () => {
  it('every gift has its own picture, and no picture is of a gift that is gone', () => {
    const ids = TOWN_GIFTS.map((g) => g.id).sort();
    expect(Object.keys(GIFT_ICON).sort()).toEqual(ids);
    expect(new Set(Object.values(GIFT_ICON)).size).toBe(ids.length);
  });
  it('every activity of the menu has a picture', () => {
    const missing = ACTIVITIES.filter((a) => !ACTIVITY_ICON[a.id]).map((a) => a.id);
    expect(missing).toEqual([]);
  });
});
