// The same words written another way are right, and a different word is not: each leniency has its counter-example.
import { describe, expect, it } from 'vitest';
import { checkTyped } from '../../features/lessons/logic';
import { targetTokens } from '../../features/dictation/decodeCache';
import { checkSentence } from '../benchmark';
import { decode } from '../decoder';
import { align } from './align';
import { classify } from './classify';
import { checkBlank } from './cloze';
import { buildDiff } from './diff';
import { splitWords } from './normalize';
import { typoNote } from './verdict';

const check = (t: string, a: string) => align(targetTokens(decode(t), t), splitWords(a));
const score = (t: string, a: string) => check(t, a).score;
const diff = (t: string, a: string) => buildDiff(splitWords(t), splitWords(a), align(t, a).ops);
const checkup = (t: string, a: string) => checkSentence({ id: 'x', text: t }, a).pct;

describe('one ending for another is a word heard wrong, not a spelling slip', () => {
  it.each([
    ['He liked it.', 'he likes it'],
    ['He likes it.', 'he liked it'],
    ['I sent it.', 'I send it'],
    ['I spent it all.', 'I spend it all'],
    ['They built it.', 'they build it'],
    ['He studied it.', 'he studies it'],
  ])('%s / %s', (t, a) => {
    expect(score(t, a)).toBeLessThan(1);
  });
  it('a blank and a lesson gap say the same', () => {
    expect(checkBlank('liked', 'likes')).toBe('wrong');
    expect(checkTyped('sent', 'send').correct).toBe(false);
  });
  it('a slip inside the word is still a slip', () => {
    expect(score('I received it tomorrow', 'I recieved it tomorow')).toBe(1);
    expect(checkBlank('great', 'graet')).toBe('typo');
  });
  it('the checkup keeps the rule its old results were scored by', () => {
    expect(checkup('He liked it.', 'he likes it')).toBe(100);
  });
});

describe('spellings of what is heard', () => {
  it.each([
    ['What do you want?', 'whaddaya want'],
    ['What are you doing?', 'whaddaya doing'],
    ['What did you say?', 'whaddidja say'],
    ['Would you go?', 'wudja go'],
    ['Could you go?', 'cudja go'],
    ["Don't you know?", 'doncha know'],
    ['How did you know?', 'howdja know'],
    ['Where did you go?', 'wheredja go'],
    ["I should've known.", 'I shoulda known'],
    ['You could have called.', 'you coulda called'],
    ['It would have helped.', 'it woulda helped'],
    ['He must have left.', 'he musta left'],
    ['You ought to go.', 'you oughta go'],
    ["Where's the bag?", 'wheres the bag'],
    ["How's it going?", 'hows it going'],
    ["Here's your bag.", 'heres your bag'],
    ['Give them a call.', 'give em a call'],
    ['I left because it was late.', 'I left cause it was late'],
    ['Cause I love you.', 'because I love you'],
    ["I left cause it's late.", "I left 'cause it's late"],
    ["I'm happy, cause you came.", "I'm happy because you came"],
    ['I called cause he was late.', 'I called because he was late'],
    ['I took the day off, cause I was sick.', 'I took the day off because I was sick'],
    ['Mr. Brown is here.', 'Mister Brown is here'],
    ['Mrs. Brown is here.', 'missus Brown is here'],
    ['Dr. Brown is here.', 'doctor Brown is here'],
  ])('%s = %s', (t, a) => {
    expect(score(t, a)).toBe(1);
    expect(checkup(t, a)).toBe(100);
  });
  it('another word stays another word', () => {
    expect(score('What was the cause?', 'what was the because')).toBeLessThan(1);
    expect(score('That is the cause he died for.', 'that is the because he died for')).toBeLessThan(1);
    expect(score('It was a good cause I believed in.', 'it was a good because I believed in')).toBeLessThan(1);
    expect(score('It is a really good cause I believe in.', 'it is a really good because I believe in')).toBeLessThan(1);
    expect(score('Every cause she supports is good.', 'every because she supports is good')).toBeLessThan(1);
    expect(score('There is one cause I love.', 'there is one because I love')).toBeLessThan(1);
    expect(score("It was Tom's cause he fought for.", "it was Tom's because he fought for")).toBeLessThan(1);
    expect(score('They will cause you trouble.', 'they will because you trouble')).toBeLessThan(1);
    expect(score('What would cause it to stop?', 'what would because it to stop')).toBeLessThan(1);
    expect(score('Cause of death unknown.', 'because of death unknown')).toBeLessThan(1);
    expect(score('I should have known.', 'I should known')).toBeLessThan(1);
    expect(score('Give them a call.', 'give him a call')).toBeLessThan(1);
    expect(score('Mr. Brown is here.', 'sister Brown is here')).toBeLessThan(1);
    expect(score('Mr. Brown is here.', 'Mrs. Brown is here')).toBeLessThan(1);
  });
  it('the acute accent is an apostrophe, as the backtick is', () => {
    expect(score("I don't know.", 'I don´t know')).toBe(1);
    expect(score("I don't know.", 'I don`t know')).toBe(1);
    expect(score("I don't know.", 'I don｀t know')).toBe(1);
  });
});

