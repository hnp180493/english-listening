// The minimap's colours keep their meanings (mapArtData.ts): the learner's house is a colour nothing else uses.
import { describe, expect, it } from 'vitest';
import { homeMarkColors, MAP_ART, markerColor } from './mapArtData';

describe('the house on the minimap (docs/town.md §36)', () => {
  it('bought and for sale look different; neither uses a colour that already means something', () => {
    const owned = homeMarkColors(true);
    const sale = homeMarkColors(false);
    expect(owned.fill).not.toBe(sale.fill);
    const meaning = [MAP_ART.fresh, MAP_ART.story, MAP_ART.relisten, MAP_ART.me, MAP_ART.guide, markerColor('new'), markerColor('story'), markerColor('relisten')];
    for (const c of [owned.fill, sale.line]) expect(meaning).not.toContain(c);
  });
});
