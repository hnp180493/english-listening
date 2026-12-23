// Builds a Westbay man's romance route (data/city/romance/<id>.ts: SUITOR and PHONE) and its English meanings
// (i18n/en/town/romance-<id>-meaning.ts) from the readable script the owner reviews: docs/drafts/men-routes-<id>-script.md.
//
//   node scripts/men-routes-gen.mjs rico            # write both files
//   node scripts/men-routes-gen.mjs rico --check    # parse, validate, print the counts, write nothing
//
// The script is the source of the route's text while the route is being written; once somebody edits the .ts by hand the
// script is a record of the first version only. The data file keeps everything outside its `// <<generated` / `// >>generated`
// markers (the drama pack). Format (every other line of the script is prose and ignored):
//
//   @route rico | rico | female                     id | placeId | courtedBy (placeId = the Westbay person)
//   == confess rico-confess | title vi | title en | scene vi | scene en
//   == date rico-date-4 {if=job-m2} | …              slot: confess date proposal good later mend again vows daily story phone
//   T@mood {if=a unless=b cg=x careful key} | English | Vietnamese [| English meaning of the Vietnamese]
//   Y | …           the learner         O:tess | …  somebody else          N | Vietnamese | English   narration
//   ? {id=again} | question vi | question en        a choice, asked after the line above it
//   - a {pts=20 heard sets=x,y} | English | Vietnamese        an option; no English = an action: {act=touch}  | | vi | en
//   > T | …          a line of the option's reply         >? {id=again} …   one choice inside the reply, >- its options, >> their replies
//
// `key` on a line marks it as the key line of the choice that follows (ChatChoice.hear); `miss` instead of `heard`
// marks the option that goes against it.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const MOODS = new Set(['neutral', 'happy', 'sad', 'love', 'surprised', 'moved', 'pout', 'thinking', 'worried']);
const ENGLISH = /^[A-Za-z0-9 ,.?!'-]+$/;
const q = (s) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";

const [, , id, ...flags] = process.argv;
if (!id) throw new Error('usage: node scripts/men-routes-gen.mjs <id> [--check]');
const root = path.resolve(import.meta.dirname, '..');
const scriptPath = path.join(root, `docs/drafts/men-routes-${id}-script.md`);
const dataPath = path.join(root, `src/data/city/romance/${id}.ts`);
const dictPath = path.join(root, `src/i18n/en/town/romance-${id}-meaning.ts`);

const meanings = new Map();
const errors = [];
let where = '';
const fail = (m) => errors.push(`${where}: ${m}`);
const mean = (vi, en) => {
  if (!vi || !en) return fail(`no English for the Vietnamese ${JSON.stringify(vi)}`);
  if (meanings.has(vi) && meanings.get(vi) !== en) fail(`two meanings for ${JSON.stringify(vi)}: ${meanings.get(vi)} / ${en}`);
  meanings.set(vi, en);
};

function params(s) {
  const out = {};
  for (const w of (s ?? '').trim().split(/\s+/).filter(Boolean)) {
    const i = w.indexOf('=');
    if (i < 0) out[w] = true;
    else out[w.slice(0, i)] = w.slice(i + 1);
  }
  return out;
}
const split = (s) => s.split('|').map((x) => x.trim());

function checkEn(en) {
  if (!ENGLISH.test(en)) fail(`English has a character the voices misread: ${en}`);
  if (!/[.?!]$/.test(en)) fail(`English must end with . ? or !: ${en}`);
  if (en.split(/\s+/).length > 16) fail(`more than 16 words: ${en}`);
}

/** One line of a scene. */
function parseLine(raw) {
  const m = raw.match(/^(T|Y|N|O:[a-z0-9-]+)(@[a-z]+)?\s*(\{[^}]*\})?\s*\|(.*)$/);
  if (!m) return null;
  const [, who, mood, mods, rest] = m;
  const f = split(rest);
  const p = params((mods ?? '').slice(1, -1));
  const line = {};
  if (who === 'N') {
    line.who = 'narr';
    line.vi = f[0];
    mean(f[0], f[1]);
  } else {
    line.who = who === 'T' ? 'them' : who === 'Y' ? 'you' : 'other';
    if (who.startsWith('O:')) line.as = who.slice(2);
    line.en = f[0];
    line.vi = f[1];
    checkEn(f[0]);
    mean(f[1], f[2] ?? f[0]);
    if (mood) {
      const mo = mood.slice(1);
      if (!MOODS.has(mo)) fail(`mood ${mo} is not on the sheet of nine`);
      if (line.who === 'other') fail('somebody else has no face');
      line.mood = mo;
    }
  }
  if (!line.vi) fail(`no Vietnamese: ${raw}`);
  if (p.if) line.if = p.if;
  if (p.unless) line.unless = p.unless;
  if (p.cg) line.cg = p.cg;
  if (p.careful) line.careful = true;
  return { line, key: !!p.key };
}