describe("'d after a question word is did, would or had", () => {
  it.each([
    ["How'd it go?", 'how did it go'],
    ["How'd it go?", "how'd it go"],
    ["How'd you like some tea?", 'how would you like some tea'],
    ["Where'd you go?", 'where did you go'],
    ['How did it go?', "how'd it go"],
  ])('%s = %s', (t, a) => expect(score(t, a)).toBe(1));
  it('after a pronoun it is not did', () => {
    expect(score("I'd go.", 'I did go')).toBeLessThan(1);
    expect(score("How'd it go?", 'how does it go')).toBeLessThan(1);
  });
});

describe("a noun's 's is is / has where a verb must stand, and a possessive elsewhere", () => {
  it.each([
    ["My name's Tom.", 'My name is Tom'],
    ["Mom's here.", 'Mom is here'],
    ["The dog's barking.", 'the dog is barking'],
    ["The food's great.", 'the food is great'],
    ["The food's really good.", 'the food is really good'],
    ["The phone's broken.", 'the phone is broken'],
    ["The ankle's fine now.", 'the ankle is fine now'],
    ["My heart's beating really fast.", 'my heart is beating really fast'],
    ["Jun's told me.", 'Jun has told me'],
    ["I think I'm coming down with something, my throat's been sore all week.", "I think I'm coming down with something, my throat has been sore all week"],
    ["I think Mom's in the kitchen.", 'I think Mom is in the kitchen'],
    ['My name is Tom.', "My name's Tom"],
    ["Tom's here and Tom's not happy.", "Tom is here and Tom's not happy"],
    ["Mom's here with Mom's car.", "Mom is here with Mom's car"],
  ])('%s = %s', (t, a) => {
    expect(score(t, a)).toBe(1);
    expect(checkup(t, a)).toBe(100);
  });
  it.each([
    ["Mom's car is here.", 'Mom is car is here'],
    ["Mom's car.", 'Mom is car'],
    ["I like Jun's regulars.", 'I like Jun is regulars'],
    ["I love Mom's cooking.", 'I love Mom is cooking'],
    ["Mom's cooking is great.", 'Mom is cooking is great'],
    ["Mom's really good soup is gone.", 'Mom is really good soup is gone'],
    ["We went to Tom's wedding.", 'we went to Tom is wedding'],
    ["Tom's wedding was great.", 'Tom is wedding was great'],
    ["I went to Tom's on Friday.", 'I went to Tom is on Friday'],
    ["It's not Gus's to give.", "it's not Gus is to give"],
    ["I like the street outside Emma's on Thursday.", 'I like the street outside Emma is on Thursday'],
    ["We parked behind Tom's on Friday.", 'we parked behind Tom is on Friday'],
    ["I ran into Emma's to ask.", 'I ran into Emma is to ask'],
    ["The vet looked at the dog's back.", 'the vet looked at the dog is back'],
    ["Mom's here.", 'Mom was here'],
    ["Mom's here.", 'Mom here'],
  ])('%s is not %s', (t, a) => expect(score(t, a)).toBeLessThan(1));
  it('a blank says the same', () => {
    expect(checkBlank("Mom's here", 'mom is here')).toBe('ok');
    expect(checkBlank("Mom's car", 'mom is car')).toBe('wrong');
  });
});

