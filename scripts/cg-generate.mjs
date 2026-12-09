#!/usr/bin/env node
/**
 * Draws the romance routes' event CGs (docs/portraits/cg.md) with Gemini's image model, the way
 * scripts/generate-audio.mjs makes the voice clips: only the CGs that have no picture yet, a few per run.
 *
 * For each CG: the prompt is its code block in its doc (docs/portraits/cg.md for Lily, docs/portraits/<name>-cg.md for
 * the town's others, docs/portraits/westbay/<name>-cg.md for Westbay's), the per-character frame already in it; the
 * person's portrait sheet (public/portraits/<placeId>.webp) goes with it as a reference picture so the face stays the
 * same. The picture is saved as portraits-src/cg/<id>.png (or .jpg / .webp, as the model sends it), then
 * scripts/cg.mjs makes public/cg/<id>.webp and the list the app reads.
 *
 *   set GEMINI_API_KEY=...                       (cmd.exe; the key is read from the environment only)
 *   npm run cg:generate -- --dry-run             what it would draw; no request, no key needed
 *   npm run cg:generate                          the first CG_LIMIT CGs without a picture
 *   npm run cg:generate -- --who emma --limit 6  one person's CGs (name or place id)
 *   npm run cg:generate -- --id lily-cg-sunrise  one CG
 *   npm run cg:generate -- --id lily-cg-sunrise --force   a new version beside the old one (<id>-v2.png): never overwrites
 *   --model <id>  --size 1K|2K|4K  --no-cg (do not run scripts/cg.mjs afterwards)
 *   --out <folder>  save the pictures there instead of portraits-src/cg (a trial; scripts/cg.mjs is then not run)
 *
 * The key is read from GEMINI_API_KEY only, sent only in the x-goog-api-key header, and never printed or written
 * (every message goes through redact). GEMINI_BASE_URL may point at a local mock server (127.0.0.1 / localhost) for
 * tests; any other host is refused (audio-lib resolveBaseUrl).
 *
 * Google's docs (checked 2026-12-09, ai.google.dev → aistudio.google.com/docs): image models are "Not available" on the
 * free tier (pricing page; rate-limits page: Nano Banana 3 free tier "Not supported"; Tier 1: 100 RPM, 1,000 RPD).
 * A free key gets an error on the first request: the run stops and says so plainly.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isMain, redact, resolveBaseUrl, ROOT } from './audio-lib.mjs';
import { cgIdOf } from './cg.mjs';

/** Today's image model (Google's docs, 2026-12-09: "Nano Banana 3", the newest, "Use Nano Banana 3 for new projects"). */
export const CG_MODEL = 'gemini-nano-banana-3';
/** The API revision every image example of the docs sends (2026-12-09). */
export const API_REVISION = '2026-05-20';
/** 2K at 16:9 is 2720 × 1530 px; scripts/cg.mjs brings it down to 1600 × 900. 1K (1344 × 756) is a little soft. */
export const CG_SIZE = '2K';
export const CG_SIZES = ['1K', '2K', '4K'];
/** Paid price per picture by size, Standard tier (Google's pricing page, 2026-12-09), for the dry run's estimate only. */
export const PRICE_USD = { '1K': 0.0336, '2K': 0.0504, '4K': 0.113 };
/** Pictures per run when --limit is not given. */
export const CG_LIMIT = 5;
export const OFFICIAL_BASE = 'https://generativelanguage.googleapis.com';
const REQUEST_TIMEOUT_MS = 180_000;
const POLL_MS = 3000;
const POLL_MAX_MS = 180_000;

const REGISTRY = [join(ROOT, 'src', 'data', 'cg.ts'), join(ROOT, 'src', 'data', 'city', 'cg.ts')];
export const SRC_DIR = join(ROOT, 'portraits-src', 'cg');
const OUT_DIR = join(ROOT, 'public', 'cg');
const PORTRAITS = join(ROOT, 'public', 'portraits');
const DOCS = join(ROOT, 'docs', 'portraits');

// ───────────────────────────────────────────── the list of CGs