function parse(text) {
  const lines = text.split(/\r?\n/);
  const route = { id, scenes: [] };
  let scene = null;
  let choice = null; // the choice being read (on the lines)
  let opt = null; // the option being read
  let then = null; // the choice inside the option's reply
  let thenOpt = null;
  let n = 0;
  for (const raw of lines) {
    n++;
    where = `${path.basename(scriptPath)}:${n}`;
    const s = raw.trim();
    if (s.startsWith('@route')) {
      const [, placeId, courtedBy] = s.slice(6).split('|').map((x) => x.trim());
      route.placeId = placeId;
      route.courtedBy = courtedBy;
      continue;
    }
    if (s.startsWith('==')) {
      const m = s.match(/^==\s*(\w+)\s+([a-z0-9-]+)\s*(\{[^}]*\})?\s*\|(.*)$/);
      if (!m) {
        fail('bad scene header');
        continue;
      }
      const f = split(m[4]);
      const p = params((m[3] ?? '').slice(1, -1));
      scene = { slot: m[1], id: m[2], title: f[0], scene: f[2], lines: [], choices: [], p };
      mean(f[0], f[1]);
      mean(f[2], f[3]);
      route.scenes.push(scene);
      choice = opt = then = thenOpt = null;
      continue;
    }
    if (!scene || !s) continue;
    if (s.startsWith('?')) {
      const m = s.match(/^\?\s*(\{[^}]*\})?\s*\|(.*)$/);
      if (!m) {
        fail('bad choice');
        continue;
      }
      const f = split(m[2]);
      const p = params((m[1] ?? '').slice(1, -1));
      mean(f[0], f[1]);
      choice = { q: f[0], after: scene.lines.length - 1, hearIdx: scene.keyIdx ?? [], options: [], id: p.id };
      scene.keyIdx = [];
      scene.choices.push(choice);
      opt = then = thenOpt = null;
      continue;
    }
    if (s.startsWith('>?')) {
      const m = s.match(/^>\?\s*(\{[^}]*\})?\s*\|(.*)$/);
      const f = split(m[2]);
      const p = params((m[1] ?? '').slice(1, -1));
      mean(f[0], f[1]);
      then = { q: f[0], after: opt.reply.length - 1, options: [], id: p.id };
      opt.then = then;
      thenOpt = null;
      continue;
    }
    if (s.startsWith('>-') || s.startsWith('-')) {
      const inThen = s.startsWith('>-');
      const m = s.replace(/^>?-\s*/, '').match(/^(\w+)\s*(\{[^}]*\})?\s*\|(.*)$/);
      if (!m) {
        fail('bad option');
        continue;
      }
      const f = split(m[3]);
      const p = params((m[2] ?? '').slice(1, -1));
      const o = { id: `${scene.id}-${m[1]}`, points: Number(p.pts ?? 0), reply: [] };
      if (f[0]) {
        o.en = f[0];
        checkEn(f[0]);
        mean(f[1], f[2] ?? f[0]);
      } else {
        o.act = p.act;
        if (!p.act) fail('an option without English needs act=');
        mean(f[1], f[2]);
      }
      o.vi = f[1];
      if (p.heard) o.heard = true;
      if (p.miss) o.heard = false;
      if (p.sets) o.sets = String(p.sets).split(',');
      if (p.rejoin) o.rejoin = p.rejoin;
      if (p.ends) o.ends = p.ends;
      if (inThen) {
        then.options.push(o);
        thenOpt = o;
      } else {
        choice.options.push(o);
        opt = o;
        then = thenOpt = null;
      }
      continue;
    }
    if (s.startsWith('>>') || s.startsWith('>')) {
      const deep = s.startsWith('>>');
      const r = parseLine(s.replace(/^>>?\s*/, ''));
      if (!r) {
        fail('bad reply line');
        continue;
      }
      (deep ? thenOpt : opt).reply.push(r.line);
      continue;
    }
    const r = parseLine(s);
    if (r) {
      scene.lines.push(r.line);
      if (r.key) (scene.keyIdx ??= []).push(scene.lines.length - 1);
    }
  }
  return route;
}

// ── emit TypeScript ──────────────────────────────────────────────────────────────────────────────────────────────────
const lineTs = (l) => {
  const parts = [`who: ${q(l.who)}`];
  if (l.as) parts.push(`as: ${q(l.as)}`);
  if (l.en) parts.push(`en: ${q(l.en)}`);
  parts.push(`vi: ${q(l.vi)}`);
  for (const k of ['mood', 'if', 'unless', 'cg']) if (l[k]) parts.push(`${k}: ${q(l[k])}`);
  if (l.careful) parts.push('careful: true');
  return `{ ${parts.join(', ')} }`;
};

