import { afterEach, describe, expect, it, vi } from 'vitest';
import { json, mockFetch } from '../aiTestUtils';
import { createProviderConfig, sanitizeAiConfig } from '../config';
import { azureChatUrl, azureV1, cleanApiVersion, isAzureUrl } from './azure';
import { openaiCompatibleAdapter } from './openaiCompatible';

const KEY = 'azure-test-key-0000000000000000';
const msgs = [{ role: 'user' as const, content: 'Hi' }];
const azure = (apiVersion?: string) =>
  createProviderConfig('openai-compatible', { id: 'az', apiKey: KEY, baseUrl: 'https://my-res.openai.azure.com', model: 'chat-mini', apiVersion });
const chat = (content: string) => json(200, { choices: [{ index: 0, message: { role: 'assistant', content }, finish_reason: 'stop' }] });

describe('Azure endpoints', () => {
  it('knows Azure hosts, https only', () => {
    expect(isAzureUrl('https://my-res.openai.azure.com')).toBe(true);
    expect(isAzureUrl('https://my-res.cognitiveservices.azure.com/')).toBe(true);
    expect(isAzureUrl('https://my-proj.services.ai.azure.com')).toBe(true);
    expect(isAzureUrl('http://my-res.openai.azure.com')).toBe(false);
    expect(isAzureUrl('https://openai.azure.com.evil.example')).toBe(false);
    expect(isAzureUrl('http://localhost:11434/v1')).toBe(false);
  });

  it('keeps only v1 or a dated version', () => {
    expect(cleanApiVersion(' 2024-10-21 ')).toBe('2024-10-21');
    expect(cleanApiVersion('2025-04-01-preview')).toBe('2025-04-01-preview');
    expect(cleanApiVersion('V1')).toBe('v1');
    expect(cleanApiVersion('2024&x=1')).toBe('');
    expect(azureV1('')).toBe(true);
    expect(azureV1('2024-10-21')).toBe(false);
  });

  it('builds the v1 URL, or the deployments URL with the api-version, from the origin only', () => {
    expect(azureChatUrl('https://my-res.openai.azure.com/openai/v1', 'chat-mini', '')).toBe('https://my-res.openai.azure.com/openai/v1/chat/completions');
    expect(azureChatUrl('https://my-res.openai.azure.com', 'my dep', '2024-10-21')).toBe(
      'https://my-res.openai.azure.com/openai/deployments/my%20dep/chat/completions?api-version=2024-10-21',
    );
  });

  it('stores the api version only for the OpenAI-compatible kind', () => {
    const c = sanitizeAiConfig({ providers: [{ ...azure('2024-10-21') }, { kind: 'gemini', apiVersion: '2024-10-21' }] });
    expect(c.providers[0].apiVersion).toBe('2024-10-21');
    expect(c.providers[1].apiVersion).toBeUndefined();
    expect(sanitizeAiConfig({ providers: [{ ...azure(), apiVersion: 'junk' }] }).providers[0].apiVersion).toBeUndefined();
  });
});

describe('Azure OpenAI through the OpenAI-compatible adapter', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('v1: the deployment as model, the key in api-key, max_completion_tokens', async () => {
    const calls = mockFetch(() => chat('Hello'));
    const r = await openaiCompatibleAdapter.generateText(azure(), { messages: msgs, maxTokens: 50 });
    expect(r.text).toBe('Hello');
    expect(calls[0].url).toBe('https://my-res.openai.azure.com/openai/v1/chat/completions');
    expect(calls[0].headers['api-key']).toBe(KEY);
    expect(calls[0].headers.authorization).toBeUndefined();
    expect(calls[0].body).toMatchObject({ model: 'chat-mini', max_completion_tokens: 50 });
  });

  it('a dated version goes to the deployment; an old one that knows only max_tokens gets it on the second try', async () => {
    let n = 0;
    const calls = mockFetch(() =>
      n++ === 0 ? json(400, { error: { code: 'unknown_parameter', message: 'Unrecognized request argument supplied: max_completion_tokens' } }) : chat('OK'),
    );
    await openaiCompatibleAdapter.generateText(azure('2023-05-15'), { messages: msgs, maxTokens: 20 });
    expect(calls[0].url).toBe('https://my-res.openai.azure.com/openai/deployments/chat-mini/chat/completions?api-version=2023-05-15');
    expect(calls[1].body).toMatchObject({ max_tokens: 20 });
    expect(calls[1].body).not.toHaveProperty('max_completion_tokens');
  });

  it("maps Azure's content filter to safety", async () => {
    mockFetch(() => json(400, { error: { code: 'content_filter', message: 'The response was filtered' } }));
    await expect(openaiCompatibleAdapter.generateText(azure(), { messages: msgs })).rejects.toMatchObject({ code: 'safety' });
  });

  it('tests with one tiny chat request (no model list) and lists no models', async () => {
    const calls = mockFetch(() => chat('OK'));
    const t = await openaiCompatibleAdapter.testConnection(azure());
    expect(t.ok).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toContain('/chat/completions');
    expect(openaiCompatibleAdapter.capabilities(azure()).listModels).toBe(false);
    expect((await openaiCompatibleAdapter.testConnection({ ...azure(), model: '' })).ok).toBe(false);
  });

  it('the api-key header is a credential: a masked key pasted back is a bad key (nothing sent), an echoed one is hidden', async () => {
    let calls = mockFetch(() => chat('OK'));
    expect(await openaiCompatibleAdapter.testConnection({ ...azure(), apiKey: 'abcd…wxyz' })).toMatchObject({ ok: false, code: 'bad-key' });
    expect(calls).toHaveLength(0);
    calls = mockFetch(() => json(400, { error: { message: `odd key ${KEY}` } }));
    const e = (await openaiCompatibleAdapter.generateText(azure(), { messages: msgs }).catch((x: unknown) => x)) as Error & { detail?: string };
    expect(e.detail).toBe('odd key [đã ẩn]');
  });

  it('a local server is unchanged (Bearer, max_tokens, base + chat/completions)', async () => {
    const calls = mockFetch(() => chat('x'));
    const local = createProviderConfig('openai-compatible', { id: 'l', apiKey: 'k-local-000000', baseUrl: 'http://localhost:1234/v1', model: 'm' });
    await openaiCompatibleAdapter.generateText(local, { messages: msgs, maxTokens: 5 });
    expect(calls[0].url).toBe('http://localhost:1234/v1/chat/completions');
    expect(calls[0].headers.authorization).toBe('Bearer k-local-000000');
    expect(calls[0].body).toMatchObject({ max_tokens: 5 });
  });
});