describe('two words typed as one', () => {
  it.each([
    ['I run every day.', 'I run everyday'],
    ['I want some more.', 'I want somemore'],
    ['Where is the check-in desk?', 'where is the checkin desk'],
  ])('%s = %s, a small slip', (t, a) => {
    const r = check(t, a);
    expect(r.score).toBe(1);
    expect(r.extra).toBe(0);
    expect(r.typos).toBeGreaterThan(0);
    expect(classify(decode(t), r.ops, splitWords(a), splitWords(t)).errors).toEqual([]);
  });
  it('the typed word is shown once', () => {
    const units = diff('I run every day.', 'I run everyday');
    expect(units).toEqual([
      { kind: 'ok', targetIndex: 0, target: 'I' },
      { kind: 'ok', targetIndex: 1, target: 'run' },
      { kind: 'typo', targetIndex: 2, target: 'every', answer: 'everyday' },
      { kind: 'ok', targetIndex: 3, target: 'day.' },
    ]);
    expect(typoNote(units).match(/everyday/g)).toHaveLength(1);
  });
  it('only the very same letters, and never two short words', () => {
    expect(score('I run every day.', 'I run everyda')).toBeLessThan(1);
    expect(score('I run every day.', 'I run every')).toBeLessThan(1);
    expect(score('I want to go in to work', 'I want togo in to work')).toBe(1);
    expect(score('Look at me', 'look atme')).toBe(1);
    expect(score('I am up', 'I amu')).toBeLessThan(1);
    expect(score('Is it a no?', 'is it ano')).toBeLessThan(1);
  });
  it('a blank and a lesson gap say the same, one word typed as two included', () => {
    for (const [t, a] of [['want to', 'wantto'], ['every day', 'everyday'], ['well-known', 'wellknown'], ['today', 'to day']]) {
      expect(checkBlank(t, a)).toBe('typo');
      expect(checkTyped(t, a)).toEqual({ correct: true, typo: true, empty: false });
    }
    for (const [t, a] of [['want to', 'want'], ['want to', 'wanto'], ['a no', 'ano'], ['a nice', 'an ice'], ['want to', 'wantto go'], ['want to', 'want need']]) {
      expect(checkBlank(t, a)).toBe('wrong');
      expect(checkTyped(t, a).correct).toBe(false);
    }
    expect(checkTyped('ice cream', 'icecream', true).correct).toBe(false); // a spelling course: the very letters and spaces
  });
  it('an extra word beside it is still extra', () => {
    expect(check('I run every day.', 'I run everyday now').extra).toBe(1);
  });
  it('the checkup keeps the rule its old results were scored by', () => {
    expect(checkup('I run every day.', 'I run everyday')).toBe(50);
  });
});

describe('money and round numbers', () => {
  it.each([
    ['I paid $50 for it.', 'I paid 50 dollars for it'],
    ['I paid $50 for it.', 'I paid fifty dollars for it'],
    ['I paid $50 for it.', 'I paid $50 for it'],
    ['I paid $50 for it.', 'I paid 50 for it'],
    ['I paid $1 for it.', 'I paid one dollar for it'],
    ['It was a $20 bill.', 'it was a twenty dollar bill'],
    ['I paid fifty dollars.', 'I paid $50'],
    ['I paid fifty dollars.', 'I paid 50$'],
    ['It takes a hundred years.', 'it takes 100 years'],
    ['It takes 100 years.', 'it takes a hundred years'],
    ['It takes one hundred years.', 'it takes 100 years'],
    ['I walked a thousand miles.', 'I walked 1000 miles'],
  ])('%s = %s', (t, a) => expect(score(t, a)).toBe(1));
  it.each([
    ['I paid $50 for it.', 'I paid 15 dollars for it'],
    ['I paid $50 for it.', 'I paid 50 euros for it'],
    ['I paid fifty dollars.', 'I paid 50'],
    ['It takes a hundred years.', 'it takes a hunter years'],
    ['It takes a hundred years.', 'it takes one hundred years'],
    ['It takes a hundred years.', 'it takes 200 years'],
    ['I have one cat.', 'I have a cat'],
  ])('%s is not %s', (t, a) => expect(score(t, a)).toBeLessThan(1));
});

