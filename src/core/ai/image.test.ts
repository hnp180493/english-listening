// Pictures from the AI layer (Nhắn tin's photos, docs/chat.md §11): which providers make them, what each is sent,
// where the picture comes back.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ANTHROPIC_KEY, GEMINI_KEY, json, mockFetch, OPENAI_KEY, OPENROUTER_KEY, sequence } from './aiTestUtils';
import { createProviderConfig } from './config';
import { blobFromBase64, parseDataUrl } from './providers/common';
import { buildGeminiImageBody, geminiAdapter } from './providers/gemini';
import { buildImageCall, imageOfResponse, openaiAdapter, openrouterAdapter } from './providers/openaiCompatible';
import { capabilitiesOf } from './registry';

const PNG = 'iVBORw0KGgo='; // a few bytes are enough here
const REF = { data: 'UklGRg==', mime: 'image/webp' };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('who makes pictures', () => {
  it('Gemini, OpenAI and OpenRouter do; Claude and a local OpenAI-compatible server do not', () => {
    expect(capabilitiesOf(createProviderConfig('gemini', { id: 'g', apiKey: GEMINI_KEY })).image).toBe(true);
    expect(capabilitiesOf(createProviderConfig('openai', { id: 'o', apiKey: OPENAI_KEY })).image).toBe(true);
    expect(capabilitiesOf(createProviderConfig('openrouter', { id: 'r', apiKey: OPENROUTER_KEY })).image).toBe(true);
    expect(capabilitiesOf(createProviderConfig('anthropic', { id: 'a', apiKey: ANTHROPIC_KEY })).image).toBe(false);
    expect(capabilitiesOf(createProviderConfig('openai-compatible', { id: 'l', apiKey: '', baseUrl: 'http://localhost:1234/v1', model: 'm' })).image).toBe(false);
  });
});

describe('Gemini', () => {
  it('asks for an image with the prompt and the reference, square', () => {
    const b = buildGeminiImageBody({ prompt: 'a selfie', refs: [REF] }) as { contents: { parts: unknown[] }[]; generationConfig: Record<string, unknown> };
    expect(b.contents[0].parts).toEqual([{ text: 'a selfie' }, { inlineData: { mimeType: 'image/webp', data: REF.data } }]);
    expect(b.generationConfig.responseModalities).toEqual(['TEXT', 'IMAGE']);
    expect(b.generationConfig.imageConfig).toEqual({ aspectRatio: '1:1' });
  });

  it('reads the picture part of the answer, skipping its text', async () => {
    const calls = mockFetch(sequence(json(200, { candidates: [{ content: { parts: [{ text: 'here' }, { inlineData: { mimeType: 'image/png', data: PNG } }] }, finishReason: 'STOP' }] })));
    const cfg = createProviderConfig('gemini', { id: 'g', apiKey: GEMINI_KEY });
    const res = await geminiAdapter.image!(cfg, { prompt: 'a selfie', refs: [REF] });
    expect(res.mime).toBe('image/png');
    expect(res.image.size).toBeGreaterThan(0);
    expect(calls[0].url).toContain('models/gemini-3.1-flash-image-preview:generateContent');
  });
});

describe('OpenAI and OpenRouter', () => {
  it('OpenAI: an edit with the references as data URLs, or a generation without; small and cheap', () => {
    const edit = buildImageCall('openai', 'gpt-image-2.6-sunburst', { prompt: 'p', refs: [REF] });
    expect(edit.path).toBe('images/edits');
    expect(edit.body).toMatchObject({ model: 'gpt-image-2.6-sunburst', prompt: 'p', size: '1024x1024', quality: 'low', output_format: 'webp' });
    expect(edit.body.images).toEqual([{ image_url: `data:image/webp;base64,${REF.data}` }]);
    expect(buildImageCall('openai', 'm', { prompt: 'p' }).path).toBe('images/generations');
  });

  it('OpenRouter: chat completions asking for an image, the reference as an image part', () => {
    const c = buildImageCall('openrouter', 'google/gemini-3.1-flash-image-preview', { prompt: 'p', refs: [REF] });
    expect(c.path).toBe('chat/completions');
    expect(c.body.modalities).toEqual(['image', 'text']);
    expect(JSON.stringify(c.body.messages)).toContain(`data:image/webp;base64,${REF.data}`);
  });

  it('finds the picture in each answer', () => {
    expect(imageOfResponse('openai', { data: [{ b64_json: PNG }], output_format: 'webp' })).toEqual({ data: PNG, mime: 'image/webp' });
    expect(imageOfResponse('openrouter', { choices: [{ message: { images: [{ image_url: { url: `data:image/png;base64,${PNG}` } }] } }] })).toEqual({ data: PNG, mime: 'image/png' });
    expect(imageOfResponse('openai', { data: [] })).toBeNull();
  });

  it('sends the edit to OpenAI and keeps the picture', async () => {
    const calls = mockFetch(sequence(json(200, { data: [{ b64_json: PNG }], output_format: 'webp' })));
    const res = await openaiAdapter.image!(createProviderConfig('openai', { id: 'o', apiKey: OPENAI_KEY }), { prompt: 'p', refs: [REF] });
    expect(res.mime).toBe('image/webp');
    expect(calls[0].url).toBe('https://api.openai.com/v1/images/edits');
  });

  it('OpenRouter answers through chat completions', async () => {
    const calls = mockFetch(sequence(json(200, { choices: [{ message: { content: '', images: [{ image_url: { url: `data:image/png;base64,${PNG}` } }] } }] })));
    const res = await openrouterAdapter.image!(createProviderConfig('openrouter', { id: 'r', apiKey: OPENROUTER_KEY }), { prompt: 'p' });
    expect(res.mime).toBe('image/png');
    expect(calls[0].url).toBe('https://openrouter.ai/api/v1/chat/completions');
  });
});

describe('base64 helpers', () => {
  it('reads a data URL and makes a blob', () => {
    expect(parseDataUrl('data:image/png;base64,AAAA')).toEqual({ mime: 'image/png', data: 'AAAA' });
    expect(parseDataUrl('https://x/y.png')).toBeNull();
    expect(blobFromBase64('AAAA', 'image/png').type).toBe('image/png');
  });
});
