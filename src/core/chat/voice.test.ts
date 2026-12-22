// Voice messages (docs/chat.md §15): which messages may be one, the flag in a model's answer (there, absent, malformed, cut
// anywhere), what the voice says, and the reveal rule; the flag in the thread and through a merge.
import { describe, expect, it } from 'vitest';
import { CHAT_SCHEMA, chatSchema, chatSystem, sanitizeChatTurn, splitTurn, streamedReply, type ChatContext } from './prompt';
import { mergeChatThreads, parseThreads, threadOf, withMessages, withVoiceOpened } from './threads';
import type { ChatMsg } from './types';
import { hearsFrom, listenOutcome, mayBeVoice, offerVoice, spokenText, streamedVoice, textMeansOpened, VOICE_MAX, VOICE_RATE, voiceLines, voiceView } from './voice';

const T = 1_800_000_000_000;
const them = (over: Partial<ChatMsg> = {}): ChatMsg => ({ id: 'them-1', at: T, from: 'them', text: 'Hey', mood: 'happy', ...over });
const me = (text: string, over: Partial<ChatMsg> = {}): ChatMsg => ({ id: 'me-1', at: T + 1000, from: 'me', text, ...over });
const chat = [them(), me('hi')];

describe('which messages may be a voice message', () => {
  it('an everyday message in a chat under way may; a first message, one after a voice message may not', () => {
    expect(mayBeVoice('I had noodles for lunch', chat)).toBe(true);
    expect(mayBeVoice('how was your day?', chat)).toBe(true);
    expect(mayBeVoice('I had noodles for lunch', [])).toBe(false);
    expect(mayBeVoice('I had noodles for lunch', [me('hi')])).toBe(false);
    expect(mayBeVoice('nice weather today', [them(), me('hi'), them({ id: 'them-2', voice: { open: 0 } })])).toBe(false);
    // (their last message was a text again)
    expect(mayBeVoice('nice weather today', [them({ voice: { open: 0 } }), me('hi'), them({ id: 'them-2' })])).toBe(true);
  });

  it('not when the learner did not catch something, or asks what something means', () => {
    for (const t of ['what does "swamped" mean?', 'what do you mean', "I don't understand", 'i dont get it', 'sorry?', 'what?', 'huh', 'what did you say', 'can you say that again', 'pardon', 'how do you spell it', 'come again?', "what's the meaning of that word", 'Em ăn cơm chưa']) {
      expect(mayBeVoice(t, chat), t).toBe(false);
    }
  });

  it('not a photo asked for, a goodbye, something heavy, or a person who is cross', () => {
    for (const t of ['send me a photo', 'can I see a selfie?', 'good night', 'ok thanks', 'my grandma died', 'I want to kill myself']) expect(mayBeVoice(t, chat), t).toBe(false);
    expect(mayBeVoice('hello', chat, { mood: 'angry', strength: 2 })).toBe(false);
    expect(mayBeVoice('hello', chat, { mood: 'angry', strength: 1 })).toBe(true);
    expect(mayBeVoice('hello', chat, { mood: 'happy', strength: 3 })).toBe(true);
  });

  it('a learner who cannot listen now is not sent one for a while', () => {
    for (const t of ["I can't listen now", 'text me instead', 'no voice messages please', 'i cannot hear it here', "please don't send voice"]) {
      expect(mayBeVoice(t, chat), t).toBe(false);
      expect(mayBeVoice('I had noodles for lunch', [them(), me(t), them({ id: 'them-2' })]), t).toBe(false);
    }
  });

  it('nothing here can make a sound: said in other words, a "hear" with words between', () => {
    const later = (t: string) => mayBeVoice('I had noodles for lunch', [them(), me(t), them({ id: 'them-2' })]);
    for (const t of [
      "i can't really hear", "I can't hear you", "I can't hear anything here", "I can't quite hear it", "sorry I can\u2019t hear well", "I can't actually listen right now", "I'm not able to listen", 'I have no sound', "there's no sound", 'no sound', 'no audio', 'my speaker is broken', "my speakers don't work", "the sound isn't working", 'my phone is on silent', "I'm on mute", "I don't have headphones",
      "I can't play it", "it won't play", "I can't play your message", "the audio doesn't play", 'just text me', 'text me instead please', 'can you type it?', "don't send voice messages", 'no more voice messages',
    ]) {
      expect(mayBeVoice(t, chat), t).toBe(false);
      expect(later(t), t).toBe(false);
    }
    for (const t of [
      "I can't play tennis today", "I can't play the guitar", "I can't play this week", "I can't play that game", 'this week I can\'t play', "I can't hear that song without crying", "we couldn't play football, it rained", "I can't listen to music at work", "I can't hear my neighbour's dog any more", 'the sound of rain is nice', 'my speaker is great', 'the sound is working again', "text me back when you're home", 'please write to your mom', "I don't mind voice messages", 'she has no idea he has a nice voice', 'I played with no shoes',
    ]) expect(later(t), t).toBe(true);
    expect(mayBeVoice("I can't play tennis today", chat)).toBe(true);
  });

  it('Vietnamese, with or without its marks: they are stuck, so the answer is read', () => {
    for (const t of ['cái này là gì', 'không', 'em yêu anh', 'thì sao', 'à', 'có', 'Ý là', 'CÁI GÌ', 'mùi thơm', 'con mèo của tôi', 'bánh mì', 'cái gì'.normalize('NFD'), 'toi khong hieu', 'ko hieu', 'k hieu gi het', 'chua hieu', 'cai nay la gi', 'nghia la gi', 'noi lai di', 'noi lai', 'la sao', 'em khong biet noi sao', 'tieng viet duoc khong']) expect(mayBeVoice(t, chat), t).toBe(false);
    // every letter, small and capital
    for (const c of 'àáâãèéêìíòóôõùúýăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ') for (const x of [c, c.toUpperCase()]) expect(mayBeVoice(`b${x}t`, chat), x).toBe(false);
    // English words that keep their accent, names, words that only look close
    for (const t of ['I am at the café', "my fiancé's résumé is long", 'we had a crème brûlée, what a cliché', 'my friend Hieu is here', 'I love LA', 'the lake is nice', 'I had a taco for lunch']) expect(mayBeVoice(t, chat), t).toBe(true);
  });

  it('the rate is the dice of the code', () => {
    expect(offerVoice('nice day', chat, undefined, () => VOICE_RATE - 0.01)).toBe(true);
    expect(offerVoice('nice day', chat, undefined, () => VOICE_RATE)).toBe(false);
    expect(offerVoice('nice day', [], undefined, () => 0)).toBe(false);
  });
});