/** The registry's CGs, in its order: { id, placeId, person } (person = the id before "-cg-": "lily", "amira"…). */
export function registryCgs(source = REGISTRY.map((f) => readFileSync(f, 'utf8')).join('\n')) {
  return [...source.matchAll(/\{\s*id:\s*'([a-z0-9][a-z0-9-]*)',\s*placeId:\s*'([a-z0-9-]+)'/g)].map((m) => ({
    id: m[1],
    placeId: m[2],
    person: personOf(m[1]),
  }));
}

/** 'lily-cg-sunrise' → 'lily'. */
export const personOf = (id) => id.split('-cg-')[0];

/** Where a person's CG prompts are (relative to docs/portraits): Lily's in cg.md, the others in <name>-cg.md. */
export function docCandidates(person) {
  return person === 'lily' ? ['cg.md'] : [`${person}-cg.md`, join('westbay', `${person}-cg.md`)];
}

/**
 * The CG's prompt: the first code block after its heading ("### `<id>`: …") in the doc, without the fences.
 * Null when the heading is missing or another heading comes before a code block.
 */
export function extractPrompt(md, id) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const head = lines.findIndex((l) => new RegExp(`^#{2,4}\\s+\`${id.replace(/[-]/g, '\\-')}\``).test(l));
  if (head < 0) return null;
  let i = head + 1;
  while (i < lines.length && !lines[i].startsWith('```')) {
    if (/^#{1,4}\s/.test(lines[i])) return null;
    i++;
  }
  if (i >= lines.length) return null;
  const end = lines.findIndex((l, k) => k > i && l.startsWith('```'));
  if (end < 0) return null;
  const text = lines.slice(i + 1, end).join('\n').trim();
  return text || null;
}

/** The ids that already have a picture: a source in portraits-src/cg (any name cg.mjs takes) or public/cg/<id>.webp. */
export function drawnIds(ids, srcFiles, outFiles) {
  const has = new Set();
  for (const f of srcFiles) {
    const id = cgIdOf(f, ids);
    if (id) has.add(id);
  }
  for (const f of outFiles) {
    const m = /^(.+)\.webp$/i.exec(f);
    if (m && ids.includes(m[1].toLowerCase())) has.add(m[1].toLowerCase());
  }
  return has;
}

/**
 * Which CGs to draw: { todo, error }. Default: every CG without a picture, in the registry's order. `who` = a person
 * (name or place id), `id` = one CG; `force` keeps the ones that have a picture (they get a new file name).
 * `limit` cuts the list (null = all).
 */
export function selectCgs(cgs, { who = null, id = null, limit = null, force = false, drawn = new Set() } = {}) {
  let list = cgs;
  if (id) {
    const want = id.toLowerCase();
    list = cgs.filter((c) => c.id === want);
    if (!list.length) return { todo: [], error: `Không có CG nào mã "${id}". Các mã: ${cgs.map((c) => c.id).join(', ')}` };
  } else if (who) {
    const w = who.toLowerCase();
    list = cgs.filter((c) => c.person === w || c.placeId === w);
    if (!list.length) return { todo: [], error: `Không có CG nào của "${who}". Có: ${[...new Set(cgs.map((c) => c.person))].join(', ')}` };
  }
  const todo = force ? list : list.filter((c) => !drawn.has(c.id));
  return { todo: limit == null ? todo : todo.slice(0, limit), all: todo.length, error: null };
}

const EXT_OF = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/jpg': '.jpg', 'image/webp': '.webp' };
export const extOf = (mime) => EXT_OF[String(mime ?? '').toLowerCase()] ?? '.png';

/**
 * The file name for a new picture of `id` in portraits-src/cg: "<id><ext>" when the CG has no picture, else (with
 * force) "<id>-v2<ext>", "-v3"… the first that no file there uses; null when it has one and force is off. Never a
 * name already in the folder (`srcFiles`), whatever its extension.
 */
export function outputName(id, ext, { drawn = false, force = false, srcFiles = [] } = {}) {
  const taken = new Set(srcFiles.map((f) => f.replace(/\.[^.]+$/, '').toLowerCase()));
  if (!drawn && !taken.has(id)) return `${id}${ext}`;
  if (!force) return null;
  for (let n = 2; ; n++) if (!taken.has(`${id}-v${n}`)) return `${id}-v${n}${ext}`;
}

// ───────────────────────────────────────────── the request

/** What goes with the reference picture: keep the face, not the sheet's grid. */
export function referenceNote(person) {
  const name = person.charAt(0).toUpperCase() + person.slice(1);
  return (
    `Reference image: the attached picture is a sheet of ${name}'s portrait faces from this app. Keep ${name}'s face, ` +
    `hair, eye colour and skin tone exactly as in it. Do not copy its grid, its panels or its plain background: draw ` +
    `one single wide scene as described above.`
  );
}

/**
 * The Interactions API body (Google's image-generation docs, 2026-12-09): the reference picture first, then the text;
 * only an image back, 16:9.
 */
export function buildRequest({ model = CG_MODEL, prompt, person, ref = null, size = CG_SIZE }) {
  const input = [];
  if (ref) input.push({ type: 'image', mime_type: ref.mime, data: ref.data });
  input.push({ type: 'text', text: ref ? `${prompt}\n\n${referenceNote(person)}` : prompt });
  return { model, input, response_format: { type: 'image', aspect_ratio: '16:9', image_size: size } };
}

/**
 * The first picture in a reply: { mime, data (base64) } or null. Walks the whole reply, so both the Interactions
 * shape (output_image, steps[].content[] with type 'image') and generateContent's (parts[].inlineData) are read.
 */
export function findImage(json) {
  const seen = new Set();
  const walk = (v) => {
    if (!v || typeof v !== 'object' || seen.has(v)) return null;
    seen.add(v);
    const mime = v.mime_type ?? v.mimeType;
    if (typeof v.data === 'string' && v.data.length > 100 && typeof mime === 'string' && mime.startsWith('image/')) {
      return { mime, data: v.data };
    }
    for (const k of Object.keys(v)) {
      const r = walk(v[k]);
      if (r) return r;
    }
    return null;
  };
  return walk(json);
}

const REFUSAL = /safety|prohibited|blocklist|blocked|recitation|no_image|image_other|content_blocked/i;

/** Why a reply that came back (HTTP 200) has no picture, when it says: a short reason, or null. */
export function refusalReason(json) {
  if (!json || typeof json !== 'object') return null;
  const block = json.promptFeedback?.blockReason ?? json.prompt_feedback?.block_reason;
  if (block) return `prompt bị chặn (${block})`;
  const fr = (json.candidates ?? []).map((c) => c.finishReason ?? c.finish_reason).find((r) => r && r !== 'STOP');
  if (fr) return `model dừng (${fr})`;
  const errs = Array.isArray(json.errors) ? json.errors : [];
  const e = errs.find((x) => REFUSAL.test(String(x?.code ?? ''))) ?? errs[0];
  if (e) return `${e.code ?? 'lỗi'}${e.message ? `: ${String(e.message).slice(0, 160)}` : ''}`;
  if (json.status === 'failed' || json.status === 'incomplete') return `trạng thái ${json.status}`;
  return null;
}

/**
 * What a failed HTTP request means for the run:
 *   'free-tier' (the key cannot use the model: stop), 'quota' (429: stop, keep what was made), 'billing' (402: stop),
 *   'refused' (the prompt was refused: skip this CG), 'retry' (5xx, 408: try again), 'fatal' (stop).
 */
export function classifyFailure(status, body) {
  const t = (typeof body === 'string' ? body : JSON.stringify(body ?? '')).toLowerCase();
  const freeHint = /limit:\s*0\b|free[ _-]?tier|free_tier|not available|billing|paid tier|requires? (a )?paid/.test(t);
  if (status === 429) return freeHint ? 'free-tier' : 'quota';
  if (status === 402) return 'billing';
  if (status === 403) return 'free-tier';
  if (status === 400 && REFUSAL.test(t)) return 'refused';
  if (status === 400 && freeHint) return 'free-tier';
  if (status === 408 || status >= 500) return 'retry';
  return 'fatal';
}

/** The error text of a reply, short (redact it before printing). */
export function errorText(body) {
  if (typeof body === 'string') return body.slice(0, 300);
  const e = body?.error;
  return String(e?.message ?? e?.status ?? e?.code ?? JSON.stringify(body ?? '')).slice(0, 300);
}

export const FREE_TIER_MESSAGE =
  'Key này không dùng được model vẽ ảnh. Theo trang giá của Google (xem 2026-12-09), mọi model vẽ ảnh của Gemini ' +
  'đều "Not available" ở free tier: key miễn phí không vẽ được. Muốn vẽ tự động thì phải bật billing (Tier 1) cho ' +
  'project của key ở aistudio.google.com, khoảng 0,05 USD một tranh 2K. Không thì vẫn vẽ tay trong chat miễn phí ' +
  'như cũ (docs/portraits/cg.md). Chưa vẽ tranh nào trong lần chạy này.';

// ───────────────────────────────────────────── the run

export function parseArgs(argv) {
  const o = { dryRun: false, force: false, noCg: false, who: null, id: null, limit: null, model: CG_MODEL, size: CG_SIZE, out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      const v = argv[++i];
      if (v == null || v.startsWith('--')) throw new Error(`${a} cần một giá trị`);
      return v;
    };
    if (a === '--dry-run') o.dryRun = true;
    else if (a === '--force') o.force = true;
    else if (a === '--no-cg') o.noCg = true;
    else if (a === '--who') o.who = val();
    else if (a === '--id') o.id = val();
    else if (a === '--model') o.model = val();
    else if (a === '--out') o.out = val();
    else if (a === '--size') o.size = val().toUpperCase();
    else if (a === '--limit') {
      o.limit = Number(val());
      if (!Number.isInteger(o.limit) || o.limit < 1) throw new Error('--limit phải là số nguyên ≥ 1');
    } else throw new Error(`Không hiểu "${a}". Dùng: --dry-run --who <tên> --id <mã> --limit N --force --size 1K|2K|4K --model <id> --no-cg --out <thư mục>`);
  }
  if (o.who && o.id) throw new Error('Chọn --who hoặc --id, không cả hai.');
  if (!CG_SIZES.includes(o.size)) throw new Error(`--size phải là ${CG_SIZES.join(' / ')}`);
  return o;
}

