/**
 * Tests of scripts/cg-generate.mjs: the pure parts (prompt extraction for every CG, selection, file names, the reply
 * readers) and one run against a LOCAL mock server (node:http on 127.0.0.1). Never calls the real API; the key is a
 * fake. Run: npm run cg:test (node --test).
 */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { ROOT } from './audio-lib.mjs';
import {
  API_REVISION,
  CG_MODEL,
  FREE_TIER_MESSAGE,
  buildRequest,
  classifyFailure,
  docCandidates,
  drawnIds,
  extOf,
  extractPrompt,
  findImage,
  outputName,
  parseArgs,
  refusalReason,
  registryCgs,
  run,
  selectCgs,
} from './cg-generate.mjs';

const CGS = registryCgs();
const FAKE_KEY = 'AIzaFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKE1234';

describe('the registry and the prompts', () => {
  test('68 CGs, ids unique, each with a person and a place', () => {
    assert.equal(CGS.length, 68);
    assert.equal(new Set(CGS.map((c) => c.id)).size, 68);
    for (const c of CGS) {
      assert.match(c.id, /^[a-z]+-cg-[a-z0-9-]+$/);
      assert.ok(c.placeId);
      assert.equal(c.id.startsWith(`${c.person}-cg-`), true);
    }
    assert.deepEqual([...new Set(CGS.map((c) => c.person))], ['lily', 'emma', 'mia', 'sarah', 'kim', 'zoe', 'amira', 'claire', 'priya', 'tess']);
    assert.equal(CGS.find((c) => c.id === 'lily-cg-sunrise').placeId, 'park');
    assert.equal(CGS.find((c) => c.id === 'tess-cg-flowers').placeId, 'tess');
  });

  test('every CG has its prompt in its doc, with the frame and its person in it', () => {
    const prompts = new Set();
    for (const c of CGS) {
      const docs = docCandidates(c.person).map((rel) => join(ROOT, 'docs', 'portraits', rel)).filter(existsSync);
      assert.ok(docs.length, `no doc for ${c.person}`);
      const prompt = docs.map((f) => extractPrompt(readFileSync(f, 'utf8'), c.id)).find(Boolean);
      assert.ok(prompt, `no prompt for ${c.id}`);
      assert.match(prompt, /^Draw an original illustration/);
      assert.match(prompt, /16:9/);
      const name = c.person.charAt(0).toUpperCase() + c.person.slice(1);
      assert.ok(prompt.includes(`${name}:`), `${c.id}: the frame's "${name}:" line`);
      assert.ok(!prompt.includes('```'), `${c.id}: fence left in`);
      prompts.add(prompt);
    }
    assert.equal(prompts.size, 68, 'every prompt differs');
  });

  test('extractPrompt: the block after the heading, CRLF too; null when missing or another heading comes first', () => {
    const md = '# T\r\n\r\n### `a-cg-x`: X\r\n\r\nSome words.\r\n\r\n```\r\nline 1\r\nline 2\r\n```\r\n\r\n### `a-cg-y`: Y\r\n\r\n### `a-cg-z`: Z\r\n```\r\nz\r\n```\r\n';
    assert.equal(extractPrompt(md, 'a-cg-x'), 'line 1\nline 2');
    assert.equal(extractPrompt(md, 'a-cg-y'), null);
    assert.equal(extractPrompt(md, 'a-cg-z'), 'z');
    assert.equal(extractPrompt(md, 'a-cg-w'), null);
    // a longer id that starts with this one is not this one
    assert.equal(extractPrompt('### `a-cg-xx`: no\n```\nwrong\n```\n', 'a-cg-x'), null);
  });
});

