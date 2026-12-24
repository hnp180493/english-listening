// How each person writes (docs/chat.md §20; owner 2026-12-24: "mấy nhân vật nhắn tin có vẻ giống nhau vậy"): everybody who can be
// texted or talked with has a style with every part, no two are near-copies, and the prompt lets it through.
import { describe, expect, it } from 'vitest';
import { faceWords } from '../../core/chat/face';
import type { Feeling } from '../../core/chat/moodPrompt';
import { chatSystem, type ChatContext } from '../../core/chat/prompt';
import { MAX_PARTS } from '../../core/chat/rhythm';
import { SAMPLE_BREAK, type TextingStyle } from '../../core/chat/style';
import { emptyTownLife } from '../../core/town/life';
import { emptyTownProgress } from '../../core/town/progress';
import { TOWN_PLACES } from '../../data/town';
import { CITY_SUITORS } from '../../data/city/romance';
import { talkPlace, TALKERS } from './access';
import { buildChatContext } from './context';
import { PERSONAS } from './personas';
import { STYLES, styleOf } from './styles';

const NOW = new Date(2026, 11, 24, 10).getTime();
const people = [...new Set([...TOWN_PLACES.map((p) => p.id), ...TALKERS, ...CITY_SUITORS.map((s) => s.placeId), ...Object.keys(PERSONAS)])];
const PARTS = ['kind', 'shape', 'looks', 'emoji', 'words', 'manner', 'swearing', 'upset'] as const;
const context = (who: string, over: Partial<ChatContext> = {}): ChatContext => ({
  ...buildChatContext(who, emptyTownProgress(), emptyTownLife(), NOW, undefined, over.medium === 'face' ? { medium: 'face', place: talkPlace(who) } : undefined)!,
  ...over,
});
const howYouText = (s: string) => s.slice(s.indexOf('HOW YOU TEXT:'), s.indexOf('HOW TO ANSWER'));
const CURSE = /\b(?:damn|hell|crap|bloody|bugger|shit|fuck\w*|piss\w*|arse|sod)\b/i;
const cross: Feeling = { mood: 'angry', strength: 3, because: 'x', temper: 'fiery', mend: true };

