#!/usr/bin/env node
/**
 * The top functions of a .cpuprofile, in text: node scripts/cpuprofile-top.mjs <file> [--from ms] [--to ms] [--n 30] [--under name]
 * Self time, and inclusive time (a function's own and all it called, recursion counted once). `--under`: only the samples
 * with that function on the stack, and the callers above it. Times are of the slowed CPU, as measured.
 */
import { readFileSync } from 'node:fs';
const a = process.argv.slice(2);
const opt = (n, d) => (a.includes('--' + n) ? a[a.indexOf('--' + n) + 1] : d);
const p = JSON.parse(readFileSync(a[0], 'utf8'));
const from = +opt('from', 0) * 1000, to = +opt('to', 1e9) * 1000, N = +opt('n', 30), under = opt('under', '');
const byId = new Map(p.nodes.map((n) => [n.id, n]));
for (const n of p.nodes) for (const c of n.children ?? []) byId.get(c).parent = n;
const name = (n) => `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`;
const self = new Map(), incl = new Map();
let t = 0, all = 0;
const add = (m, k, v) => m.set(k, (m.get(k) ?? 0) + v);
p.samples.forEach((id, i) => {
  const dt = Math.max(0, p.timeDeltas[i + 1] ?? 0);
  t += p.timeDeltas[i];
  if (t < from || t > to) return;
  const stack = [];
  for (let n = byId.get(id); n; n = n.parent) stack.push(n);
  if (/^\((idle|root|program)\)$/.test(stack[0].callFrame.functionName)) return;
  if (under && !stack.some((n) => n.callFrame.functionName === under)) return;
  all += dt;
  add(self, name(stack[0]), dt);
  for (const k of new Set(stack.map(name))) add(incl, k, dt);
});
const top = (m) => [...m].sort((x, y) => y[1] - x[1]).slice(0, N).map(([k, v]) => `${(v / 1000).toFixed(1).padStart(9)} ms  ${k}`).join('\n');
console.log(`busy ${(all / 1000).toFixed(0)} ms\n── self\n${top(self)}\n── inclusive\n${top(incl)}`);