describe('choosing and naming', () => {
  const ids = CGS.map((c) => c.id);

  test('drawnIds: a source in any name cg.mjs takes, or a webp in public/cg', () => {
    const has = drawnIds(ids, ['Lily CG Sunrise.PNG', 'notes.txt', 'zoe-cg-daisies-v2.png'], ['tess-cg-flowers.webp']);
    assert.deepEqual([...has].sort(), ['lily-cg-sunrise', 'tess-cg-flowers']);
  });

  test('selectCgs: default = all without a picture; --who by name or place; --id; --limit; --force', () => {
    const drawn = new Set(['lily-cg-sunrise']);
    const all = selectCgs(CGS, { drawn });
    assert.equal(all.todo.length, 67);
    assert.equal(all.todo[0].id, 'lily-cg-bench-confession');
    assert.ok(!all.todo.some((c) => c.id === 'lily-cg-sunrise'));
    assert.equal(selectCgs(CGS, { drawn, limit: 5 }).todo.length, 5);
    assert.equal(selectCgs(CGS, { who: 'Emma' }).todo.length, 6);
    assert.equal(selectCgs(CGS, { who: 'cafe' }).todo.length, 6);
    assert.equal(selectCgs(CGS, { who: 'lily', drawn }).todo.length, 9);
    assert.equal(selectCgs(CGS, { who: 'lily', drawn, force: true }).todo.length, 10);
    assert.deepEqual(selectCgs(CGS, { id: 'LILY-CG-SUNRISE', force: true, drawn }).todo.map((c) => c.id), ['lily-cg-sunrise']);
    assert.equal(selectCgs(CGS, { id: 'lily-cg-sunrise', drawn }).todo.length, 0);
    assert.match(selectCgs(CGS, { who: 'nobody' }).error, /nobody/);
    assert.match(selectCgs(CGS, { id: 'x-cg-y' }).error, /x-cg-y/);
  });

  test('outputName: <id>.png when new; never over a picture; --force → the first free -vN', () => {
    assert.equal(outputName('lily-cg-sunrise', '.png', { srcFiles: [] }), 'lily-cg-sunrise.png');
    assert.equal(outputName('lily-cg-sunrise', '.jpg', { srcFiles: ['other.png'] }), 'lily-cg-sunrise.jpg');
    assert.equal(outputName('lily-cg-sunrise', '.png', { drawn: true, srcFiles: ['lily-cg-sunrise.png'] }), null);
    // a file of that name with another extension counts too
    assert.equal(outputName('lily-cg-sunrise', '.png', { srcFiles: ['lily-cg-sunrise.jpg'] }), null);
    assert.equal(outputName('lily-cg-sunrise', '.png', { drawn: true, force: true, srcFiles: ['lily-cg-sunrise.png'] }), 'lily-cg-sunrise-v2.png');
    assert.equal(
      outputName('lily-cg-sunrise', '.png', { drawn: true, force: true, srcFiles: ['lily-cg-sunrise.png', 'lily-cg-sunrise-v2.jpg', 'Lily-CG-Sunrise-V3.png'] }),
      'lily-cg-sunrise-v4.png',
    );
    // drawn only in public/cg (its source gone): still a new name, so npm run cg never replaces that picture
    assert.equal(outputName('lily-cg-sunrise', '.png', { drawn: true, force: true, srcFiles: [] }), 'lily-cg-sunrise-v2.png');
    assert.equal(extOf('image/jpeg'), '.jpg');
    assert.equal(extOf('image/png'), '.png');
    assert.equal(extOf(undefined), '.png');
  });

  test('parseArgs', () => {
    assert.deepEqual(parseArgs(['--dry-run', '--who', 'emma', '--limit', '3', '--size', '1k']), {
      dryRun: true,
      force: false,
      noCg: false,
      who: 'emma',
      id: null,
      limit: 3,
      model: CG_MODEL,
      size: '1K',
      out: null,
    });
    assert.throws(() => parseArgs(['--limit', '0']));
    assert.throws(() => parseArgs(['--who', 'a', '--id', 'b']));
    assert.throws(() => parseArgs(['--size', '8K']));
    assert.throws(() => parseArgs(['--wat']));
    assert.throws(() => parseArgs(['--who']));
  });
});