const ctx = (over: Partial<ChatContext> = {}): ChatContext => ({ who: 'park', name: 'Lily', persona: 'Lily.', player: { name: 'Nam', gender: 'male' }, hearts: 9, relation: 'dating', kids: [], known: [], remembers: [], recent: [], when: 'Saturday evening', ...over });

describe('the prompt and the shape', () => {
  it('nothing about voice on a turn that is not picked: the prompt and the schema are the ones without it', () => {
    expect(chatSchema(false)).toBe(CHAT_SCHEMA);
    expect(Object.keys(CHAT_SCHEMA.properties)).not.toContain('voice');
    expect(chatSystem(ctx())).not.toMatch(/voice message|"voice"/i);
  });

  it('on a picked turn the flag comes before the reply, every key required, and the last lines ask for speech', () => {
    const s = chatSchema(true);
    expect(Object.keys(s.properties).slice(0, 3)).toEqual(['reaction', 'voice', 'reply']);
    expect(s.required).toEqual(Object.keys(s.properties));
    const p = chatSystem(ctx({ voice: true }));
    expect(p.indexOf('"voice": true or false')).toBeLessThan(p.indexOf('"reply": your text message'));
    expect(p.slice(-1200)).toContain('VOICE MESSAGE');
    expect(p).toMatch(/gonna/);
    // (writing first: no voice)
    expect(chatSystem(ctx({ voice: true }), { since: 'today', recent: [] })).not.toMatch(/voice message/i);
  });

  it('they are told about their last voice message only while its words are not shown, and told not to nag', () => {
    const w = [me('hi'), them({ at: T + 2000, text: "I'm gonna be late", voice: { open: 0 } })];
    const p = chatSystem(ctx({ window: w }));
    expect(p).toContain('"I\'m gonna be late"');
    expect(p).toMatch(/never ask whether they (have )?listened/i);
    expect(voiceLines([me('hi'), them({ voice: { open: T + 3000 } })], 'Nam')).toEqual([]);
    expect(voiceLines([them({ voice: { open: 0 } }), me('ok'), them({ id: 'them-2' })], 'Nam')).toEqual([]);
    expect(voiceLines([], 'Nam')).toEqual([]);
  });
});