describe('a style for everybody', () => {
  it('nobody who can be texted or talked with is without one, and none is for nobody', () => {
    expect(Object.keys(STYLES).sort()).toEqual([...people].sort());
    expect(styleOf('constructor')).toBeUndefined();
  });

  it('every part is filled, with three samples of at most four texts; whoever is talked with says how they sound', () => {
    for (const who of people) {
      const s = STYLES[who];
      for (const k of PARTS) expect(s[k].trim().length, `${who} ${k}`).toBeGreaterThan(k === 'emoji' || k === 'swearing' ? 4 : 20);
      expect(s.samples.length, who).toBeGreaterThanOrEqual(3);
      for (const x of s.samples) expect(x.split(SAMPLE_BREAK).length, x).toBeLessThanOrEqual(MAX_PARTS);
      expect(!!s.aloud, who).toBe(TALKERS.includes(who));
    }
  });

  it('no two are near-copies: no part and no sample is shared, and few words are', () => {
    const words = (s: TextingStyle) => new Set(PARTS.map((k) => s[k]).join(' ').toLowerCase().match(/[a-z']{4,}/g));
    for (const k of PARTS.filter((x) => x !== 'swearing' && x !== 'emoji')) expect(new Set(people.map((w) => STYLES[w][k])).size, k).toBe(people.length);
    const samples = people.flatMap((w) => STYLES[w].samples);
    expect(new Set(samples).size).toBe(samples.length);
    people.forEach((a, i) => {
      for (const b of people.slice(i + 1)) {
        const [x, y] = [words(STYLES[a]), words(STYLES[b])];
        const both = [...x].filter((w) => y.has(w)).length;
        expect(both / (x.size + y.size - both), `${a} / ${b}`).toBeLessThan(0.3);
      }
    });
  });
});

describe('swearing', () => {
  it('three swear, one of them strongly; the strongest word is only his', () => {
    const of = (l: TextingStyle['swears']) => people.filter((w) => STYLES[w].swears === l).sort();
    expect(of('strong')).toEqual(['phone']);
    expect(of('free')).toEqual(['friend', 'hal']);
    expect(people.filter((w) => /fuck/i.test(JSON.stringify(STYLES[w])))).toEqual(['phone']);
    expect(STYLES.home.swears).toBe('never');
    expect(STYLES.park.swears).toBe('never');
  });

  it('whoever never swears has no such word anywhere in their style', () => {
    for (const who of people) if (STYLES[who].swears === 'never') expect(JSON.stringify(STYLES[who]), who).not.toMatch(CURSE);
  });

  it('the level reaches the prompt with its bounds, in a text, out loud and in a quarrel', () => {
    for (const s of [chatSystem(context('phone')), chatSystem(context('phone', { feeling: cross })), chatSystem(context('hal', { medium: 'face' }))]) {
      expect(s).toMatch(/Swearing: you swear (easily|the way adults do)/);
      expect(s).toMatch(/never at \S.* or about them, never a slur, never anything sexual/);
      expect(s).toContain('Swear only as YOUR OWN VOICE below says');
      expect(s).not.toContain('Never swear');
    }
    const grace = chatSystem(context('home'));
    expect(grace).toContain('Swearing: you never swear');
    expect(grace).toContain('Language, dear.');
    expect(grace).toContain('Never swear, never lecture');
    expect(grace).not.toContain('It is colour');
  });
});

describe('the prompt lets the voice through', () => {
  it("two people get another HOW YOU TEXT, each with their own style after the general rules", () => {
    const [sam, mia] = ['station', 'friend'].map((w) => howYouText(chatSystem(context(w))));
    expect(sam).not.toBe(mia);
    for (const [who, s] of [['station', sam], ['friend', mia]] as const) {
      const style = STYLES[who];
      const at = s.indexOf('YOUR OWN VOICE (');
      for (const general of ['Like real texting', "'s level", 'Never correct their English', 'Never reuse the words', 'PACE:', 'When the learner confides']) {
        expect(s.indexOf(general), general).toBeGreaterThanOrEqual(0);
        expect(s.indexOf(general), general).toBeLessThan(at);
      }
      for (const k of PARTS) expect(s.indexOf(style[k]), `${who} ${k}`).toBeGreaterThan(at);
      expect(s).toContain('your own voice wins');
      expect(s).toContain('Never send these');
    }
  });

  it('what is personal is in no general rule any more', () => {
    for (const who of people.filter((w) => w !== 'park')) {
      const s = chatSystem(context(who));
      expect(s, who).not.toMatch(/sometimes tired, busy|Use emoji rarely|one to four short texts|Texts casually|texts casually/);
    }
  });

  it('face to face: the words, the way and the swearing, none of the habits of writing', () => {
    for (const who of TALKERS) {
      const s = chatSystem(context(who, { medium: 'face' }));
      const style = STYLES[who];
      for (const x of [style.kind, style.aloud!, style.words, style.manner, style.swearing, style.upset]) expect(s, who).toContain(x);
      for (const x of [style.shape, style.looks, style.emoji]) expect(s, who).not.toContain(x);
      for (const x of style.samples) expect(s, who).toContain(JSON.stringify(faceWords(x.split(SAMPLE_BREAK).join('\n'))));
    }
  });

  it('a text of their own, sent first: the voice is there, and it is one text', () => {
    for (const who of ['station', 'friend', 'rico']) {
      const s = chatSystem(context(who), { since: 'yesterday', recent: [] });
      expect(s).toContain(STYLES[who].shape);
      expect(s.indexOf('Write ONE text on one line')).toBeGreaterThan(s.indexOf('YOUR OWN VOICE ('));
    }
  });

  it('in a quarrel they are still themselves: said once more after the mood', () => {
    for (const medium of ['text', 'face'] as const) {
      const s = chatSystem(context('tess', { feeling: cross, ...(medium === 'face' ? { medium } : {}) }));
      expect(s).toContain(STYLES.tess.upset);
      expect(s.lastIndexOf('You are upset the way YOU are upset')).toBeGreaterThan(s.indexOf('BEFORE YOU WRITE, REMEMBER HOW YOU FEEL'));
    }
  });
});

it("Lily's brief is word for word what it was (owner: \"lily đang ổn đừng đụng vào\")", () => {
  expect(PERSONAS.park.persona).toBe(
    'Lily, a young woman who often sits on the park bench; the learner once asked if she was okay before a big job interview. Sweet, soft-spoken, a little shy and anxious, grateful, rarely asks anyone for help. Gentle texts, sometimes a shy "haha".',
  );
});
