// The chat behaves the same on every provider (owner, 2026-12-07: "cái chat phải giống ở tất cả provider chứ ko phải
// thằng này thế này thằng kia lại khác"). One chat turn (stream, memory, summary, then its review) goes through each adapter, its
// answers streamed in that provider's own wire format (Gemini SSE, OpenAI / OpenRouter / openai-compatible chat
// completions SSE, Anthropic messages SSE) by a mocked fetch: the same system prompts are sent, the same outcome is
// stored, and the same happens to a fenced answer, a broken review and a stream cut midway. Fake keys only.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANTHROPIC_KEY, GEMINI_KEY, OPENAI_KEY, OPENROUTER_KEY, stubStorage, type FetchCall } from '../ai/aiTestUtils';
import { mockChat } from './chatTestUtils';
import type { ProviderKind } from '../ai/types';
import type { ChatContext } from './prompt';

const KINDS: readonly ProviderKind[] = ['gemini', 'openai', 'anthropic', 'openrouter', 'openai-compatible'];

const ctx: ChatContext = {
  who: 'park',
  name: 'Lily',
  persona: 'Lily, a designer with a dog called Pip.',
  player: { name: 'Nam', gender: 'male' },
  hearts: 9,
  relation: 'dating',
  kids: [],
  known: [],
  remembers: [],
  recent: [],
  when: 'Saturday evening',
};

const REPLY = "Aww, good luck on Friday! You'll do great, I just know it.";
const TAIL = {
  mood: 'happy',
  memory: { notes: [{ kind: 'thread', text: 'exam on Friday, ask how it went', weight: 3 }], summary: 'Nam has an exam on Friday and feels nervous.' },
};
const REVIEW = { fixed: 'I have an exam on Friday, so nervous.', mistakes: [{ wrong: 'have exam', right: 'have an exam', cat: 'article', kind: 'error', why: 'Cần "an" trước exam.' }] };
const WHOLE = `${REPLY}\n@@REVIEW@@\n${JSON.stringify(TAIL)}`;
const TEXT = 'I have exam on Friday, so nervous';

/** Text in small pieces, as a stream gives it. */
const pieces = (s: string, n = 9) => Array.from({ length: Math.ceil(s.length / n) }, (_, i) => s.slice(i * n, i * n + n));

/** The answer as one provider streams it; `cut`: the connection drops before the end (no end signal). */
function wire(kind: ProviderKind, text: string, cut = false): Response {
  const parts = pieces(text);
  const sent = cut ? parts.slice(0, Math.max(1, parts.length - 3)) : parts;
  let body = '';
  const ev = (data: unknown, event?: string) => (body += `${event ? `event: ${event}\n` : ''}data: ${typeof data === 'string' ? data : JSON.stringify(data)}\n\n`);
  if (kind === 'gemini') {
    sent.forEach((p, i) => ev({ candidates: [{ content: { role: 'model', parts: [{ text: p }] }, ...(!cut && i === sent.length - 1 ? { finishReason: 'STOP' } : {}) }], ...(!cut && i === sent.length - 1 ? { usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 5 } } : {}) }));
  } else if (kind === 'anthropic') {
    ev({ type: 'message_start', message: { model: 'claude-x', usage: { input_tokens: 10, output_tokens: 1 } } }, 'message_start');
    ev({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } }, 'content_block_start');
    for (const p of sent) ev({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: p } }, 'content_block_delta');
    if (!cut) {
      ev({ type: 'content_block_stop', index: 0 }, 'content_block_stop');
      ev({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 5 } }, 'message_delta');
      ev({ type: 'message_stop' }, 'message_stop');
    }
  } else {
    ev({ model: 'm', choices: [{ index: 0, delta: { role: 'assistant', content: '' } }] });
    sent.forEach((p, i) => ev({ choices: [{ index: 0, delta: { content: p }, ...(!cut && i === sent.length - 1 ? { finish_reason: 'stop' } : {}) }] }));
    if (!cut) {
      if (kind !== 'openai-compatible') ev({ choices: [], usage: { prompt_tokens: 10, completion_tokens: 5 } });
      ev('[DONE]');
    }
  }
  return new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } });
}