describe('the flag in an answer', () => {
  const j = (o: object) => JSON.stringify({ reaction: 'none', voice: true, reply: "I'm gonna be a bit late.", mood: 'happy', ...o });
  const read = (text: string, offered = true, photos = false) => {
    const { reply, tail, reaction, voice } = splitTurn(text);
    return sanitizeChatTurn({ ...(tail ?? {}), reaction, voice, reply }, 'how is it going', [], { wordless: 'react', closing: null, photos, voice: offered });
  };

  it('there, absent, malformed', () => {
    expect(read(j({}))).toMatchObject({ voice: true, reply: "I'm gonna be a bit late." });
    expect(read(j({ voice: false }))?.voice).toBeUndefined();
    expect(read(j({ voice: undefined }))?.voice).toBeUndefined();
    for (const v of ['true', 'yes', 'TRUE']) expect(read(j({ voice: v }))?.voice, v).toBe(true);
    for (const v of ['maybe', '', null, 1, {}, []]) expect(read(j({ voice: v }))?.voice, String(v)).toBeUndefined();
    // broken off after the reply: the flag is still read
    expect(read('{"reaction":"none","voice":true,"reply":"On my way.","mood":"ha')).toMatchObject({ voice: true, reply: 'On my way.' });
  });

  it('means nothing where it was not asked for, with a photo, without words, or on a long answer', () => {
    expect(read(j({}), false)?.voice).toBeUndefined();
    expect(read(j({ photo: 'selfie at the shop' }), true, true)?.voice).toBeUndefined();
    expect(read(j({ photo: 'selfie at the shop' }), true, false)?.voice).toBe(true);
    expect(read(j({ reply: '', reaction: 'heart' }))).toMatchObject({ reply: '', reaction: 'heart' });
    expect(read(j({ reply: '', reaction: 'heart' }))?.voice).toBeUndefined();
    expect(read(j({ reply: 'long '.repeat(VOICE_MAX / 4) }))?.voice).toBeUndefined();
  });

  it('a photo written as a line of the message: a text, its lines kept for ./prompt pullPhotoLine; the voice never reads it out', () => {
    expect(read(j({ reply: 'Hey look\nPhoto: me at the beach', photo: '' }), true, true)).toMatchObject({ reply: 'Hey look\nPhoto: me at the beach' });
    for (const reply of ['Hey look\nPhoto: me at the beach', 'Hey look\n[selfie at the beach]', 'Hey look. Photo: me at the beach', '📸 Photo: me at the beach', 'Photo: me at the beach']) for (const photos of [true, false]) expect(read(j({ reply, photo: '' }), true, photos)?.voice, reply).toBeUndefined();
    expect(read(j({ reply: 'I took a photo of the lake for you.' }))?.voice).toBe(true);
  });

  it('is one message whatever its lines, without the emoji and stage directions nobody can say', () => {
    expect(read(j({ reply: "I'm gonna be late 😅\nsave me a seat" }))?.reply).toBe("I'm gonna be late save me a seat");
    for (const t of ['[voice message] Hey you', '(Voice note, 0:07) Hey you', '🎤 Hey you', '*voice message*: Hey you', 'Voice message: Hey you']) expect(read(j({ reply: t }))?.reply, t).toBe('Hey you');
    // only an emoji: nothing to say, so it comes as it is
    expect(read(j({ reply: '🥐🥐' }))).toMatchObject({ reply: '🥐🥐' });
    expect(read(j({ reply: '🥐🥐' }))?.voice).toBeUndefined();
  });

  it('is known in the stream only once it is whole; never a wrong "no" or a word of it as text', () => {
    const text = j({});
    const seen = Array.from({ length: text.length + 1 }, (_, i) => streamedVoice(text.slice(0, i)));
    const first = seen.findIndex((v) => v !== null);
    expect(seen.slice(0, first).every((v) => v === null)).toBe(true);
    expect(seen.slice(first).every((v) => v === true)).toBe(true);
    // before the reply begins
    expect(streamedReply(text.slice(0, first))).toBe('');
    expect(streamedVoice('{"reaction":"none","voice":fal')).toBeNull();
    expect(streamedVoice('{"reaction":"none","voice":false')).toBe(false);
    expect(streamedVoice('{"reaction":"none","voice":"ye')).toBeNull();
    expect(streamedVoice('{"reaction":"none","voice":"yes"')).toBe(true);
    // words of the reply that look like the flag are not it
    expect(streamedVoice('{"reaction":"none","reply":"the \\"voice\\": true thing')).toBeNull();
    // a free-text answer has it behind the words: not known until the end
    expect(streamedVoice('Hey you\n@@REVIEW@@\n{"mood":"happy"')).toBeNull();
  });

  it('a free-text answer (a server without JSON mode) carries it in its tail, begun without the mark too', () => {
    expect(read('On my way.\n@@REVIEW@@\n{"voice": true, "mood": "happy"}')).toMatchObject({ voice: true, reply: 'On my way.' });
    expect(read('On my way.\n{"voice": true, "mood": "happy"}')).toMatchObject({ voice: true, reply: 'On my way.' });
    expect(streamedReply('On my way.\n{"voice": true')).toBe('On my way.');
  });
});

describe('what the voice says', () => {
  it('the connected spelling, never an emoji', () => {
    expect(spokenText('Tell him I will call him back 😊')).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(spokenText("Tell him I'll call him back.")).toMatch(/tellim/i);
  });
});

