import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as decodeCache from '../../features/dictation/decodeCache';
import { dictationAudio } from '../../features/dictation/decodeCache';
import { scanLines } from './scanner';
import { scannerClipLines, scannerClipVoice } from './scannerClips';
import { westbayLineCount } from './westbayLines';

vi.mock('../../features/dictation/decodeCache', { spy: true });
beforeEach(() => void vi.mocked(decodeCache.dictationAudio).mockClear());

describe('scanner clips', () => {
  it('lists the connected line a chase actually says, in the scanner voices', () => {
    const lines = scannerClipLines();
    expect(lines.length).toBeGreaterThan(500);
    const said = scanLines(
      'start',
      { unit: 12, look: { on: 'scooter', colour: 'pink', outfit: 'red' }, road: 'Market Street', heading: 'east', near: null, nearVi: null, offence: 'red', thing: null },
      0,
    );
    const keys = new Set(lines.map((l) => `${l.who}|${l.text}`));
    for (const line of said) {
      if (line.who === 'you') continue;
      const text = dictationAudio({ text: line.text, level: 2 }).connected.trim();
      expect(keys.has(`${line.who}|${text}`), line.text).toBe(true);
      expect(scannerClipVoice(line.who)?.voice).toBeTruthy();
    }
    expect(scannerClipVoice('dispatch')?.voice).toBe('Leda');
    expect(scannerClipVoice('unit')?.voice).toBe('Puck');
    expect(scannerClipVoice('officer')?.voice).toBe('Fenrir');
    // the first test here to read every scanner line: thousands of lines decoded once, about 1.5 s on an idle machine, over 5 s
    // seen on a busy one. It measures the content, not the speed.
  }, 60_000);

  it("the count on the city's settings decodes nothing: it runs on the page's thread when the panel opens", () => {
    expect(westbayLineCount()).toBeGreaterThan(5000);
    expect(decodeCache.dictationAudio).not.toHaveBeenCalled();
    // written or decoded, about as many lines
    const written = scannerClipLines('written').length;
    expect(Math.abs(written - scannerClipLines().length)).toBeLessThan(written * 0.05);
  });
});