async function load(kind: ProviderKind) {
  vi.resetModules();
  const config = await import('../ai/config');
  const keys: Record<ProviderKind, string> = { gemini: GEMINI_KEY, openai: OPENAI_KEY, anthropic: ANTHROPIC_KEY, openrouter: OPENROUTER_KEY, 'openai-compatible': '' };
  const p = config.createProviderConfig(kind, { id: kind, apiKey: keys[kind], ...(kind === 'openai-compatible' ? { model: 'llama', baseUrl: 'http://localhost:11434/v1' } : {}) });
  config.saveAiConfig({ v: 1, providers: [p], defaultTextProvider: kind, defaultTtsProvider: kind });
  return { send: await import('./send'), store: await import('./store') };
}

/** What one send left in the stores, comparable across providers (ids and times left out). */
async function turn(kind: ProviderKind, answer: string, cut = false, found = JSON.stringify(REVIEW)) {
  stubStorage(); // a fresh learner for every turn
  const { send, store } = await load(kind);
  const { turns: calls, reviews } = mockChat(() => wire(kind, answer, cut), () => wire(kind, found));
  const shown: string[] = [];
  let error: string | null = null;
  try {
    await (await send.sendChatMessage(ctx, TEXT, { onReply: (s) => shown.push(s) })).reviewed;
  } catch (e) {
    error = (e as { code?: string }).code ?? 'error';
  }
  const msgs = store.loadChatThreads().threads.park?.msgs ?? [];
  const mem = store.loadChatMemory().people.park;
  return {
    calls,
    reviews,
    shown: shown[shown.length - 1] ?? '',
    outcome: {
      error,
      them: msgs.find((m) => m.from === 'them')?.text ?? null,
      mood: msgs.find((m) => m.from === 'them')?.mood ?? null,
      review: msgs.find((m) => m.from === 'me')?.review ?? null,
      notes: store.loadWritingNotes().notes.map((n) => n.mistakes.map((m) => m.right)),
      memory: mem ? mem.notes.map((n) => `${n.kind}:${n.weight}:${n.text}`) : [],
      summary: mem?.summary?.text ?? null,
    },
  };
}

/** The system prompt as each wire format carries it. */
function systemOf(kind: ProviderKind, call: FetchCall): string {
  const b = call.body as Record<string, unknown>;
  if (kind === 'gemini') return ((b.systemInstruction as { parts: { text: string }[] }).parts[0].text);
  if (kind === 'anthropic') return b.system as string;
  return ((b.messages as { role: string; content: string }[]).find((m) => m.role === 'system')?.content ?? '');
}

