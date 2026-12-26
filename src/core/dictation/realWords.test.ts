import { describe, expect, it } from 'vitest';
import { checkSentence } from '../benchmark';
import { judgeTyped } from '../town/typing';
import { sayMatch } from '../../features/town/scenes/sayCheck';
import { checkTyped } from '../../features/lessons/logic';
import { align } from './align';
import { checkBlank } from './cloze';
import { buildDiff } from './diff';
import { heardWords, trackedWordsIn } from './heardWords';
import { splitWords } from './normalize';
import { isOtherWord, isSlip } from './realWords';
import { countUnits, typoNote, verdictTitle } from './verdict';

const units = (target: string, answer: string) => {
  const t = splitWords(target);
  const a = splitWords(answer);
  return buildDiff(t, a, align(t, a).ops);
};
const title = (target: string, answer: string) => verdictTitle(countUnits(units(target, answer)), true);

describe('one letter off', () => {
  it('another English word is what was heard, never a slip', () => {
    const pairs = 'want/went them/then could/would been/seen your/you think/thing have/gave that/what with/wish them/the just/must word/world where/were walk/work live/leave';
    for (const [t, a] of pairs.split(' ').map((p) => p.split('/'))) expect(isSlip(t, a), `${t} typed ${a}`).toBe(false);
  });
  it('no word at all is a slip', () => {
    for (const [t, a] of ['tomorrow/tomorow', 'receive/recieve', 'message/mesage', 'want/wznt', 'about/abot', 'friend/frend'].map((p) => p.split('/'))) expect(isSlip(t, a), `${t} typed ${a}`).toBe(true);
  });
  it('a word that sounds the same, letters in the wrong order and a doubled consonant are spelling', () => {
    const pairs = 'than/then then/than week/weak meat/meet hour/our four/for colour/color organize/organise lose/loose from/form quiet/quite dinner/diner later/latter dessert/desert';
    for (const [t, a] of pairs.split(' ').map((p) => p.split('/'))) expect(isSlip(t, a), `${t} typed ${a}`).toBe(true);
  });
  it('an apostrophe left out, "you\'re" for "your": the ear was right', () => {
    expect(title("I think my phone's broken", 'I think my phones broken')).not.toMatch(/Sai/);
    expect(title("This one's mine", 'This ones mine')).not.toMatch(/Sai/);
    expect(title('Tell your brother to call', "Tell you're brother to call")).not.toMatch(/Sai/);
    expect(checkBlank('your', "you're")).not.toBe('wrong');
    expect(checkTyped('your', "you're").correct).toBe(true);
    // said twice in the sentence, each keeps its own
    expect(title("You're late for your class", "You're late for your class")).toBe('Nghe 1 lần là đúng!');
    expect(title('Will you marry me', 'Will you merry me')).not.toMatch(/Sai/);
  });
  it('the g left out of the sentence', () => {
    expect(isSlip('waitin', 'waiting')).toBe(true);
    expect(isSlip('thin', 'thing')).toBe(false);
  });
  it('a doubled vowel is another sound', () => {
    expect(isOtherWord('meet', 'met')).toBe(true);
    expect(isOtherWord('soon', 'son')).toBe(true);
  });
});

describe('where the learner types', () => {
  it('Chép chính tả says a word was wrong', () => {
    expect(title('I want to tell them now', 'I went to tell them now')).toBe('Sai 1 từ');
    expect(title('Tell them now', 'Tell then now')).toBe('Sai 1 từ');
    expect(title('She has been there', 'She has seen there')).toBe('Sai 1 từ');
    expect(title('Give me your coat', 'Give me you coat')).toBe('Sai 1 từ');
    expect(typoNote(units('I want to go', 'I went to go'))).toBe('');
    expect(title('See you tomorrow', 'See you tomorow')).toBe('Nghe 1 lần là đúng!');
  });
  it('so do Điền từ, a lesson and the town, where a near miss gets its second try', () => {
    expect(checkBlank('want', 'went')).toBe('wrong');
    expect(checkBlank('tomorrow', 'tomorow')).toBe('typo');
    expect(checkTyped('want', 'went').correct).toBe(false);
    expect(judgeTyped('want', 'went')).toMatchObject({ verdict: 'close', correct: false });
  });
  it('the small words followed are told by the same rule', () => {
    for (const [t, a] of 'your/you your/our your/four that/than that/what that/hat have/gave have/hate have/cave just/must just/dust been/seen some/same some/come could/would would/could would/world with/wish'.split(' ').map((p) => p.split('/'))) {
      const target = splitWords(`I know ${t} is right`);
      const answer = splitWords(`I know ${a} is right`);
      expect(trackedWordsIn(target)).toContain(t);
      expect(heardWords(align(target, answer), target, answer, true).lost, `${t} typed ${a}`).toEqual([t]);
    }
  });
});

describe('where the old rule stays', () => {
  it('the checkup scores as it always did, so results compare', () => {
    const s = { id: 'x', text: 'I want to tell them now' };
    expect(checkSentence(s, 'I went to tell then now').pct).toBe(100);
  });
  it('what a speech recognizer wrote is not held against the learner', () => {
    expect(sayMatch('I want them', 'I went then').score).toBe(1);
  });
});
