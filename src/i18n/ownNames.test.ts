// A name the learner typed (their character, a child) is shown as typed in the English interface, even when it is also a
// word of the dictionary ("Mai" = tomorrow, "Nam" = man); the stand-in for a child with no name yet is still translated.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MemoryLines } from '../features/town/cg/MemoriesPanel';
import StoryChat from '../features/town/romance/StoryChat';
import { KID_LINES } from '../data/romance/kids';
import { addDictionary, setActiveLang } from './lang';

const KID_SCENE = KID_LINES.child.find((s) => s.lines.some((l) => l.who === 'kid'))!.id;

beforeAll(() => {
  addDictionary({ Mai: 'Tmrw', Nam: 'Man', Bé: 'Baby' });
  setActiveLang('en');
});
afterAll(() => setActiveLang('vi'));

describe('names typed by the learner', () => {
  it('stay as typed over the lines of a courtship scene', () => {
    const label = (who: 'kid' | 'you', kid: string) => {
      const html = renderToStaticMarkup(
        createElement(StoryChat, {
          scene: { id: 'x', title: 'x', scene: 'x', lines: [{ who, en: 'Hi there.', vi: 'x' }] } as never,
          them: 'Lily',
          you: 'Nam',
          kid,
          cast: { placeId: 'cafe', kid: 'girl' } as never,
          autoplay: false,
          onDone: () => undefined,
        }),
      );
      return /town-chat-who[^>]*>([^<]*)</.exec(html)?.[1];
    };
    expect(label('you', '')).toBe('Nam');
    expect(label('kid', 'Mai')).toBe('Mai');
    expect(label('kid', '')).toBe('Baby');
  });

  it('stay as typed over the lines of a memory played again', () => {
    const label = (scene: string, name?: string) => {
      const life = { profile: { name: 'Nam' }, choices: {}, kids: name ? { k: { name, gender: 'girl', born: 1, at: 1, union: 'u-cafe-1' } } : {} };
      const html = renderToStaticMarkup(createElement(MemoryLines, { cg: { id: 'x', placeId: 'cafe', title: 'x', scene } as never, life: life as never }));
      const who = scene === 'cafe-vows' ? 'you' : 'kid';
      return new RegExp(`is-${who}[^>]*><span class="town-chat-who[^>]*>([^<]*)<`).exec(html)?.[1];
    };
    expect(label('cafe-vows')).toBe('Nam');
    expect(label(KID_SCENE, 'Mai')).toBe('Mai');
    expect(label(KID_SCENE)).toBe('Baby');
  });
});