function choiceTs(c, ind, hear) {
  const pad = ' '.repeat(ind);
  const out = [`${pad}{`];
  if (c.id) out.push(`${pad}  id: ${q(c.id)},`);
  out.push(`${pad}  after: ${c.after},`);
  if (hear?.length) out.push(`${pad}  hear: [${hear.join(', ')}],`);
  out.push(`${pad}  q: ${q(c.q)},`, `${pad}  options: [`);
  for (const o of c.options) {
    out.push(`${pad}    {`, `${pad}      id: ${q(o.id)},`);
    if (o.en) out.push(`${pad}      en: ${q(o.en)},`);
    if (o.act) out.push(`${pad}      act: ${q(o.act)},`);
    out.push(`${pad}      vi: ${q(o.vi)},`, `${pad}      points: ${o.points},`);
    if (o.heard !== undefined) out.push(`${pad}      heard: ${o.heard},`);
    if (o.sets) out.push(`${pad}      sets: [${o.sets.map(q).join(', ')}],`);
    if (o.rejoin) out.push(`${pad}      rejoin: ${q(o.rejoin)},`);
    if (o.ends) out.push(`${pad}      ends: ${q(o.ends)},`);
    out.push(`${pad}      reply: [`);
    for (const r of o.reply) out.push(`${pad}        ${lineTs(r)},`);
    out.push(`${pad}      ],`);
    if (o.then) {
      out.push(`${pad}      then: ${choiceTs(o.then, ind + 6, null).trimStart()},`);
    }
    out.push(`${pad}    },`);
  }
  out.push(`${pad}  ],`, `${pad}}`);
  return out.join('\n');
}

function sceneTs(s, ind) {
  const pad = ' '.repeat(ind);
  const out = [`${pad}{`, `${pad}  id: ${q(s.id)},`, `${pad}  title: ${q(s.title)},`, `${pad}  scene: ${q(s.scene)},`];
  if (s.p.if) out.push(`${pad}  if: ${q(s.p.if)},`);
  if (s.p.unless) {
    // (a scene's may name several: unless=a,b)
    const not = String(s.p.unless).split(',').map(q);
    out.push(`${pad}  unless: ${not.length > 1 ? `[${not.join(', ')}]` : not[0]},`);
  }
  if (s.p.kid) out.push(`${pad}  kid: ${q(s.p.kid)},`);
  out.push(`${pad}  lines: [`);
  for (const l of s.lines) out.push(`${pad}    ${lineTs(l)},`);
  out.push(`${pad}  ],`);
  const [first, ...more] = s.choices;
  if (first) out.push(`${pad}  choice: ${choiceTs(first, ind + 2, first.hearIdx).trimStart()},`);
  if (more.length) {
    out.push(`${pad}  choices: [`);
    for (const c of more) out.push(choiceTs(c, ind + 4, c.hearIdx) + ',');
    out.push(`${pad}  ],`);
  }
  out.push(`${pad}},`);
  return out.join('\n');
}

function validate(route) {
  const ids = new Set();
  for (const s of route.scenes) {
    where = s.id;
    if (ids.has(s.id)) fail('scene id twice');
    ids.add(s.id);
    const trunk = s.lines.filter((l) => !l.if && !l.unless).length;
    const flagsUsed = [...new Set(s.lines.flatMap((l) => [l.if, l.unless]).filter(Boolean))];
    let played = trunk;
    for (const f of flagsUsed) played += Math.max(s.lines.filter((l) => l.if === f).length, s.lines.filter((l) => l.unless === f).length);
    const limits = { daily: [3, 5], phone: [3, 5], story: [3, 7] }[s.slot] ?? [5, 9];
    if (played < limits[0] || played > limits[1]) fail(`${played} lines on the longest way, the limit is ${limits.join('–')}`);
    const spoken = (arr) => arr.filter((l) => l.en).length;
    let total = spoken(s.lines);
    for (const c of s.choices) {
      for (const o of c.options) {
        total += (o.en ? 1 : 0) + spoken(o.reply);
        if (spoken(o.reply) > 4) fail(`${o.id}: more than 4 spoken lines in a reply`);
        for (const t of o.then?.options ?? []) total += (t.en ? 1 : 0) + spoken(t.reply);
      }
    }
    if (s.choices.some((c) => c.hearIdx.length || c.options.some((o) => o.then)) && total > 26) fail(`${total} spoken lines in all, the limit is 26`);
    s.total = total;
  }
}