describe('the request and the reply', () => {
  test('buildRequest: reference picture first, then the prompt with a note; 16:9 image only', () => {
    const body = buildRequest({ prompt: 'P', person: 'lily', ref: { mime: 'image/webp', data: 'QUJD' }, size: '2K' });
    assert.equal(body.model, CG_MODEL);
    assert.deepEqual(body.input[0], { type: 'image', mime_type: 'image/webp', data: 'QUJD' });
    assert.equal(body.input[1].type, 'text');
    assert.match(body.input[1].text, /^P\n\nReference image: .*Lily's portrait faces/);
    assert.deepEqual(body.response_format, { type: 'image', aspect_ratio: '16:9', image_size: '2K' });
    const bare = buildRequest({ prompt: 'P', person: 'lily' });
    assert.deepEqual(bare.input, [{ type: 'text', text: 'P' }]);
  });

  test('findImage: Interactions shapes and generateContent inlineData; text is not an image', () => {
    const data = 'A'.repeat(200);
    assert.deepEqual(findImage({ output_image: { mime_type: 'image/png', data } }), { mime: 'image/png', data });
    assert.deepEqual(
      findImage({ steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text: 'hi' }, { type: 'image', mime_type: 'image/jpeg', data }] }] }),
      { mime: 'image/jpeg', data },
    );
    assert.deepEqual(findImage({ candidates: [{ content: { parts: [{ text: 'x' }, { inlineData: { mimeType: 'image/png', data } }] } }] }), { mime: 'image/png', data });
    assert.equal(findImage({ steps: [{ content: [{ type: 'text', text: 'sorry' }] }] }), null);
    assert.equal(findImage(null), null);
  });

  test('refusalReason', () => {
    assert.match(refusalReason({ status: 'failed', errors: [{ code: 'image_safety', message: 'no' }] }), /image_safety/);
    assert.match(refusalReason({ candidates: [{ finishReason: 'IMAGE_SAFETY' }] }), /IMAGE_SAFETY/);
    assert.match(refusalReason({ promptFeedback: { blockReason: 'PROHIBITED_CONTENT' } }), /PROHIBITED_CONTENT/);
    assert.match(refusalReason({ status: 'incomplete' }), /incomplete/);
    assert.equal(refusalReason({ status: 'completed' }), null);
  });

  test('classifyFailure', () => {
    assert.equal(classifyFailure(429, { error: { code: 429, message: 'Quota exceeded for metric: ..., limit: 0, model: gemini-nano-banana-3' } }), 'free-tier');
    assert.equal(classifyFailure(429, { error: { code: 'quota_exceeded', message: 'You have exceeded your daily quota.' } }), 'quota');
    assert.equal(classifyFailure(429, { error: { status: 'RESOURCE_EXHAUSTED', message: 'Resource has been exhausted' } }), 'quota');
    assert.equal(classifyFailure(403, { error: { code: 'permission_denied' } }), 'free-tier');
    assert.equal(classifyFailure(400, { error: { message: 'Image generation is not available on the free tier' } }), 'free-tier');
    assert.equal(classifyFailure(400, { error: { code: 'image_safety', message: 'blocked' } }), 'refused');
    assert.equal(classifyFailure(400, { error: { code: 'invalid_request', message: 'bad field' } }), 'fatal');
    assert.equal(classifyFailure(402, {}), 'billing');
    assert.equal(classifyFailure(503, 'down'), 'retry');
    assert.equal(classifyFailure(401, {}), 'fatal');
    assert.equal(classifyFailure(404, {}), 'fatal');
  });
});

