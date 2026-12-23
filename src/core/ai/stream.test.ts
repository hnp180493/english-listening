// aiStream: the text arrives piece by piece from each provider's event stream; the same error mapping, key redaction
// and abort as aiText; ONE request (no retry by default, none at all once text has arrived). Fake keys, mocked fetch.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANTHROPIC_KEY, GEMINI_KEY, OPENAI_KEY, OPENROUTER_KEY, hang, json, mockFetch, stubStorage } from './aiTestUtils';
import { takeSseEvents } from './http';
import type { ProviderKind } from './types';

async function load(kind: ProviderKind, extra: Record<string, unknown> = {}) {
  vi.resetModules();
  const client = await import('./client');
  const config = await import('./config');
  const keys: Record<ProviderKind, string> = { gemini: GEMINI_KEY, openai: OPENAI_KEY, anthropic: ANTHROPIC_KEY, openrouter: OPENROUTER_KEY, 'openai-compatible': '' };
  const p = config.createProviderConfig(kind, { id: kind, apiKey: keys[kind], model: kind === 'openai-compatible' ? 'llama' : undefined, ...extra });
  config.saveAiConfig({ v: 1, providers: [p], defaultTextProvider: kind, defaultTtsProvider: kind });
  return client;
}

/** An event stream whose bytes arrive in awkward chunks (split inside events and inside a UTF-8 character). */
function streamOf(text: string, size = 5): Response {
  const bytes = new TextEncoder().encode(text);
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      for (let i = 0; i < bytes.length; i += size) c.enqueue(bytes.slice(i, i + size));
      c.close();
    },
  });
  return new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream; charset=utf-8' } });
}
const sse = (events: unknown[], named?: string[]) => events.map((e, i) => `${named ? `event: ${named[i]}\n` : ''}data: ${typeof e === 'string' ? e : JSON.stringify(e)}\n\n`).join('');
const msgs = [{ role: 'user' as const, content: 'Hi' }];