describe('numbers and initials typed as they are written', () => {
  it.each([
    ['It costs $1,000.', 'It costs $1,000'],
    ['It costs $1,000.', 'it costs one thousand dollars'],
    ['The coffee is $2.50.', 'The coffee is $2.50'],
    ['I saw 1,000,000 people.', 'I saw 1,000,000 people'],
    ['I saw 1,000,000 people.', 'I saw 1000000 people'],
    ['We left at 7:30.', 'we left at seven thirty'],
    ['We meet at 9 a.m. on Monday.', 'We meet at 9 a.m. on Monday'],
    ['We meet at 9 a.m. on Monday.', 'We meet at 9 am on Monday'],
    ['We meet at 9 a.m. on Monday.', 'We meet at 9 a m on Monday'],
    ['We meet at 9 a.m. on Monday.', 'We meet at 9 a. m. on Monday'],
    ['We meet at 9 am on Monday.', 'We meet at 9 A.M. on Monday'],
    ['I live in the U.S. now.', 'I live in the US now'],
  ])('%s = %s', (t, a) => expect(score(t, a)).toBe(1));
  it.each([
    ['It costs $1,000.', 'It costs $2,000'],
    ['The coffee is $2.50.', 'The coffee is $2.15'],
    ['We meet at 9 a.m. on Monday.', 'We meet at 9 p.m. on Monday'],
    ['We meet at 9 a.m. on Monday.', 'We meet at 9 on Monday'],
  ])('%s is not %s', (t, a) => expect(score(t, a)).toBeLessThan(1));
  it.each([
    ['It costs $2.50 now.', 'it costs two fifty now'],
    ['It costs $2.50 now.', 'it costs two dollars fifty now'],
    ['It costs $2.50 now.', 'it costs two dollars and fifty cents now'],
    ['It costs $2.50 now.', 'it costs 2.50 dollars now'],
    ['It costs $2.50 now.', 'it costs 2.50 now'],
    ['It costs two fifty now.', 'it costs $2.50 now'],
    ['It costs two dollars fifty now.', 'it costs $2.50 now'],
    ['Meet at 10.30 today.', 'meet at ten thirty today'],
    ['Meet at 10.30 today.', 'meet at 10:30 today'],
    ['Meet at 10:30 today.', 'meet at 10.30 today'],
    ['Version 2.5 is out.', 'version two point five is out'],
  ])('a price or a time is said without its dot: %s = %s', (t, a) => {
    expect(score(t, a)).toBe(1);
    expect(checkup(t, a)).toBe(100);
  });
  it.each([
    ['It costs $2.50 now.', 'it costs two fifteen now'],
    ['It costs $2.50 now.', 'it costs two euros fifty now'],
    ['It costs $2.50 now.', 'it costs fifty now'],
    ['Version 2.5 is out.', 'version two five is out'], // "point" is always said here
  ])('but %s is not %s', (t, a) => expect(score(t, a)).toBeLessThan(1));
  it.each([
    ['We open at 7 am.', 'we open at 7am'],
    ['We open at 7am.', 'we open at 7 am'],
    ['We open at 7am.', 'we open at seven am'],
    ['At 10 a.m. sharp.', 'at 10am sharp'],
    ['At 10am sharp.', 'at 10 a.m. sharp'],
    ['At 10p.m. sharp.', 'at 10 pm sharp'],
    ["I've had twelve calls at three a.m. this month.", "I've had twelve calls at 3am this month"],
    ['We open at 7:30 pm.', 'we open at 7:30pm'],
    ['We open at 7.30pm.', 'we open at seven thirty pm'],
    ['We open at 7:30 p.m. today.', 'we open at 7.30pm today'],
  ])('am / pm may stand right after the number: %s = %s', (t, a) => {
    expect(score(t, a)).toBe(1);
    expect(score(a, t)).toBe(1);
  });
  it.each([
    ['We open at 7am.', 'we open at 7pm'],
    ['We open at 7am.', 'we open at 7'],
    ['We open at 7am.', 'we open at 8am'],
    ['We open at 7am.', 'we open at 7 p m'],
    ['We open at 7am.', 'we open at 7 a'],
  ])('%s is not %s', (t, a) => expect(score(t, a)).toBeLessThan(1));
  it.each([
    ['We open at 7am.', 'we open at 7 a m'],
    ['We open at 7 am.', 'we open at 7 a m'],
    ['We open at 10.30pm.', 'we open at 10 30 p m'],
    ['We open at 7:30 PM today.', 'we open at 7:30 P. M. today'],
    ['We open at 10p.m. today.', 'we open at ten p m today'],
    ['We open at 7 a.m.', 'we open at 7 a m'],
  ])('am / pm typed as two letters is the same word: %s = %s', (t, a) => expect(score(t, a)).toBe(1));
  it('initials heard as another word are one wrong word', () => {
    const c = check('I live in the U.S. now.', 'I live in the bus now');
    expect([c.matched, c.total]).toEqual([5, 6]);
  });
});