describe('a run against a local mock server', () => {
  const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(300, 7)]).toString('base64');
  let server;
  let base;
  let script = [];
  const seen = [];
  let out;

  before(async () => {
    server = createServer((req, res) => {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        seen.push({ url: req.url, method: req.method, headers: req.headers, body: body ? JSON.parse(body) : null });
        const [status, reply] = script.shift() ?? [500, { error: { message: 'no script' } }];
        res.writeHead(status, { 'content-type': 'application/json' });
        res.end(JSON.stringify(reply));
      });
    });
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    base = `http://127.0.0.1:${server.address().port}`;
  });
  after(async () => {
    await new Promise((r) => server.close(r));
  });

  /** Runs with console captured: { code, text }. */
  async function go(argv) {
    out = await mkdtemp(join(tmpdir(), 'cg-gen-test-'));
    const lines = [];
    const log = console.log;
    const err = console.error;
    console.log = (...a) => lines.push(a.join(' '));
    console.error = (...a) => lines.push(a.join(' '));
    try {
      const code = await run([...argv, '--out', out], { GEMINI_API_KEY: FAKE_KEY, GEMINI_BASE_URL: base });
      return { code, text: lines.join('\n') };
    } finally {
      console.log = log;
      console.error = err;
    }
  }

  test('draws, skips a refusal, stops at 429 keeping what was made; the key only in its header', async () => {
    seen.length = 0;
    script = [
      [200, { id: 'i1', status: 'completed', steps: [{ type: 'model_output', content: [{ type: 'image', mime_type: 'image/png', data: PNG }] }] }],
      [200, { id: 'i2', status: 'failed', errors: [{ code: 'image_safety', message: 'The image was blocked.' }] }],
      [429, { error: { code: 'quota_exceeded', message: `You have exceeded your daily quota. key ${FAKE_KEY}` } }],
    ];
    const { code, text } = await go(['--who', 'emma', '--limit', '4']);
    try {
      assert.equal(code, 2);
      assert.deepEqual(await readdir(out), ['emma-cg-closing-time.png']);
      assert.equal(readFileSync(join(out, 'emma-cg-closing-time.png')).toString('base64'), PNG);
      assert.match(text, /emma-cg-boot: bị từ chối, bỏ qua \(image_safety/);
      assert.match(text, /Dừng: hết lượt \(429/);
      assert.match(text, /Đã vẽ 1, bị từ chối 1: emma-cg-boot/);
      assert.ok(!text.includes(FAKE_KEY), 'the key never printed');
      assert.equal(seen.length, 3, 'nothing sent after the 429');
      const first = seen[0];
      assert.equal(first.method, 'POST');
      assert.equal(first.url, '/v1beta/interactions');
      assert.equal(first.headers['x-goog-api-key'], FAKE_KEY);
      assert.equal(first.headers['api-revision'], API_REVISION);
      assert.ok(!first.url.includes(FAKE_KEY));
      assert.equal(first.body.model, CG_MODEL);
      assert.equal(first.body.input[0].type, 'image');
      assert.equal(first.body.input[0].mime_type, 'image/webp');
      assert.equal(first.body.input[0].data, readFileSync(join(ROOT, 'public', 'portraits', 'cafe.webp')).toString('base64'));
      assert.match(first.body.input[1].text, /^Draw an original illustration[\s\S]*Emma:[\s\S]*Reference image:/);
      assert.deepEqual(first.body.response_format, { type: 'image', aspect_ratio: '16:9', image_size: '2K' });
    } finally {
      await rm(out, { recursive: true, force: true });
    }
  });

  test('a free key: one plain message, nothing written', async () => {
    seen.length = 0;
    script = [[429, { error: { code: 429, status: 'RESOURCE_EXHAUSTED', message: 'Quota exceeded for metric: generate_content_free_tier_requests, limit: 0' } }]];
    const { code, text } = await go(['--id', 'lily-cg-sunrise']);
    try {
      assert.equal(code, 2);
      assert.deepEqual(await readdir(out), []);
      assert.ok(text.includes(FREE_TIER_MESSAGE));
      assert.equal(seen.length, 1);
    } finally {
      await rm(out, { recursive: true, force: true });
    }
  });

  test('an interaction still in progress is waited for; --force writes beside the old picture', async () => {
    seen.length = 0;
    script = [
      [200, { id: 'abc', status: 'in_progress' }],
      [200, { id: 'abc', status: 'completed', output_image: { mime_type: 'image/jpeg', data: PNG } }],
    ];
    out = await mkdtemp(join(tmpdir(), 'cg-gen-test-'));
    const dir = out;
    await writeFile(join(dir, 'lily-cg-sunrise.png'), 'old');
    const log = console.log;
    console.log = () => undefined;
    try {
      const code = await run(['--id', 'lily-cg-sunrise', '--force', '--out', dir], { GEMINI_API_KEY: FAKE_KEY, GEMINI_BASE_URL: base });
      assert.equal(code, 0);
      assert.deepEqual((await readdir(dir)).sort(), ['lily-cg-sunrise-v2.jpg', 'lily-cg-sunrise.png']);
      assert.equal(readFileSync(join(dir, 'lily-cg-sunrise.png'), 'utf8'), 'old');
      assert.equal(seen[1].method, 'GET');
      assert.equal(seen[1].url, '/v1beta/interactions/abc');
    } finally {
      console.log = log;
      await rm(dir, { recursive: true, force: true });
    }
  });

  test('a base URL off this machine is refused before anything is sent', async () => {
    const err = console.error;
    console.error = () => undefined;
    try {
      const code = await run(['--id', 'lily-cg-sunrise', '--out', join(tmpdir(), 'cg-never')], { GEMINI_API_KEY: FAKE_KEY, GEMINI_BASE_URL: 'https://evil.example.com' });
      assert.equal(code, 1);
    } finally {
      console.error = err;
    }
  });
});
