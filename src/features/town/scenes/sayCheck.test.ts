import { describe, expect, it } from 'vitest';
import { SAY_PASS, sayMatch } from './sayCheck';

describe('sayMatch: is what the browser heard the learner’s line?', () => {
  const line = "May I listen too? I'm not a student here.";
  it('the line as written, or as recognisers write it (no punctuation, other case), counts', () => {
    expect(sayMatch(line, "May I listen too? I'm not a student here.").ok).toBe(true);
    expect(sayMatch(line, 'may i listen too im not a student here').ok).toBe(true);
  });
  it('a few words missed or misheard still count (recognition of a learner’s English is rough)', () => {
    expect(sayMatch(line, 'may I listen to I am not a student here').ok).toBe(true);
    expect(sayMatch(line, "I listen too I'm not student here").ok).toBe(true);
  });
  it('something else, half the line, or nothing does not', () => {
    expect(sayMatch(line, 'what time is the bus').ok).toBe(false);
    expect(sayMatch(line, 'may I').ok).toBe(false);
    expect(sayMatch(line, '   ').ok).toBe(false);
    expect(sayMatch(line, '').score).toBe(0);
  });
  it('the bar is loose but not nothing', () => {
    expect(SAY_PASS).toBeGreaterThan(0.4);
    expect(SAY_PASS).toBeLessThan(0.8);
  });
});
