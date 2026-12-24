// The two prompts of a plain message, word for word: what "Tình huống" (./task) and the old mistakes (./returning) add must be nothing
// at all without them. ./golden/prompts.txt was written by main's own code at c6085442, before either was in these files; a
// change of the prompts themselves is meant to change it (vitest -u), and to be read there.
import { expect, it } from 'vitest';
import { CHAT_SCHEMA, chatSchema, chatSystem, type ChatContext } from './prompt';
import { REVIEW_SCHEMA, reviewMessages, reviewSystem, type ReviewAsk } from './reviewPrompt';

const ctx: ChatContext = {
  who: 'park',
  name: 'Lily',
  persona: 'You are Lily. You sell flowers in the park.',
  player: { name: 'Nam', gender: 'male' },
  hearts: 4,
  relation: 'dating',
  kids: [],
  known: ['Lily thích hoa cúc'],
  people: ['Emma (quán cà phê)'],
  remembers: ['Nam hay đi làm trễ'],
  recent: ['they went on their second date'],
  when: 'Saturday evening',
  style: {
    kind: 'the slow one',
    shape: 'one text.',
    looks: 'full stops.',
    emoji: 'none.',
    words: '"well".',
    manner: 'you wait before you answer.',
    swears: 'mild',
    swearing: 'A "damn".',
    upset: 'one word.',
    samples: ['Well. / Perhaps.'],
    aloud: 'low.',
  },
  memory: { notes: [{ ref: '#1', kind: 'fact', text: 'works late', ago: '2 game days ago' }], summary: 'They talk about work.' },
};
const face: ChatContext = { ...ctx, who: 'tess', name: 'Tess', persona: 'You are Tess. You run a coffee cart.', relation: 'none', medium: 'face', place: 'at your coffee cart' };
const feeling: ChatContext['feeling'] = { mood: 'angry', strength: 2, because: 'Nam forgot their date', temper: 'fiery', mend: true };
const ask: ReviewAsk = { you: 'Nam', name: 'Lily', text: 'I go home late yesterday', before: [{ id: 'm-1', at: 1, from: 'them', text: 'How was work?' }], rejected: [] };

it('without a task and an old mistake both requests are what they were', async () => {
  const parts = {
    'texting: the answer': chatSystem(ctx),
    'face to face: the answer': chatSystem(face),
    'texting, cross: the answer': chatSystem({ ...ctx, feeling }),
    'texting, a goodbye: the answer': chatSystem({ ...ctx, ending: { wordless: 'react', closing: 'bye' } }),
    'face to face, cross: the answer': chatSystem({ ...face, feeling }),
    'face to face, a goodbye: the answer': chatSystem({ ...face, ending: { wordless: 'no', closing: 'bye' } }),
    'texting: the review': reviewSystem(ask),
    'texting: the review, its messages': JSON.stringify(reviewMessages(ask), null, 1),
    'face to face: the review': reviewSystem({ ...ask, name: 'Tess', face: true }),
    'the shapes': JSON.stringify([CHAT_SCHEMA, chatSchema(true), REVIEW_SCHEMA], null, 1),
  };
  await expect(Object.entries(parts).map(([k, v]) => `===== ${k} =====\n${v}\n`).join('\n')).toMatchFileSnapshot('./golden/prompts.txt');
});
