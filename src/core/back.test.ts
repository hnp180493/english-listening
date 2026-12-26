import { describe, expect, it } from 'vitest';
import { backLink, backParam } from './back';
import { hrefFor, parseHash, type RouteId } from './nav';

/** Follow a link from `here` to `target`, as the pages build it. */
const open = (hash: string, target: RouteId, params: Record<string, string>) => hrefFor(target, { ...params, back: backParam(target, parseHash(hash)) });
const back = (hash: string) => backLink(parseHash(hash).params)?.href ?? null;

describe('the way back', () => {
  it('Nói nhại opened under a video line goes back to that video', () => {
    const at = open('#/media?id=v1', 'shadowing', { text: 'Is it? Yes & no.' });
    expect(parseHash(at)).toEqual({ id: 'shadowing', params: { text: 'Is it? Yes & no.', back: 'media?id=v1' } });
    expect(backLink(parseHash(at).params)).toEqual({ id: 'media', params: { id: 'v1' }, href: '#/media?id=v1', label: 'Quay lại video' });
  });

  it('keeps the address it came from whole', () => {
    const at = open('#/dictation?focus=linking-cv&level=2', 'decoder', { text: 'Turn it off.' });
    expect(back(at)).toBe('#/dictation?focus=linking-cv&level=2');
    expect(backLink(parseHash(at).params)?.label).toBe('Quay lại Chép chính tả');
  });

  it('through a page in between it still leads to where the learner started', () => {
    const decoder = open('#/media?id=v1', 'decoder', { text: 'Turn it off.' });
    const shadow = open(decoder, 'shadowing', { text: 'Turn it off.' });
    expect(back(shadow)).toBe('#/media?id=v1');
    expect(back(open(shadow, 'decoder', { text: 'Turn it off.' }))).toBe('#/media?id=v1');
  });

  it('never leads back to the page itself', () => {
    const decoder = open('#/shadowing?id=s001', 'decoder', { text: 'Turn it off.' });
    expect(back(decoder)).toBe('#/shadowing?id=s001');
    expect(open(decoder, 'shadowing', { text: 'Turn it off.' })).toBe(hrefFor('shadowing', { text: 'Turn it off.' }));
  });

  it('only a page of the app counts', () => {
    for (const v of ['', 'nowhere', 'https://example.com', '//example.com', 'javascript:alert(1)']) expect(backLink({ back: v })).toBeNull();
    expect(backLink({})).toBeNull();
    expect(backParam('shadowing', { id: 'media', params: { id: 'v1', back: 'nowhere' } })).toBe('media?id=v1');
  });
});
