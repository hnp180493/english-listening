// The count of AI requests on their way (./running): account sync never reloads the page under one, and one that ended
// badly must not hold the sync back for good.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GEMINI_KEY, hang, json, mockFetch, stubStorage, type Responder } from './aiTestUtils';

const msgs = [{ role: 'user' as const, content: 'Hi' }];
const ok = () => json(200, { candidates: [{ content: { parts: [{ text: 'not json' }] }, finishReason: 'STOP' }] });

async function load(answer: Responder) {
  vi.resetModules();
  const client = await import('./client');
  const config = await import('./config');
  const { aiRunning } = await import('./running');
  config.saveAiConfig({ v: 1, providers: [config.createProviderConfig('gemini', { id: 'g', apiKey: GEMINI_KEY })], defaultTextProvider: 'g', defaultTtsProvider: 'g' });
  const seen: boolean[] = [];
  mockFetch((c, i) => {
    seen.push(aiRunning());
    return answer(c, i);
  });
  const calls = (signal?: AbortSignal): Record<string, () => Promise<unknown>> => ({
    text: () => client.aiText({ messages: msgs, signal }, { retries: 0, timeoutMs: 40 }),
    stream: () => client.aiStream({ messages: msgs, signal }, () => {}, { timeoutMs: 40 }),
    json: () => client.aiJson({ messages: msgs, signal, json: { name: 'x', schema: { type: 'object', properties: {} } } }, { retries: 0, timeoutMs: 40 }),
    image: () => client.aiImage({ prompt: 'a cat', refs: [] }, { timeoutMs: 40, signal }),
  });
  return { calls, aiRunning, seen, config };
}

beforeEach(() => void stubStorage());
afterEach(() => vi.unstubAllGlobals());

it('a request counts while it runs and no longer once it ended: answered, refused, timed out or aborted', async () => {
  const ways: Record<string, Responder> = { answered: ok, refused: () => json(400, {}), 'timed out': hang, aborted: hang };
  for (const [how, answer] of Object.entries(ways)) {
    for (const kind of ['text', 'stream', 'json', 'image']) {
      const { calls, aiRunning, seen } = await load(answer);
      const ctrl = new AbortController();
      const p = calls(ctrl.signal)[kind]().catch(() => undefined);
      expect(aiRunning(), `${kind} ${how}`).toBe(true);
      if (how === 'aborted') ctrl.abort();
      await p;
      expect(aiRunning(), `${kind} ${how}`).toBe(false);
      expect(seen.every(Boolean), `${kind} ${how}`).toBe(true);
    }
  }
});

it('a call that never starts (no provider) counts for nothing', async () => {
  const { calls, aiRunning, config } = await load(ok);
  config.saveAiConfig(config.emptyAiConfig());
  for (const call of Object.values(calls())) await expect(call()).rejects.toMatchObject({ code: 'no-provider' });
  expect(aiRunning()).toBe(false);
});
