import { describe, expect, it } from 'vitest';
import { markPlaying, playingUnseen, quietToApply, type PageNow } from './quietApply';

const page = (p: Partial<PageNow> = {}): PageNow => ({ hidden: false, touched: false, route: 'home', typing: false, dialog: false, playing: false, asking: false, justReloaded: false, ...p });

describe('quietToApply: the account data is taken in by itself at a quiet moment', () => {
  it('a hidden tab takes it, even after the learner used the page', () => {
    expect(quietToApply('now', page({ hidden: true, touched: true }))).toBe(true);
  });

  it('a page nobody touched since it came into view takes it', () => {
    expect(quietToApply('now', page())).toBe(true);
  });

  it('a page in use waits (no reload under the learner)', () => {
    expect(quietToApply('now', page({ touched: true }))).toBe(false);
  });

  it('never while something is typed, a dialog is open or something plays', () => {
    expect(quietToApply('now', page({ hidden: true, typing: true }))).toBe(false);
    expect(quietToApply('now', page({ hidden: true, dialog: true }))).toBe(false);
    expect(quietToApply('now', page({ hidden: true, playing: true }))).toBe(false);
    expect(quietToApply('page', page({ playing: true }))).toBe(false);
  });

  it('never while an AI answer is on its way, whatever the moment', () => {
    expect(quietToApply('now', page({ hidden: true, asking: true }))).toBe(false);
    expect(quietToApply('page', page({ asking: true }))).toBe(false);
    expect(quietToApply('landed', page({ asking: true }))).toBe(false);
  });

  it('Video thật waits for a page change (a YouTube video may play in the background)', () => {
    expect(quietToApply('now', page({ route: 'media', hidden: true }))).toBe(false);
    expect(quietToApply('page', page({ route: 'review', touched: true }))).toBe(true);
  });

  it('never twice in a row: a tab that just reloaded for it waits', () => {
    expect(quietToApply('now', page({ hidden: true, justReloaded: true }))).toBe(false);
    expect(quietToApply('page', page({ justReloaded: true }))).toBe(false);
  });

  it('a page change takes it even on a page in use', () => {
    expect(quietToApply('page', page({ touched: true, dialog: true }))).toBe(true);
  });

  it('the new page is asked again when the data has come: only while nothing was done on it', () => {
    expect(quietToApply('landed', page())).toBe(true);
    expect(quietToApply('landed', page({ route: 'media' }))).toBe(true);
    for (const p of [{ touched: true }, { typing: true }, { dialog: true }, { playing: true }, { justReloaded: true }]) expect(quietToApply('landed', page(p))).toBe(false);
  });

  it('a sound the document does not show counts until each of its players is done', () => {
    const a = markPlaying();
    const b = markPlaying();
    a();
    a(); // twice is once
    expect(playingUnseen()).toBe(true);
    b();
    expect(playingUnseen()).toBe(false);
  });
});
