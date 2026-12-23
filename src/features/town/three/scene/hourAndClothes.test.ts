// The hour and the clothes of a scene reach everybody on the stage: the children behind the learner, the people of a room
// that is there already. The engine's own methods without a renderer (as ./stageHandover.test.ts), over a real room.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TOWN_WORLD } from '../../../../data/townWorld';
import { DipFade } from '../../engine/dipFade';
import { setTownUi } from '../../townUi';
import { TownEngine3D } from './engine3d';

/* eslint-disable @typescript-eslint/no-explicit-any */
const bare = (own: object): any => Object.assign(Object.create(TownEngine3D.prototype), { ready: true, still: false, room: null, world: TOWN_WORLD, fade: new DipFade() }, own);

it('the children walking behind the learner take the night with everybody else', () => {
  const kid = { setNight: vi.fn() };
  const grown = { setNight: vi.fn() };
  const e = bare({ town: { setNight() {}, setWeather() {} }, night: 1, sky: { mix: { cloud: 0 }, glow: 0 }, flash: 0, renderer: {}, people: new Map([['cafe', { ch: grown }]]), kids: [{ ch: kid }] });
  e.applyNight();
  expect(grown.setNight).toHaveBeenCalledWith(1);
  expect(kid.setNight).toHaveBeenCalledWith(1);
});

describe('the clothes of a scene in the learner’s own house', { timeout: 30_000 }, () => {
  // (the bodies built in code: no avatar file is asked for)
  beforeEach(() => void setTownUi({ people: 'classic' }));
  afterEach(() => void setTownUi({ people: 'anime' }));

  /** Lily at home and Emma waiting as the guest, the house made at the dark as the engine does; `still`: motion reduced. */
  const house = (still: boolean) => {
    const sim = { endGather() {}, placePlayer() {}, goInside() {}, jumpResident() {}, residents: new Map() };
    const e = bare({ still, staged: null, people: new Map(), sceneWear: {}, wedded: [], beat: null, rooms: new Map(), state: {}, visitorIn: true, night: 0, frames: 1, sim, cb: {}, inset: { right: 0, bottom: 0 }, safe: { top: 0, right: 0, bottom: 0, left: 0 }, viewW: 800, viewH: 600 });
    for (const k of ['quiet', 'dismount', 'setFocus', 'snapToPlayer', 'warmRoom', 'setHover', 'dressPlayer', 'aim']) e[k] = () => {};
    const dark = () => {
      for (let i = 0; i < 60; i++) e.fade.step(1 / 30);
    };
    expect(e.enterOwnRoom('myhome', { x: 1, y: 1 }, 0, () => {}, { host: 'park', visitor: 'office', more: [] })).toBe(true);
    const worn = () => ['park', 'office'].map((id) => e.room.people.get(id).ch.sceneOutfit);
    return { e, dark, worn };
  };

  it('home clothes asked for right after going in are worn there, the room made at once (motion reduced) or at the dark', () => {
    for (const still of [true, false]) {
      const { e, dark, worn } = house(still);
      e.wearScene({ park: 'home', office: 'home' });
      dark();
      expect(worn(), still ? 'reduced motion' : 'motion').toEqual(['home', 'home']);
    }
  });

  it('a scene kept there changes them where they stand: the date dress for one, everyday clothes again for the other', () => {
    const { e, dark, worn } = house(false);
    e.wearScene({ park: 'home', office: 'home' });
    dark();
    e.wearScene({ park: 'date' });
    expect(worn()).toEqual(['date', null]);
  });

  it('who goes on in the same clothes is not undressed on the way, nor who changes from one outfit into another', () => {
    const { e, dark } = house(false);
    const street = { setSceneOutfit: vi.fn() };
    e.people.set('park', { ch: street });
    e.wearScene({ park: 'home', office: 'home' });
    dark();
    // (an avatar's clothes are thrown away by null and sewn again by the next outfit: a stop of the picture)
    const lily = vi.spyOn(e.room.people.get('park').ch, 'setSceneOutfit');
    const emma = vi.spyOn(e.room.people.get('office').ch, 'setSceneOutfit');
    e.wearScene({ park: 'home', office: 'home' });
    e.wearScene({ park: 'date', office: 'home' });
    e.wearScene({ park: 'home' });
    expect(lily.mock.calls.flat()).not.toContain(null);
    expect(street.setSceneOutfit.mock.calls.flat()).not.toContain(null);
    // only the one no longer in the scene is back in their own
    expect(emma.mock.calls.flat().filter((o) => o === null)).toHaveLength(1);
  });

  it('nobody changes in sight on the way out, nor for what comes after it', () => {
    const { e, dark, worn } = house(false);
    e.wearScene({ park: 'date' });
    dark();
    e.endTalk();
    e.wearScene({ park: 'home' });
    expect(worn()[0]).toBe('date');
  });
});
