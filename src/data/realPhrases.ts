// Typical phrases to look up on YouGlish, per sound change, for Hôm nay's daily real-speech suggestion
// (src/core/realListen.ts). Everyday phrases of 2–4 words, where YouGlish has many videos; realListen.test.ts checks
// that the decoder really marks the sound change in each one. Phrases only: never a video id, a link or a transcript
// (the learner hears whatever YouGlish finds, so how strongly a speaker reduces it is not promised).
import type { Phenomenon } from '../core/types';

export const REAL_PHRASES: Readonly<Record<Phenomenon, readonly string[]>> = {
  linking: ['pick it up', 'check it out', 'think about it', 'turn it on', 'as soon as', 'an hour ago'],
  elision: ['last night', 'next week', 'most people', 'must be', 'last time', 'best friend'],
  assimilation: ['meet you', 'told you', 'need you', 'miss you', 'let you', 'this year'],
  'weak-form': ['as good as', 'cup of tea', 'one of them', 'at the end', 'for a while', 'some of the'],
  'flap-t': ['a little bit', 'what about', 'get it', 'put it on', 'not at all', 'better than'],
  reduction: ['going to be', 'want to go', 'got to go', 'kind of', 'let me know', 'give me a'],
  'h-dropping': ['tell him', 'give him', 'ask her', 'let him', 'make her', 'call him'],
  contraction: ["I've been", "I'd like", "you'll be", "we've got", "they've been", "he'd be"],
};