const listDir = (dir) => (existsSync(dir) ? readdirSync(dir) : []);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The CG's prompt from its doc: { prompt, doc } or { error }. */
function promptFor(cg) {
  for (const rel of docCandidates(cg.person)) {
    const file = join(DOCS, rel);
    if (!existsSync(file)) continue;
    const prompt = extractPrompt(readFileSync(file, 'utf8'), cg.id);
    if (prompt) return { prompt, doc: `docs/portraits/${rel.replace(/\\/g, '/')}` };
  }
  return { error: `không tìm thấy prompt của ${cg.id} trong docs/portraits/${docCandidates(cg.person)[0]}` };
}

/** The person's portrait sheet as a reference picture, or null when there is none. */
function referenceFor(cg) {
  const file = join(PORTRAITS, `${cg.placeId}.webp`);
  if (!existsSync(file)) return null;
  return { mime: 'image/webp', data: readFileSync(file).toString('base64'), file: `public/portraits/${cg.placeId}.webp` };
}

async function post(url, apiKey, body, method = 'POST') {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey, 'Api-Revision': API_REVISION },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    const raw = await res.text();
    let json = null;
    try {
      json = JSON.parse(raw);
    } catch {
      json = null;
    }
    return { status: res.status, json, raw };
  } catch (e) {
    return { status: 0, json: null, raw: e?.name === 'AbortError' ? 'hết giờ chờ' : String(e?.message ?? e) };
  } finally {
    clearTimeout(timer);
  }
}

