// A name the learner typed (their character, a child) is shown as typed in the English interface, even when it is also a
// word of the dictionary ("Mai" = tomorrow, "Nam" = man); the stand-in for a child with no name yet is still translated.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import StoryChat from '../features/town/romance/StoryChat';
import { addDictionary, setActiveLang } from './lang';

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
});