beforeEach(() => {
  stubStorage();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('takeSseEvents', () => {
  it('splits complete events, keeps the rest, skips comments, joins data lines', () => {
    const got: [string, string][] = [];
    const rest = takeSseEvents(': keep-alive\r\n\r\nevent: a\r\ndata: 1\r\ndata: 2\r\n\r\ndata: 3\n\ndata: 4', (d, e) => got.push([d, e]));
    expect(got).toEqual([
      ['1\n2', 'a'],
      ['3', ''],
    ]);
    expect(rest).toBe('data: 4');
  });
});

describe('aiStream', () => {
  it('Gemini: streamGenerateContent with alt=sse, pieces in order, usage from the last event', async () => {
    const client = await load('gemini');
    const calls = mockFetch(() =>
      streamOf(
        sse([
          { candidates: [{ content: { parts: [{ text: 'Xin chào, ' }] } }] },
          { candidates: [{ content: { parts: [{ text: 'thinking…', thought: true }, { text: 'bạn khỏe không?' }] } }] },
          { candidates: [{ content: { parts: [{ text: '' }] }, finishReason: 'STOP' }], usageMetadata: { promptTokenCount: 4, candidatesTokenCount: 6 }, modelVersion: 'gemini-x' },
        ]),
      ),
    );
    const pieces: string[] = [];
    const r = await client.aiStream({ messages: msgs }, (p) => pieces.push(p));
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toMatch(/models\/[^/]+:streamGenerateContent\?alt=sse$/);
    expect(calls[0].headers['x-goog-api-key']).toBe(GEMINI_KEY);
    expect(pieces).toEqual(['Xin chào, ', 'bạn khỏe không?']);
    expect(r).toMatchObject({ text: 'Xin chào, bạn khỏe không?', model: 'gemini-x', usage: { inputTokens: 4, outputTokens: 6 } });
  });

  it('Gemini: a safety stop mid-stream is a safety error', async () => {
    const client = await load('gemini');
    mockFetch(() => streamOf(sse([{ candidates: [{ content: { parts: [{ text: 'Hm' }] } }] }, { candidates: [{ finishReason: 'SAFETY' }] }])));
    await expect(client.aiStream({ messages: msgs }, () => {})).rejects.toMatchObject({ code: 'safety' });
  });

  it('OpenAI: stream + include_usage, [DONE] ends it, usage from the last chunk', async () => {
    const client = await load('openai');
    const calls = mockFetch(() =>
      streamOf(
        sse([
          { model: 'gpt-x', choices: [{ delta: { role: 'assistant', content: '' } }] },
          { choices: [{ delta: { content: 'Hello' } }] },
          { choices: [{ delta: { content: ' there!' }, finish_reason: 'stop' }] },
          { choices: [], usage: { prompt_tokens: 7, completion_tokens: 3 } },
          '[DONE]',
        ]),
      ),
    );
    const pieces: string[] = [];
    const r = await client.aiStream({ messages: msgs, system: 'Be nice.' }, (p) => pieces.push(p));
    const body = calls[0].body as Record<string, unknown>;
    expect(calls[0].url).toMatch(/\/chat\/completions$/);
    expect(body.stream).toBe(true);
    expect(body.stream_options).toEqual({ include_usage: true });
    expect(calls[0].headers.authorization).toBe(`Bearer ${OPENAI_KEY}`);
    expect(pieces).toEqual(['Hello', ' there!']);
    expect(r).toMatchObject({ text: 'Hello there!', model: 'gpt-x', usage: { inputTokens: 7, outputTokens: 3 } });
  });

  it('OpenRouter: keep-alive comments skipped; an error chunk mid-stream is mapped', async () => {
    const client = await load('openrouter');
    mockFetch(() => streamOf(': OPENROUTER PROCESSING\n\n' + sse([{ choices: [{ delta: { content: 'Hi' } }] }, { error: { code: 502, message: 'Provider returned error' } }])));
    await expect(client.aiStream({ messages: msgs }, () => {})).rejects.toMatchObject({ code: 'server', retryable: false });
  });

  it('openai-compatible: a local server that ignores stream answers whole; no stream_options sent', async () => {
    const client = await load('openai-compatible', { baseUrl: 'http://localhost:11434/v1' });
    const calls = mockFetch(() => json(200, { choices: [{ message: { content: 'Whole answer' }, finish_reason: 'stop' }] }));
    const pieces: string[] = [];
    const r = await client.aiStream({ messages: msgs }, (p) => pieces.push(p));
    expect((calls[0].body as Record<string, unknown>).stream_options).toBeUndefined();
    expect(calls[0].url).toBe('http://localhost:11434/v1/chat/completions');
    expect(pieces).toEqual(['Whole answer']);
    expect(r.text).toBe('Whole answer');
  });

  it("a local server's short key is hidden in an error event, never cut out of the model's own words or numbers", async () => {
    for (const apiKey of ['test', '1234']) {
      const client = await load('openai-compatible', { baseUrl: 'http://localhost:1234/v1', apiKey });
      const chunk = (content: string) => ({ created: 1766123456, choices: [{ delta: { content } }] });
      mockFetch(() => streamOf(sse([chunk('I have a test '), chunk('today at 1234 Main.'), '[DONE]'])));
      expect((await client.aiStream({ messages: msgs }, () => {})).text).toBe('I have a test today at 1234 Main.');
      for (const events of [
        sse([{ error: { code: 400, message: `bad token ${apiKey}` } }]),
        sse([{ choices: [{ error: { code: 400, message: `bad token ${apiKey}` } }] }]),
        sse([{ error: { code: 400, message: `bad token ${apiKey}` } }], ['error']),
      ]) {
        mockFetch(() => streamOf(events));
        const e = (await client.aiStream({ messages: msgs }, () => {}).catch((x: unknown) => x)) as Error & { detail?: string };
        expect(e.detail).toBe('bad token [đã ẩn]');
        expect(e.message).not.toContain(apiKey);
      }
    }
  });

  it('Anthropic: message_start, text deltas, message_delta usage; stream: true sent', async () => {
    const client = await load('anthropic');
    const calls = mockFetch(() =>
      streamOf(
        sse(
          [
            { type: 'message_start', message: { model: 'claude-x', usage: { input_tokens: 9, output_tokens: 1 } } },
            { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
            { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'Chào ' } },
            { type: 'ping' },
            { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'bạn!' } },
            { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 5 } },
            { type: 'message_stop' },
          ],
          ['message_start', 'content_block_start', 'content_block_delta', 'ping', 'content_block_delta', 'message_delta', 'message_stop'],
        ),
      ),
    );
    const pieces: string[] = [];
    const r = await client.aiStream({ messages: msgs }, (p) => pieces.push(p));
    expect((calls[0].body as Record<string, unknown>).stream).toBe(true);
    expect(calls[0].headers['x-api-key']).toBe(ANTHROPIC_KEY);
    expect(pieces).toEqual(['Chào ', 'bạn!']);
    expect(r).toMatchObject({ text: 'Chào bạn!', model: 'claude-x', usage: { inputTokens: 9, outputTokens: 5 } });
  });

  it('Anthropic: an overloaded error event is a server error', async () => {
    const client = await load('anthropic');
    mockFetch(() => streamOf(sse([{ type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } }], ['error'])));
    await expect(client.aiStream({ messages: msgs }, () => {})).rejects.toMatchObject({ code: 'server' });
  });

  it('a 401 is mapped and never carries the key; a 429 is not retried (one request)', async () => {
    const client = await load('openai');
    let calls = mockFetch(() => json(401, { error: { message: `Incorrect API key provided: ${OPENAI_KEY}`, code: 'invalid_api_key' } }));
    const e = (await client.aiStream({ messages: msgs }, () => {}).catch((x: unknown) => x)) as Error & { code: string };
    expect(e.code).toBe('bad-key');
    expect(JSON.stringify({ ...e, m: e.message })).not.toContain(OPENAI_KEY);
    calls = mockFetch(() => json(429, { error: { message: 'Rate limit reached' } }));
    await expect(client.aiStream({ messages: msgs }, () => {})).rejects.toMatchObject({ code: 'rate-limit' });
    expect(calls).toHaveLength(1);
  });

  it('aborting stops the stream with "aborted"', async () => {
    const client = await load('gemini');
    mockFetch(hang);
    const ctrl = new AbortController();
    const p = client.aiStream({ messages: msgs, signal: ctrl.signal }, () => {});
    ctrl.abort();
    await expect(p).rejects.toMatchObject({ code: 'aborted' });
  });

  it('no first piece within timeoutMs: a timeout', async () => {
    const client = await load('gemini');
    mockFetch(hang);
    await expect(client.aiStream({ messages: msgs }, () => {}, { timeoutMs: 30 })).rejects.toMatchObject({ code: 'timeout' });
  });
});