/** One picture: { image } | { kind, detail }. Retries 5xx twice; waits for an interaction still in progress. */
async function drawOne(base, apiKey, body) {
  for (let attempt = 0; ; attempt++) {
    let r = await post(`${base}/v1beta/interactions`, apiKey, body);
    if (r.status === 200 && r.json?.status === 'in_progress' && r.json.id) {
      const t0 = Date.now();
      while (r.status === 200 && r.json?.status === 'in_progress' && Date.now() - t0 < POLL_MAX_MS) {
        await sleep(POLL_MS);
        r = await post(`${base}/v1beta/interactions/${encodeURIComponent(r.json.id)}`, apiKey, null, 'GET');
      }
    }
    if (r.status === 200) {
      const image = findImage(r.json);
      if (image) return { image };
      return { kind: 'refused', detail: refusalReason(r.json) ?? 'câu trả lời không có ảnh' };
    }
    const kind = r.status === 0 ? 'retry' : classifyFailure(r.status, r.json ?? r.raw);
    const detail = `HTTP ${r.status || '-'}: ${errorText(r.json ?? r.raw)}`;
    if (kind === 'retry' && attempt < 2) {
      await sleep(5000 * (attempt + 1));
      continue;
    }
    return { kind: kind === 'retry' ? 'failed' : kind, detail };
  }
}

