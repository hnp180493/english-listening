// A busy model (2026-12-14: gemini-3.6-flash answered 503 "high demand" or hung for minutes while gemini-3.5-flash-lite
// answered at once): one more try on the provider's lighter model, never once text has arrived.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANTHROPIC_KEY, GEMINI_KEY, json, mockFetch, stubStorage } from './aiTestUtils';
import type { ProviderKind } from './types';

async function load(kind: ProviderKind, extra: Record<string, unknown> = {}) {
  vi.resetModules();
  const client = await import('./client');
  const config = await import('./config');
  const p = config.createProviderConfig(kind, { id: kind, apiKey: kind === 'gemini' ? GEMINI_KEY : ANTHROPIC_KEY, ...extra });
  config.saveAiConfig({ v: 1, providers: [p], defaultTextProvider: kind });
  return { client, config, p };
}

const sse = (text: string) =>
  new Response(`data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text }] }, finishReason: 'STOP' }] })}\n\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
const busy = () => json(503, { error: { code: 503, message: 'This model is currently experiencing high demand.', status: 'UNAVAILABLE' } });
const msgs = [{ role: 'user' as const, content: 'Hi' }];

beforeEach(() => {
  stubStorage();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('busyFallback', () => {
  it('a 5xx or a timeout moves to the lighter model; other errors, or the light model itself, do not', async () => {
    const { client, p } = await load('gemini');
    const { AiError } = await import('./errors');
    expect(client.busyFallback(p, new AiError('server', 'x'))?.model).toBe('gemini-3.5-flash-lite');
    expect(client.busyFallback(p, new AiError('timeout', 'x'))?.model).toBe('gemini-3.5-flash-lite');
    expect(client.busyFallback(p, new AiError('rate-limit', 'x'))).toBeNull();
    expect(client.busyFallback(p, new AiError('bad-key', 'x'))).toBeNull();
    expect(client.busyFallback({ ...p, model: 'gemini-3.5-flash-lite' }, new AiError('server', 'x'))).toBeNull();
    const claude = (await load('anthropic')).p;
    expect(client.busyFallback(claude, new AiError('server', 'x'))).toBeNull();
  });
});

describe('a busy Gemini', () => {
  it('aiStream: a 503 before any text, then the answer from the lighter model', async () => {
    const { client } = await load('gemini');
    const calls = mockFetch((_c, i) => (i === 0 ? busy() : sse('Hello there')));
    const got: string[] = [];
    const r = await client.aiStream({ messages: msgs }, (piece) => got.push(piece));
    expect(r.text).toBe('Hello there');
    expect(calls).toHaveLength(2);
    expect(calls[0].url).toContain('models/gemini-3.6-flash:streamGenerateContent');
    expect(calls[1].url).toContain('models/gemini-3.5-flash-lite:streamGenerateContent');
  });

  it('aiText: the same', async () => {
    const { client } = await load('gemini');
    const calls = mockFetch((_c, i) => (i < 1 ? busy() : json(200, { candidates: [{ content: { parts: [{ text: 'Hi!' }] }, finishReason: 'STOP' }] })));
    const r = await client.aiText({ messages: msgs }, { retries: 0 });
    expect(r.text).toBe('Hi!');
    expect(calls[calls.length - 1].url).toContain('models/gemini-3.5-flash-lite:generateContent');
  });

  it('a busy lighter model too: the error stands (two requests, no more)', async () => {
    const { client } = await load('gemini');
    const calls = mockFetch(() => busy());
    await expect(client.aiStream({ messages: msgs }, () => {})).rejects.toMatchObject({ code: 'server' });
    expect(calls).toHaveLength(2);
  });
});