beforeEach(() => {
  stubStorage();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('the same chat on every provider', () => {
  it("the answer is one JSON in the provider's own JSON mode: the reply streamed alone, the same stored turn", async () => {
    const json = JSON.stringify({ reply: REPLY, ...TAIL, memory: { ...TAIL.memory, notes: TAIL.memory.notes.map((n) => ({ ref: '', ...n })) }, photo: '' });
    const plainResult = (await turn('gemini', WHOLE)).outcome;
    for (const kind of KINDS) {
      stubStorage();
      const { send } = await load(kind);
      const { turns: calls } = mockChat(() => wire(kind, json), () => wire(kind, JSON.stringify(REVIEW)));
      const shown: string[] = [];
      await (await send.sendChatMessage(ctx, TEXT, { onReply: (t) => shown.push(t) })).reviewed;
      expect(calls, kind).toHaveLength(1);
      for (const t of shown) expect(REPLY.startsWith(t), `${kind}: ${t}`).toBe(true);
      expect(shown[shown.length - 1], kind).toBe(REPLY);
      const b = calls[0].body as Record<string, unknown>;
      const asked = kind === 'gemini' ? (b.generationConfig as Record<string, unknown>).responseJsonSchema : kind === 'anthropic' ? (b.output_config as Record<string, unknown>).format : b.response_format;
      expect(asked, kind).toBeTruthy();
      expect((await turn(kind, json)).outcome, kind).toEqual(plainResult);
    }
  }, 30_000);

  it('one request for the answer and one for the review, the same system prompts, the same stored turn (reply, mood, review, writing note, memory, summary)', async () => {
    const results = [];
    for (const kind of KINDS) results.push({ kind, ...(await turn(kind, WHOLE)) });
    for (const r of results) {
      expect(r.calls, r.kind).toHaveLength(1);
      expect(r.reviews, r.kind).toHaveLength(1);
      expect(r.shown, r.kind).toBe(REPLY);
    }
    const first = results[0];
    expect(first.outcome).toEqual({
      error: null,
      them: REPLY,
      mood: 'happy',
      review: REVIEW,
      notes: [['have an exam']],
      memory: ['thread:3:exam on Friday, ask how it went'],
      summary: 'Nam has an exam on Friday and feels nervous.',
    });
    const system = systemOf(first.kind, first.calls[0]);
    for (const r of results.slice(1)) {
      expect(r.outcome, r.kind).toEqual(first.outcome);
      expect(systemOf(r.kind, r.calls[0]), r.kind).toBe(system);
      expect(systemOf(r.kind, r.reviews[0]), r.kind).toBe(systemOf(first.kind, first.reviews[0]));
    }
  });

  it('an answer wrapped in fences, a bolded mark and a fenced JSON lands on the same result everywhere', async () => {
    const fenced = `\`\`\`\n${REPLY}\n**@@REVIEW@@**\n\`\`\`json\n${JSON.stringify(TAIL)}\n\`\`\`\n\`\`\``;
    const plainResult = (await turn('gemini', WHOLE)).outcome;
    for (const kind of KINDS) expect((await turn(kind, fenced)).outcome, kind).toEqual(plainResult);
  });

  it('the JSON begun without the mark is still found; a reply with nothing after it keeps the reply, and its review is asked for all the same', async () => {
    const plainResult = (await turn('gemini', WHOLE)).outcome;
    for (const kind of KINDS) {
      expect((await turn(kind, `${REPLY}\n${JSON.stringify(TAIL)}`)).outcome, kind).toEqual(plainResult);
      const bare = (await turn(kind, REPLY)).outcome;
      expect(bare, kind).toEqual({ error: null, them: REPLY, mood: 'neutral', review: REVIEW, notes: [['have an exam']], memory: [], summary: null });
    }
  });

  it('a fenced review is read; a broken one leaves the turn without a review, on every provider', async () => {
    const plainResult = (await turn('gemini', WHOLE)).outcome;
    for (const kind of KINDS) {
      expect((await turn(kind, WHOLE, false, `Here it is:\n\`\`\`json\n${JSON.stringify(REVIEW)}\n\`\`\``)).outcome, kind).toEqual(plainResult);
      expect((await turn(kind, WHOLE, false, '{"fixed": "I have an ex')).outcome, kind).toEqual({ ...plainResult, review: null, notes: [] });
    }
  });

  it('a broken rest: the reply kept, no memory, on every provider', async () => {
    const broken = `${REPLY}\n@@REVIEW@@\n{"mood": "happy", "memory": {"notes": [{"kind": "th`;
    for (const kind of KINDS) {
      const r = await turn(kind, broken);
      expect(r.calls, kind).toHaveLength(1);
      expect(r.outcome, kind).toEqual({ error: null, them: REPLY, mood: 'neutral', review: REVIEW, notes: [['have an exam']], memory: [], summary: null });
    }
  });

  it('a stream cut midway: the same network error, nothing stored, on every provider', async () => {
    for (const kind of KINDS) {
      const r = await turn(kind, WHOLE, true);
      expect(r.calls, kind).toHaveLength(1);
      expect(r.reviews, kind).toHaveLength(0);
      expect(r.outcome, kind).toEqual({ error: 'network', them: null, mood: null, review: null, notes: [], memory: [], summary: null });
    }
  });
});