/** Runs scripts/cg.mjs (public/cg + the list the app reads), without the key in its environment. */
function runCgStep() {
  const env = { ...process.env };
  delete env.GEMINI_API_KEY;
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [join(ROOT, 'scripts', 'cg.mjs')], { stdio: 'inherit', env });
    p.on('exit', (code) => resolve(code ?? 1));
    p.on('error', () => resolve(1));
  });
}

export async function run(argv, env = process.env) {
  const opts = parseArgs(argv);
  const apiKey = (env.GEMINI_API_KEY ?? '').trim();
  const say = (msg) => console.log(redact(msg, apiKey));
  const cgs = registryCgs();
  const ids = cgs.map((c) => c.id);
  const srcDir = opts.out ?? SRC_DIR;
  const srcFiles = listDir(srcDir);
  const drawn = drawnIds(ids, srcFiles, listDir(OUT_DIR));
  const limit = opts.limit ?? (opts.dryRun ? null : CG_LIMIT);
  const sel = selectCgs(cgs, { who: opts.who, id: opts.id, limit, force: opts.force, drawn });
  if (sel.error) {
    console.error(sel.error);
    return 1;
  }
  if (opts.id && !opts.force && drawn.has(opts.id.toLowerCase())) {
    say(`${opts.id} đã có tranh. Muốn vẽ thêm một bản mới bên cạnh (không đè): thêm --force.`);
    return 0;
  }
  if (!sel.todo.length) {
    say(`Mọi CG đã chọn đều có tranh (${drawn.size}/${ids.length} CG có tranh). Không có gì để vẽ.`);
    return 0;
  }

  // prompts and references first: a missing prompt is the docs' fault, said before anything is sent
  const jobs = [];
  for (const cg of sel.todo) {
    const p = promptFor(cg);
    if (p.error) {
      console.error(`Lỗi: ${p.error}`);
      return 1;
    }
    jobs.push({ cg, ...p, ref: referenceFor(cg) });
  }

  if (opts.dryRun) {
    say(`Sẽ vẽ ${jobs.length} CG (model ${opts.model}, 16:9, ${opts.size}; ${drawn.size}/${ids.length} CG đã có tranh). Không gửi gì:`);
    for (const j of jobs) {
      const name = outputName(j.cg.id, '.png', { drawn: drawn.has(j.cg.id), force: opts.force, srcFiles });
      say(`  ${j.cg.id.padEnd(30)} ${j.doc.padEnd(40)} ${j.ref ? `ảnh mẫu ${j.ref.file}` : 'KHÔNG có ảnh mẫu (vẽ không có mặt mẫu)'} → portraits-src/cg/${name}`);
    }
    const price = PRICE_USD[opts.size];
    if (price && opts.model === CG_MODEL) say(`Ước tính nếu key có billing: ~${(price * jobs.length).toFixed(2)} USD (${price} USD/tranh ${opts.size}, giá Google 2026-12-09). Key free: không vẽ được.`);
    if (!opts.limit) say(`Chạy thật không có --limit thì mỗi lần vẽ ${CG_LIMIT} tranh đầu.`);
    return 0;
  }

  if (!apiKey) {
    console.error('Thiếu GEMINI_API_KEY. Trong cmd: set GEMINI_API_KEY=... rồi chạy lại (key không bao giờ ghi vào file).');
    return 1;
  }
  let base;
  try {
    base = resolveBaseUrl(env.GEMINI_BASE_URL, OFFICIAL_BASE);
  } catch (e) {
    console.error(e.message);
    return 1;
  }

  mkdirSync(srcDir, { recursive: true });
  const shown = opts.out ? srcDir : 'portraits-src/cg';
  const made = [];
  const madeAside = [];
  const refused = [];
  const failed = [];
  let stop = null;
  say(`Vẽ ${jobs.length} CG bằng ${opts.model} (16:9, ${opts.size}).`);
  for (const j of jobs) {
    if (!j.ref) say(`  ${j.cg.id}: không có tờ chân dung public/portraits/${j.cg.placeId}.webp, vẽ không có ảnh mẫu.`);
    const body = buildRequest({ model: opts.model, prompt: j.prompt, person: j.cg.person, ref: j.ref, size: opts.size });
    const r = await drawOne(base, apiKey, body);
    if (r.image) {
      const files = listDir(srcDir);
      const name = outputName(j.cg.id, extOf(r.image.mime), { drawn: drawn.has(j.cg.id), force: opts.force, srcFiles: files });
      if (!name) {
        say(`  ${j.cg.id}: trong lúc vẽ đã có tranh khác, không ghi đè. Bỏ ảnh vừa vẽ.`);
        continue;
      }
      const bytes = Buffer.from(r.image.data, 'base64');
      writeFileSync(join(srcDir, name), bytes);
      say(`  ${j.cg.id} → ${shown}/${name} (${(bytes.length / 1024).toFixed(0)} kB)`);
      (name.startsWith(`${j.cg.id}.`) ? made : madeAside).push(name);
      continue;
    }
    if (r.kind === 'refused') {
      refused.push(j.cg.id);
      say(`  ${j.cg.id}: bị từ chối, bỏ qua (${redact(r.detail, apiKey)}).`);
      continue;
    }
    if (r.kind === 'failed') {
      failed.push(j.cg.id);
      say(`  ${j.cg.id}: lỗi máy chủ, bỏ qua lần này (${redact(r.detail, apiKey)}).`);
      continue;
    }
    stop = r;
    break;
  }

  if (stop) {
    const detail = redact(stop.detail, apiKey);
    if (stop.kind === 'free-tier' && !made.length && !madeAside.length) console.error(`${FREE_TIER_MESSAGE}\n(Google trả: ${detail})`);
    else if (stop.kind === 'free-tier') console.error(`Dừng: key không được dùng model này nữa (${detail}). Giữ những tranh đã vẽ.`);
    else if (stop.kind === 'quota')
      console.error(
        `Dừng: hết lượt (429, ${detail}). Giữ những tranh đã vẽ; mai hoặc lát nữa chạy lại, script chỉ vẽ những tranh còn thiếu.` +
          (made.length || madeAside.length ? '' : ` Nếu đây là key miễn phí: ${FREE_TIER_MESSAGE}`),
      );
    else if (stop.kind === 'billing') console.error(`Dừng: tài khoản trả trước hết tiền (402, ${detail}). Giữ những tranh đã vẽ.`);
    else console.error(`Dừng: ${detail}${/404|not.?found/i.test(detail) ? ` (model ${opts.model} có thể đã đổi tên: thử --model <id> theo trang models của Google)` : ''}. Giữ những tranh đã vẽ.`);
  }
  say(`Đã vẽ ${made.length + madeAside.length}${refused.length ? `, bị từ chối ${refused.length}: ${refused.join(', ')}` : ''}${failed.length ? `, lỗi ${failed.length}: ${failed.join(', ')}` : ''}.`);
  if (madeAside.length) say(`Bản mới (--force) để cạnh bản cũ: ${madeAside.join(', ')}. Muốn dùng: cất tranh cũ đi, đổi tên bản mới thành <mã>.png, rồi chạy npm run cg.`);
  if (made.length && !opts.noCg && !opts.out) {
    say('Chạy npm run cg để đưa tranh vào app:');
    const code = await runCgStep();
    if (code !== 0) {
      console.error('npm run cg lỗi; tranh vẫn ở portraits-src/cg, chạy lại npm run cg sau.');
      return 1;
    }
  }
  return stop ? 2 : 0;
}

if (isMain(import.meta.url)) {
  run(process.argv.slice(2))
    .then((code) => process.exit(code))
    .catch((e) => {
      console.error(`[cg:generate] Lỗi: ${redact(e?.message ?? e, process.env.GEMINI_API_KEY)}`);
      process.exit(1);
    });
}
