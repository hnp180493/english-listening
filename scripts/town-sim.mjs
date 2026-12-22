#!/usr/bin/env node
/**
 * Plays "Thị trấn" and Westbay for made-up learners through the game's real rules and prints what happened
 * (docs/town.md §53). Pure node: no browser, no dev server, nothing of a real learner is read or written.
 *
 *   node scripts/town-sim.mjs                      27 learners, 30 days each (two or three minutes on a busy machine)
 *   node scripts/town-sim.mjs --full              every mix of minutes and understanding (39)
 *   node scripts/town-sim.mjs --only court         runs whose name contains "court"
 *   node scripts/town-sim.mjs --days 45 --seeds 3  longer, and three seeds a profile
 *   node scripts/town-sim.mjs --trace all-30-75    one run, day by day
 *   node scripts/town-sim.mjs --json out.json      the raw results too
 *
 * A run is a guess about a person driving real functions: xu, level and hearts are a game score, never a measurement
 * of anybody's listening.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

const OUT = resolve('node_modules/.town-sim');

if (!isMainThread) {
  // one run after another, each on a freshly loaded game (its stores keep what they read)
  const { openSimWorld, SIM_DEVICE } = await import('../src/core/town/sim/world.ts');
  let n = 0;
  parentPort.on('message', async ({ i, run }) => {
    const start = new Date(2027, 0, 4, 20, 0, 0).getTime(); // a Monday evening
    const world = openSimWorld(start, { 'nghe-noi-am:device-id': JSON.stringify(SIM_DEVICE) });
    try {
      const { simulate } = await import(`${workerData.player}?run=${n++}`);
      parentPort.postMessage({ i, result: simulate(run.profile, run.seed, run.days, start, world.set) });
    } catch (e) {
      parentPort.postMessage({ i, error: String(e?.stack ?? e) });
    } finally {
      world.close();
    }
  });
}

function grid(days, seeds, full) {
  const runs = [];
  const add = (name, profile) => {
    for (let seed = 1; seed <= seeds; seed++) runs.push({ name: seeds > 1 ? `${name}#${seed}` : name, profile, seed, days });
  };
  for (const style of ['court', 'all', 'jobs'])
    for (const minutes of [15, 30, 45])
      for (const pct of [60, 75, 90]) if (full || minutes === 30 || pct === 75) add(`${style}-${minutes}-${pct}`, { minutes, understood: pct / 100, style, ...(style === 'jobs' ? {} : { target: 'cafe' }) });
  for (const who of ['friend', 'office', 'clinic', 'park', 'cinema', 'tess', 'claire', 'priya', 'amira']) add(`court-30-75-${who}`, { minutes: 30, understood: 0.75, style: 'court', target: who });
  add('court-45-75-sleeper', { minutes: 45, understood: 0.75, style: 'court', target: 'cafe', sleeper: true });
  // somebody with the house already, courting the next person: with and without the bed
  add('court-45-75-settled', { minutes: 45, understood: 0.75, style: 'court', target: 'cafe', settled: true });
  add('court-45-75-settled-sleeper', { minutes: 45, understood: 0.75, style: 'court', target: 'cafe', settled: true, sleeper: true });
  return runs;
}

async function main() {
  const { build } = await import('vite');
  const { beGentle } = await import('./gentle.mjs');
  beGentle();
  const args = process.argv.slice(2);
  const opt = (name, fallback) => {
    const i = args.indexOf(`--${name}`);
    return i < 0 ? fallback : args[i + 1];
  };
  const trace = opt('trace', null);
  const only = trace ?? opt('only', '');
  let runs = grid(Number(opt('days', 30)), Number(opt('seeds', 1)), args.includes('--full'));
  runs = trace ? runs.filter((r) => r.name === trace).slice(0, 1) : runs.filter((r) => r.name.includes(only));
  if (!runs.length) throw new Error(`no run is called ${only}`);
  mkdirSync(OUT, { recursive: true });
  // one file, so that importing it again under another query is the whole game again, unread
  await build({ configFile: false, root: resolve('.'), logLevel: 'error', publicDir: false, build: { ssr: resolve('src/core/town/sim/player.ts'), outDir: OUT, emptyOutDir: true, minify: false, rolldownOptions: { output: { format: 'es', entryFileNames: 'player.mjs', codeSplitting: false } } } });
  const results = await play(runs, Number(opt('workers', 4)));
  if (opt('json', null)) writeFileSync(resolve(opt('json')), JSON.stringify(runs.map((r, i) => ({ name: r.name, ...results[i] }))));
  if (trace) printTrace(results[0]);
  else printGrid(runs.map((r, i) => ({ name: r.name, r: results[i] })));
}

function play(runs, count) {
  const results = [];
  let next = 0;
  const player = pathToFileURL(resolve(OUT, 'player.mjs')).href;
  return Promise.all(
    Array.from({ length: Math.min(count, runs.length) }, () => new Promise((done, fail) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { player } });
      const give = () => {
        if (next < runs.length) w.postMessage({ i: next, run: runs[next++] });
        else void w.terminate().then(done);
      };
      w.on('error', fail);
      w.on('message', ({ i, result, error }) => {
        if (error) fail(new Error(`${runs[i].name}: ${error}`));
        results[i] = result;
        process.stderr.write(`${runs[i].name} `);
        give();
      });
      give();
    })),
  ).then(() => results);
}

// ───────────────────────── what is printed ─────────────────────────

const WESTBAY = new Set(['city', 'cityAgain', 'chapter', 'outing', 'taxi', 'workShift', 'job', 'dispatch', 'word', 'report']);
const sum = (days, pick) => {
  const out = {};
  for (const d of days) for (const [k, v] of Object.entries(pick(d))) out[k] = (out[k] ?? 0) + v;
  return out;
};
const total = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ');
const table = (head, rows) => {
  console.log(`| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|`);
  for (const r of rows) console.log(`| ${r.join(' | ')} |`);
  console.log('');
};

function printGrid(all) {
  const day = (r, id) => r.firsts[id]?.day ?? '–';
  console.log('\n## Xu\n');
  table(['run', 'xu/day d1–7', 'd8+', 'per min', 'Westbay %', 'left idle at the end', 'last thing bought', 'nothing left to buy', 'last title (day)', 'speech end', 'café tier end', 'tasks done/shown'], all.map(({ name, r }) => {
    const e = sum(r.days, (d) => d.earned);
    const west = Object.entries(e).filter(([k]) => WESTBAY.has(k)).reduce((n, [, v]) => n + v, 0);
    const rate = (ds) => (ds.length ? Math.round(ds.reduce((n, d) => n + total(d.earned), 0) / ds.length) : '–');
    const bought = Object.entries(r.firsts).filter(([k]) => k.startsWith('buy:') || k.startsWith('build:')).sort((a, b) => b[1].day - a[1].day)[0];
    return [name, rate(r.days.slice(0, 7)), rate(r.days.slice(7)), (total(e) / r.days.length / r.profile.minutes).toFixed(1), Math.round((100 * west) / Math.max(1, total(e))), r.end.balance, bought ? `${bought[0].split(':')[1]} (${bought[1].day})` : '–', day(r, 'out:shop'), day(r, 'level:6'), r.days.at(-1).speech, r.days.at(-1).cafeTier, `${r.tasksDone}/${r.tasksShown}`];
  }));
  console.log('## Courting (real days)\n');
  table(['run', 'confess', 'date1', 'date2', 'date3', 'last date', 'proposal', 'wedding', 'baby', 'minutes her next step was waiting, by why', 'romance+gift min %'], all.filter(({ r }) => r.profile.target).map(({ name, r }) => {
    const m = sum(r.days, (d) => d.minutes);
    const dates = Object.entries(r.firsts).filter(([k]) => /^step:date\d+$/.test(k)).sort((a, b) => Number(a[0].slice(9)) - Number(b[0].slice(9)));
    const last = dates.at(-1);
    return [name, day(r, 'step:confess'), day(r, 'step:date1'), day(r, 'step:date2'), day(r, 'step:date3'), last ? `${last[0].slice(5)} (${last[1].day})` : '–', day(r, 'step:proposal'), day(r, 'step:wedding'), day(r, 'step:baby'), top(sum(r.days, (d) => d.waits), 5), Math.round((100 * ((m.romance ?? 0) + (m.gift ?? 0) + (m.hug ?? 0) + (m.max ?? 0))) / total(m))];
  }));
  console.log('## When things open (real days)\n');
  const marks = ['tile:delivery', 'tile:fish', 'tile:gifts', 'tile:farm', 'tile:garage', 'tile:case', 'city', 'job:job-m2', 'dispatch', 'buy:hideout', 'job:job-half5', 'job:job-delaney', 'job:job-hearing', 'job:job-warehouse', 'job:job-live', 'out:episodes-open', 'out:cases', 'out:city-scenes', 'out:seasons', 'out:jobs'];
  table(['run', ...marks, 'built', 'town lots done', 'jobs', 'fame'], all.map(({ name, r }) => {
    const lots = Object.entries(r.firsts).filter(([k]) => k.startsWith('build:')).map(([, v]) => v.day);
    return [name, ...marks.map((m) => day(r, m)), r.end.built, lots.length ? Math.max(...lots) : '–', r.end.jobs, r.end.fame];
  }));
  console.log('## Xu a minute of each thing, over every run (minutes with the walk)\n');
  const earned = {};
  const minutes = {};
  for (const { r } of all) for (const [to, from] of [[earned, sum(r.days, (d) => d.earned)], [minutes, sum(r.days, (d) => d.minutes)]]) for (const [k, v] of Object.entries(from)) to[k] = (to[k] ?? 0) + v;
  table(['thing', 'xu', 'minutes', 'xu/min'], Object.keys({ ...earned, ...minutes }).sort((a, b) => (earned[b] ?? 0) - (earned[a] ?? 0)).map((k) => [k, Math.round(earned[k] ?? 0), Math.round(minutes[k] ?? 0), minutes[k] ? ((earned[k] ?? 0) / minutes[k]).toFixed(1) : '–']));
  const dead = sum(all.map(({ r }) => r), (r) => r.deadTasks);
  const cafe = all.reduce((c, { r }) => [c[0] + r.cafe.served, c[1] + r.cafe.late], [0, 0]);
  console.log(`Dead daily tasks: ${JSON.stringify(dead)}; café: ${cafe[1]} of ${cafe[0]} customers out of patience; idle minutes: ${all.filter(({ r }) => r.days.some((d) => d.idle)).map(({ name, r }) => `${name} ${Math.round(r.days.reduce((n, d) => n + d.idle, 0))}`).join(', ') || 0}`);
}

function printTrace(r) {
  const short = (o) => Object.entries(o).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ') || '–';
  table(['day', 'game days', 'balance', 'hearts', 'level', 'speech', 'café', 'earned', 'spent', 'minutes', 'waits'], r.days.map((d) => [d.day, d.gameDays, d.balance, d.hearts, d.xp, d.speech, d.cafeTier, short(d.earned), short(d.spent), short(d.minutes), short(d.waits)]));
  console.log(Object.entries(r.firsts).map(([k, v]) => `${k} ${v.day}/${v.game}`).join(' · '));
  console.log(JSON.stringify(r.end));
}

if (isMainThread) await main();