describe('the text as written is always right, whatever signs stand in it', () => {
  const LINES = [
    ['It works for you & me every day.', 'it works for you and me every day'],
    ['Q & A at noon', 'q and a at noon'],
    ['Only 50 % of them came.', 'only 50 percent of them came'],
    ['About 50 % & 3 more', 'about fifty percent and three more'],
    ['& then he left.', 'and then he left'],
    ['Just you &', 'just you and'],
    ['We paid $50 & tax.', 'we paid 50 dollars and tax'],
    ['We paid tax & $2.50 more.', 'we paid tax and two dollars and fifty cents more'],
    ['He came at 10p.m. & left.', 'he came at 10 pm and left'],
    ['So I left—’cause it was late, and he went—’round the corner.', 'so I left because it was late and he went around the corner'],
  ];
  it.each(LINES)('%s = %s', (t, a) => {
    expect(score(t, t)).toBe(1);
    expect(score(t, a)).toBe(1);
  });
  it('a sign left out is a word left out', () => {
    expect(score('It works for you & me every day.', 'it works for you me every day')).toBeLessThan(1);
    expect(score('Only 50 % of them came.', 'only 50 of them came')).toBeLessThan(1);
  });
  it('any two words and signs side by side', () => {
    const words = ['you', "Mom's", 'I', '$50', '$2.50', '1,000', '7:30', '10.30', '7am', '10p.m.', '50%', '#5', '5th', '9', 'a.m.', 'U.S.', 'R&D', 'well-known', "goin'", "’round", '’cause', '"hi"', '“Hi!”', 'cause', "'em", '1½', 'naïve'];
    const between = [' ', ' & ', ' &', '& ', '&', ' % ', '% ', ' %', ' $ ', ' # ', ' - ', ' – ', '—', ' … ', '…', '... ', ' . . . ', '-', '/', ', ', ' " ', " ' ", ' “', '” ', ' % & ', ' & % ', ' — & ', ' ＆ ', ' ℃ ', ' + ', '@'];
    const heads = ['', '& ', '% ', '- ', '… ', '"', '# ', '&'];
    const wrong: string[] = [];
    for (const a of words) {
      for (const b of words) {
        const lines = [...between.map((s) => `${a}${s}${b} is it`), ...heads.map((h) => `${h}${a} ${b}`), `it is ${a} ${b} &`, `it is ${a} ${b} %`];
        for (const t of lines) {
          const d = decode(t);
          const target = targetTokens(d, t);
          if (align(target, splitWords(t)).score !== 1 || target.length !== d.tokens.length) wrong.push(t);
        }
      }
    }
    expect(wrong).toEqual([]);
  }, 60000);
});