describe('the reveal rule', () => {
  const v = them({ voice: { open: 0 } });
  it('no words before a listen, "show" after one, text once shown', () => {
    expect(voiceView(v, { on: true, hears: 'yes', heard: false })).toBe('sound');
    expect(voiceView(v, { on: true, hears: 'yes', heard: true })).toBe('heard');
    expect(voiceView(them({ voice: { open: T } }), { on: true, hears: 'yes', heard: false })).toBe('text');
    expect(voiceView(them(), { on: true, hears: 'yes', heard: false })).toBe('text');
  });

  it('turned off, or nothing here can speak: the message is its text; not known yet: no words flash', () => {
    expect(voiceView(v, { on: false, hears: 'yes', heard: false })).toBe('text');
    expect(voiceView(v, { on: true, hears: 'no', heard: false })).toBe('text');
    expect(voiceView(v, { on: true, hears: 'wait', heard: false })).toBe('sound');
  });

  it('no English voice named yet, whatever else is: wait; none after the wait: no; one that comes late counts', () => {
    const o = { silent: false, ai: false, supported: true, english: 0, waited: false };
    // (a browser that lists its Vietnamese voices first: still waiting for the English ones)
    expect(hearsFrom(o)).toBe('wait');
    expect(hearsFrom({ ...o, waited: true })).toBe('no');
    expect(hearsFrom({ ...o, english: 1, waited: true })).toBe('yes');
    expect(hearsFrom({ ...o, supported: false })).toBe('no');
    expect(hearsFrom({ ...o, supported: false, ai: true })).toBe('yes');
    expect(hearsFrom({ ...o, english: 1, ai: true, silent: true })).toBe('no');
  });

  it('shown as text: opened everywhere when the learner turned them off, never because this device has no voice', () => {
    expect(textMeansOpened(v, { on: false })).toBe(true);
    expect(voiceView(v, { on: true, hears: 'no', heard: false })).toBe('text');
    expect(textMeansOpened(v, { on: true })).toBe(false);
    expect(textMeansOpened(them({ voice: { open: T } }), { on: false })).toBe(false);
    expect(textMeansOpened(them(), { on: false })).toBe(false);
  });

  it('a listen counts when it sounded to its end; silence is no voice; another playback taking over is neither', () => {
    expect(listenOutcome({ sounded: true, stopped: false, replaced: false })).toBe('heard');
    expect(listenOutcome({ sounded: true, stopped: true, replaced: false })).toBe('cut');
    expect(listenOutcome({ sounded: true, stopped: false, replaced: true })).toBe('cut');
    expect(listenOutcome({ sounded: false, stopped: true, replaced: false })).toBe('cut');
    expect(listenOutcome({ sounded: false, stopped: false, replaced: true })).toBe('cut');
    expect(listenOutcome({ sounded: false, stopped: false, replaced: false })).toBe('silent');
  });
});

describe('in the thread', () => {
  const base = withMessages(parseThreads(null), 'park', [me('hi', { at: T - 5 }), them({ voice: { open: 0 } }), them({ id: 'them-2', at: T + 9 })]);

  it('parses: only on their messages, junk times are "not shown", old threads have none', () => {
    const t = parseThreads({ threads: { park: { msgs: [{ ...me('x'), voice: { open: 0 } }, { ...them(), voice: { open: 'x' } }, { ...them({ id: 'them-2' }), voice: 7 }, them({ id: 'them-3' })] } } });
    expect(Object.fromEntries(threadOf(t, 'park').msgs.map((m) => [m.id, m.voice]))).toEqual({ 'me-1': undefined, 'them-1': { open: 0 }, 'them-2': undefined, 'them-3': undefined });
  });

  it('shown once, for good: the first time stays, a text is not touched', () => {
    const a = withVoiceOpened(base, 'park', ['them-1'], T + 50);
    expect(threadOf(a, 'park').msgs.find((m) => m.id === 'them-1')?.voice).toEqual({ open: T + 50 });
    expect(withVoiceOpened(a, 'park', ['them-1'], T + 90)).toBe(a);
    expect(withVoiceOpened(base, 'park', ['them-2', 'nope'], T + 50)).toBe(base);
  });

  it('shown on one machine is shown on the other, whichever merges; the earlier time wins; an old build that drops the field does not', () => {
    const a = withVoiceOpened(base, 'park', ['them-1'], T + 50);
    const b = withVoiceOpened(base, 'park', ['them-1'], T + 70);
    const old = withMessages(parseThreads(null), 'park', [them()]);
    const open = (x: typeof a) => threadOf(x, 'park').msgs.find((m) => m.id === 'them-1')?.voice;
    for (const [x, y] of [[a, base], [base, a], [a, b], [b, a], [a, old], [old, a]]) expect(open(mergeChatThreads(x, y))).toEqual({ open: T + 50 });
    expect(open(mergeChatThreads(old, base))).toEqual({ open: 0 });
  });
});