const route = parse(fs.readFileSync(scriptPath, 'utf8'));
validate(route);
if (errors.length) {
  console.error(errors.slice(0, 60).join('\n'));
  console.error(`${errors.length} problem(s)`);
  process.exit(1);
}

const bySlot = (slot) => route.scenes.filter((s) => s.slot === slot);
const one = (slot) => {
  const a = bySlot(slot);
  if (a.length !== 1) throw new Error(`${slot}: ${a.length} scenes, expected 1`);
  return a[0];
};
const dates = bySlot('date');
const list = (ss, ind) => ss.map((s) => sceneTs(s, ind)).join('\n');
const first3 = dates.filter((d) => /-date-[123]$/.test(d.id));
const more = dates.filter((d) => !/-date-[123]$/.test(d.id));
if (first3.length !== 3) throw new Error('the first three dates are needed');

const gen = [];
gen.push(`export const SUITOR: Suitor = {`, `  placeId: ${q(route.placeId)},`, `  courtedBy: ${q(route.courtedBy)},`);
gen.push(`  confess: ${sceneTs(one('confess'), 2).trimStart()}`);
gen.push(`  dates: [`, list(first3, 4), `  ],`);
if (more.length) gen.push(`  moreDates: [`, list(more, 4), `  ],`);
if (bySlot('again').length) gen.push(`  again: [`, list(bySlot('again'), 4), `  ],`);
gen.push(`  proposal: ${sceneTs(one('proposal'), 2).trimStart()}`);
if (bySlot('good').length) gen.push(`  endings: {`, `    good: ${sceneTs(one('good'), 4).trimStart()}`, `    later: ${sceneTs(one('later'), 4).trimStart()}`, `  },`);
if (bySlot('mend').length) gen.push(`  mends: [`, list(bySlot('mend'), 4), `  ],`);
gen.push(`  vows: ${sceneTs(one('vows'), 2).trimStart()}`);
gen.push(`  daily: [`, list(bySlot('daily'), 4), `  ],`);
if (bySlot('story').length) gen.push(`  story: [`, list(bySlot('story'), 4), `  ],`);
gen.push(`};`, ``, `/** Married, the learner down in the town: ${route.placeId} rings from Westbay. */`, `export const PHONE: readonly RomanceScene[] = [`, list(bySlot('phone'), 2), `];`);
const generated = gen.join('\n');

const stats = {};
for (const s of route.scenes) stats[s.slot] = (stats[s.slot] ?? 0) + s.total;
const total = Object.values(stats).reduce((a, b) => a + b, 0);
console.log(`${id}: ${route.scenes.length} scenes, ${total} spoken lines (every branch)`, stats);

if (flags.includes('--check')) process.exit(0);

// the data file
let src = fs.readFileSync(dataPath, 'utf8');
if (!src.includes('// <<generated')) {
  // first run on a file: wrap what is there (SUITOR to the end of PHONE) in the markers
  const i = src.indexOf('export const SUITOR');
  const ph = src.indexOf('export const PHONE');
  const j = ph < 0 ? -1 : src.indexOf('\n];', ph);
  if (i < 0 || j < 0) throw new Error('no SUITOR / PHONE to wrap in ' + dataPath);
  src = src.slice(0, i) + '// <<generated\n' + src.slice(i, j + 4) + '\n// >>generated' + src.slice(j + 4);
}
const a = src.indexOf('// <<generated');
const b = src.indexOf('// >>generated');
if (a < 0 || b < 0) throw new Error('markers missing in ' + dataPath);
fs.writeFileSync(dataPath, src.slice(0, a) + '// <<generated by scripts/men-routes-gen.mjs from docs/drafts/men-routes-' + id + '-script.md (edit the script, or edit here and leave the script as the first version)\n' + generated + '\n' + src.slice(b));

// the dictionary: add what no town dictionary has yet
const known = new Map();
const dir = path.join(root, 'src/i18n/en/town');
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.ts') || f === path.basename(dictPath)) continue;
  const mod = await import(pathToFileURL(path.join(dir, f)).href);
  for (const [k, v] of Object.entries(mod.default)) known.set(k, v);
}
const own = (await import(pathToFileURL(dictPath).href + '?t=' + Date.now())).default;
const add = [];
for (const [vi, en] of meanings) {
  if (Object.hasOwn(own, vi)) continue;
  if (known.has(vi)) continue; // already in another area: the same English (coverage.test.ts) is what that file says
  add.push(`  ${q(vi)}: ${q(en)},`);
}
const dict = fs.readFileSync(dictPath, 'utf8');
const end = dict.lastIndexOf('};');
fs.writeFileSync(dictPath, dict.slice(0, end) + add.join('\n') + (add.length ? '\n' : '') + dict.slice(end));
console.log(`dictionary: ${add.length} new entries`);
