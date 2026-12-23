// Content checks for Westbay's jobs ("phi vụ", core/town/jobDoc.ts; docs/gta-plan.md §3, §12–13): every job
// document is well formed (every fact has its consequence and a rejoin and plays out, every junction is on a road,
// only Westbay's people, the new ones and the learner speak), the English follows the city's rules (docs/city.md §5),
// the notebook offers its answer, and the lines resolve as review cards.
import { describe, expect, it } from 'vitest';
import { decode, speakableFor } from '../../../core/decoder';
import { LONE_APOSTROPHE, SAPI_MISREAD } from '../../../core/decoder/sapiMisread';
import { cityPerson } from '../../../core/town/cityPeople';
import { fillLine, noteAnswer, noteOptions, timeSide, timeWords } from '../../../core/town/job';
import { evalCond, saidNow, wellFormed, type CondState, type JobDoc, type Step } from '../../../core/town/jobDoc';
import { judgeTyped } from '../../../core/town/typing';
import { SCENE_VOICES } from '../../../core/town/sceneTypes';
import { CAST_VOICES } from '../../../core/town/voices';
import { CITY_PLACE_IDS, CITY_ROWS } from '../../cityWorld';
import { SENTENCES } from '../../sentences';
import { CITY_SCENES } from '../index';
import { CREW_CUT } from '../../../core/town/crew';
import { FAME_ASK_MAX, FAME_GRADE, JOB_FAME } from '../../../core/town/fame';
import { findStreet } from '../../../core/town/jobPatrol';
import { westbayNet } from '../../../core/town/streets';
import { isJobSpot } from './spots';
import { allJobRefs, CITY_JOBS, jobLine, jobLineByRef } from './index';

const wordCount = (s: string): number => s.split(/\s+/).filter((w) => /[a-z]/i.test(w)).length;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const speaker = (who: string) => who === 'player' || !!cityPerson(who) || Object.hasOwn(SCENE_VOICES, who) || Object.hasOwn(CAST_VOICES, who);
const WORLD = {
  speaker,
  place: (id: string) => (CITY_PLACE_IDS as readonly string[]).includes(id) || isJobSpot(id),
  street: (name: string) => !!findStreet(westbayNet(), name),
  road: (x: number, y: number) => CITY_ROWS[y]?.[x] === '=',
};
type Notebook = Extract<Step, { kind: 'notebook' }>;
const notebooksOf = (doc: JobDoc) => doc.steps.filter((s): s is Notebook => s.kind === 'notebook');
const entriesOf = (doc: JobDoc) => notebooksOf(doc).flatMap((n) => n.entries);

describe('the jobs', () => {
  it('a fame gate never shuts out a weak listener: the story played "messy" passes, all broken is asked for a little', () => {
    const by = new Map(CITY_JOBS.map((j) => [j.id, j]));
    const before = (id: string, seen = new Set<string>()): Set<string> => {
      const j = by.get(id)!;
      for (const p of [j.after, ...(j.afterAll ?? [])]) {
        if (!p || seen.has(p)) continue;
        seen.add(p);
        before(p, seen);
      }
      return seen;
    };
    const gated = CITY_JOBS.filter((j) => j.needs?.fame);
    expect(gated.map((j) => j.id).sort()).toEqual(Object.keys(JOB_FAME).sort());
    for (const j of gated) {
      const fame = j.needs!.fame!;
      expect(fame, j.id).toBe(JOB_FAME[j.id]);
      const story = before(j.id);
      // the story alone, every job "messy": enough
      expect(story.size * FAME_GRADE.messy, j.id).toBeGreaterThanOrEqual(fame);
      // every job broken: a small ask, never the whole city
      const ask = fame - story.size * FAME_GRADE.broken;
      expect(ask, j.id).toBeGreaterThan(0);
      expect(ask, j.id).toBeLessThanOrEqual(FAME_ASK_MAX);
      // and the jobs beside the story that are open by then cover it even when they end broken too
      const beside = CITY_JOBS.filter((o) => o.id !== j.id && !story.has(o.id) && !o.needs?.fame && [...before(o.id)].every((p) => story.has(p)));
      expect(beside.length * FAME_GRADE.broken, j.id).toBeGreaterThanOrEqual(ask);
    }
  });
  it('Act I in its order, with unique orders; the chain points at jobs that exist, never in a loop', () => {
    const ids = CITY_JOBS.map((j) => j.id);
    const act = ['job-m2', 'job-half5', 'job-chip', 'job-three', 'job-delaney'];
    for (const id of [...act, 'job-ferry']) expect(ids).toContain(id);
    expect(act.map((a) => ids.indexOf(a))).toEqual(act.map((a) => ids.indexOf(a)).sort((x, y) => x - y));
    expect(new Set(CITY_JOBS.map((j) => j.order)).size).toBe(CITY_JOBS.length);
    const byId = new Map(CITY_JOBS.map((j) => [j.id, j]));
    for (const j of CITY_JOBS) {
      if (j.after) expect(byId.has(j.after), `${j.id} after ${j.after}`).toBe(true);
      const seen = new Set<string>();
      for (let k: JobDoc | undefined = j; k?.after; k = byId.get(k.after)) {
        expect(seen.has(k.id), `${j.id}: the chain loops`).toBe(false);
        seen.add(k.id);
      }
    }
    expect(['job-half5', 'job-chip', 'job-three', 'job-delaney'].map((j) => byId.get(j)?.after)).toEqual(['job-m2', 'job-half5', 'job-chip', 'job-three']);
    expect(byId.get('job-ferry')?.side).toBe(true);
    // the engine's samples for Act II (gta-plan §17): a crew, a voice message, two clues
    expect(byId.get('job-chip')?.crew?.roles.map((r) => r.who)).toEqual(['jun', 'phone']);
    expect(byId.get('job-delaney')?.steps.some((s) => s.kind === 'notebook' && s.via === 'voicemail')).toBe(true);
    // Act III (gta-story-3 §7): forged lines say who really said them; job 6 keeps its ending as a flag; picks say why
    const act3 = CITY_JOBS.filter((j) => j.id.startsWith('job-') && ['job-forged', 'job-twomarcus', 'job-samcall', 'job-tomcall', 'job-live'].includes(j.id));
    for (const j of act3) expect(j.lines.some((l) => l.as), j.id).toBe(true);
    const live = byId.get('job-live')!;
    expect(live.steps.filter((s) => s.kind === 'flag').map((s) => (s.kind === 'flag' ? s.set : ''))).toEqual(['end-best', 'end-middle', 'end-worst', 'tess-paid']);
    expect(byId.get('job-twomarcus')!.steps.some((s) => s.kind === 'pick' && Object.keys(s.why ?? {}).length === 2)).toBe(true);
    // the finale is not another "detail heard, official rules" (gta-story-3 §4.6): no pick, no spot; Kemp is there
    expect(live.steps.some((s) => s.kind === 'pick' || s.kind === 'spot')).toBe(false);
    expect(live.lines.some((l) => l.who === 'kemp')).toBe(true);
    // the row at night is watched by Bayline's guard car, not the police (gta-story-2 §3): every job's patrol is Kemp's
    const patrols = CITY_JOBS.flatMap((j) => j.steps.filter((s) => s.kind === 'patrol').map((s) => [j.id, s.kind === 'patrol' ? s.by : undefined] as const));
    expect(patrols.map(([j]) => j).sort()).toEqual(['job-crossed', 'job-crossed', 'job-dumplings', 'job-night']);
    for (const [j, by] of patrols) expect(by, j).toBe('bayline');
  });
  it('the acts in story order: Act I waits for the end of Part 2, every later job chains back to it, each act after the one before', () => {
    const byId = new Map(CITY_JOBS.map((j) => [j.id, j]));
    // gta-story.md §3: Act I opens once the main story's second part was heard through (the gatehouse is its last scene)
    expect(byId.get('job-m2')!.opens).toContain('cs-bigdeal-6');
    // every job of the story and of the side chains reaches job 1 by its chain, so none can be started before Part 2 ends
    const root = (j: JobDoc): string => (j.after ? root(byId.get(j.after)!) : j.id);
    for (const j of CITY_JOBS) if (!j.side) expect(root(j), j.id).toBe('job-m2');
    // each act opens on the last job of the act before
    expect(byId.get('job-sale')!.after).toBe('job-hearing');
    expect(byId.get('job-forged')!.after).toBe('job-warehouse');
    // the only job outside the chain is the M0 sample, and it is a side job
    expect(CITY_JOBS.filter((j) => j.side).map((j) => j.id)).toEqual(['job-ferry']);
  });
  it("job 6's three endings: exactly one flag for Shona kept or not and every number kept; a loss stays lost after a replay", () => {
    const live = CITY_JOBS.find((j) => j.id === 'job-live')!;
    const flags = live.steps.filter((s): s is Extract<Step, { kind: 'flag' }> => s.kind === 'flag');
    // each of Act III's five: the flag its right choice leaves, and the consequence its wrong choice leaves
    const five = [
      ['job-forged:kept-tess', 'job-forged:hit:fooled'],
      ['job-twomarcus:kept-marcus', 'job-twomarcus:hit:silent'],
      ['job-samcall:asked-dog', 'job-samcall:hit:gave'],
      ['job-splice:knows-plan', 'job-splice:hit:cut'],
      ['job-tomcall:kept-tom', 'job-tomcall:hit:letter'],
    ] as const;
    const expected = (n: number, shona: boolean) => (shona ? (n >= 3 ? 'end-best' : 'end-middle') : n >= 3 ? 'end-middle' : 'end-worst');
    for (let kept = 0; kept <= 5; kept++)
      for (let replayed = 0; replayed + kept <= 5; replayed++)
        for (const shona of [true, false]) {
          // the first `kept` chosen right; the next `replayed` lost once, then chosen right on a replay (both left behind)
          const past = new Set<string>([...five.slice(0, kept + replayed).map(([k]) => k), ...five.slice(kept, kept + replayed).map(([, h]) => h)]);
          const state: CondState = { note: () => ({ value: undefined, right: false, early: false, late: false }), flags: new Set(), hits: new Set(shona ? [] : ['train']), past: (r) => past.has(r), heat: 0 };
          expect(flags.filter((f) => evalCond(f.if!, state)).map((f) => f.set), `${kept} kept, ${replayed} replayed, Shona ${shona}`).toEqual([expected(kept, shona)]);
        }
  });
});

describe.each(CITY_JOBS.map((j) => [j.id, j] as const))('job %s', (_, job) => {
  it('is well formed: lines said, speakers allowed, places on the map, junctions on roads, every fact with its consequence and rejoin, played out', () => {
    expect(wellFormed(job, WORLD)).toEqual([]);
  });

  it('has its lines under its own prefix; a town resident speaks only lines that can be clipped (no {time})', () => {
    for (const l of job.lines) {
      expect(l.id.startsWith(`${job.id}-`), l.id).toBe(true);
      if (l.who !== 'player' && Object.hasOwn(CAST_VOICES, l.who)) expect(l.text.includes('{time}'), `${l.id}: a resident's line is a clip`).toBe(false);
    }
  });

  it('plain spoken English, 3–16 words, decodable, SAPI-safe, with the appointment filled in at its longest', () => {
    for (const raw of job.lines) {
      const l = fillLine(raw, 23 * 60 + 45, job.clock);
      expect(l.text, l.id).toBe(l.text.trim());
      expect(l.text, l.id).toMatch(/^[A-Za-z0-9 ,.?!'-]+$/);
      expect(l.text, l.id).toMatch(/[.?!]$/);
      const n = wordCount(l.text);
      expect(n, `${l.id}: ${l.text}`).toBeGreaterThanOrEqual(3);
      expect(n, `${l.id}: ${l.text}`).toBeLessThanOrEqual(16);
      expect(decode(l.text).tokens.length, l.id).toBeGreaterThan(0);
      const sent = speakableFor(l.text, l.say);
      expect(sent, `${l.id}: ${sent}`).not.toMatch(SAPI_MISREAD);
      expect(sent, `${l.id}: ${sent}`).not.toMatch(LONE_APOSTROPHE);
      expect(l.vi.trim().length, l.id).toBeGreaterThan(0);
      expect(l.vi.includes('{time}'), l.id).toBe(false);
    }
    expect(timeWords(23 * 60 + 45)).toBe('quarter to twelve');
  });

  it('copies no dictation sentence and no line of the city scenes', () => {
    const taken = new Set([...SENTENCES.map((s) => norm(s.text)), ...CITY_SCENES.flatMap((s) => s.lines.map((l) => norm(l.text)))]);
    for (const l of job.lines) expect(taken.has(norm(l.text)), `${l.id}: ${l.text}`).toBe(false);
  });

  it('each notebook: two to four entries (two or more in all), three different ways each, the answer among them, each said in its briefing', () => {
    const nbs = notebooksOf(job);
    expect(entriesOf(job).length).toBeGreaterThanOrEqual(2);
    for (const nb of nbs) {
    expect(nb.entries.length).toBeGreaterThanOrEqual(2);
    expect(nb.entries.length).toBeLessThanOrEqual(4);
    const call = nb.call.map((x) => (typeof x === 'string' ? x : x.line));
    for (const e of nb.entries) {
      expect(call, e.key).toContain(e.line);
      if (e.key === 'time') {
        expect(jobLine(e.line)?.line.text).toContain('{time}');
        continue;
      }
      expect(e.options).toHaveLength(3);
      expect(new Set(e.options.map((o) => o.value)).size).toBe(3);
      expect(e.options.map((o) => o.value)).toContain(e.answer);
    }
    }
  });

  it('a pickup or a ride led by an entry leads every one of its values somewhere on the map, the answer to the right place', () => {
    const entries = entriesOf(job);
    for (const s of job.steps) {
      if ((s.kind === 'pickup' || s.kind === 'ride') && s.entry) {
        const e = entries.find((x) => x.key === s.entry)!;
        for (const o of e.options) expect(WORLD.place(s.places![o.value]), `${s.kind} ${o.value}`).toBe(true);
        expect(s.places![e.answer]).toBe(s.place);
      }
    }
  });

  it('the crew: a Westbay person opened by talks that exist, a town resident by hearts and riding along, a named cut', () => {
    for (const r of job.crew?.roles ?? []) {
      expect((Object.values(CREW_CUT) as number[]).includes(r.cut), `${r.who}: a cut of CREW_CUT`).toBe(true);
      if (Object.hasOwn(CAST_VOICES, r.who)) {
        // a town resident has no body up here unless visiting: they ride along (or are not seen)
        expect('hearts' in r.opens, r.who).toBe(true);
        expect(r.with === undefined || r.with === 'ride', r.who).toBe(true);
      } else {
        expect(cityPerson(r.who), r.who).toBeDefined();
        expect('heard' in r.opens, r.who).toBe(true);
        if ('heard' in r.opens) for (const sid of r.opens.heard) expect(CITY_SCENES.some((x) => x.id === sid), sid).toBe(true);
      }
    }
  });

  it('threads alone: two key lines of threads nobody keeps start at least 3 s apart (catchable by ear)', () => {
    // as the engine times them (jobAudio lineSeconds + 0.6 s), with only the lines said whoever comes along
    const secs = (text: string) => 0.6 + text.split(/\s+/).length * 0.36 + 0.6;
    for (const st of job.steps.filter((s): s is Extract<Step, { kind: 'threads' }> => s.kind === 'threads')) {
      const starts: number[] = [];
      for (const t of st.tracks) {
        let at = 0;
        for (const x of t.lines) {
          if (typeof x !== 'string') continue;
          if ((t.key ?? []).includes(x) && t.consequence) starts.push(at);
          at += secs(job.lines.find((l) => l.id === x)!.text);
        }
      }
      starts.sort((p, q) => p - q);
      for (let i = 1; i < starts.length; i++) expect(starts[i] - starts[i - 1]).toBeGreaterThanOrEqual(3);
    }
  });
  it('a password is a chunk of the line it is said in, and typing it is judged right', () => {
    for (const s of job.steps) {
      if (s.kind !== 'password') continue;
      expect(jobLine(s.line)!.line.text.toLowerCase()).toContain(s.chunk);
      expect(judgeTyped(s.chunk, s.chunk).correct).toBe(true);
    }
  });
});

describe('job-crossed: the last call answers what was noted, whichever notebook was opened', () => {
  const doc = CITY_JOBS.find((j) => j.id === 'job-crossed')!;
  const MINUTE = 22 * 60 + 10;
  /** What the last step says after a run with `crew` that notes everything right but `wrong` (entry → the pick; as useCityJob keeps it). */
  const lastCall = (crew: string | null, wrong: Readonly<Record<string, string>> = {}): string[] => {
    const picks: Record<string, string> = {};
    const hits = new Set<string>();
    const s: CondState = {
      note: (key) => {
        const e = entriesOf(doc).find((x) => x.key === key);
        return { value: picks[key], right: !!e && picks[key] === noteAnswer(e, MINUTE), early: false, late: false };
      },
      flags: new Set(),
      hits,
      crew,
    };
    for (const nb of notebooksOf(doc)) {
      if (!evalCond(nb.if, s)) continue;
      for (const e of nb.entries) picks[e.key] = wrong[e.key] ?? noteAnswer(e, MINUTE);
      for (const f of doc.facts) if (nb.entries.some((e) => e.line === f.line && !s.note(e.key).right)) hits.add(f.consequence);
    }
    const last = doc.steps[doc.steps.length - 1];
    return last.kind === 'phone' ? saidNow(last.lines, s).map((id) => id.slice(-3)) : [];
  };
  it('both figures right: nobody says they were wrong', () => {
    for (const crew of [null, 'gus', 'phone']) expect(lastCall(crew), String(crew)).toEqual(['d02', 'd04']);
  });
  it('a figure noted wrong is told, only that one', () => {
    expect(lastCall(null, { floor: '14', date: '13' })).toEqual(['d01', 'd03']);
    expect(lastCall(null, { date: '13' })).toEqual(['d02', 'd03']);
    expect(lastCall('phone', { 'floor-t': '14' })).toEqual(['d01', 'd04']);
  });
  it('another wrong figure is neither quoted as fourteen thousand or the thirteenth, nor taken for the right one', () => {
    expect(lastCall(null, { floor: '4' })).toEqual(['d04']);
    expect(lastCall(null, { floor: '4', date: '3' })).toEqual([]);
    expect(lastCall('phone', { 'floor-t': '4', 'date-t': '3' })).toEqual([]);
  });
  it.each([
    ['floor', '4', /bốn mươi nghìn/],
    ['date', '3', /ngày ba mươi/],
  ])('%s: the debrief tells no call that whoever noted %s never heard, only the right one', (key, pick, right) => {
    // (the other entry noted right: the only line left is about that one)
    expect(lastCall(null, { [key]: pick })).toHaveLength(1);
    const { name, rejoin } = doc.consequences[key];
    expect(`${name} ${rejoin}`).not.toMatch(/claire|ashby|delaney|gọi|dời|xếp lịch/i);
    expect(rejoin).toMatch(right);
  });
});

describe('job-water: a time noted wrong, early or late, misses the start of the talk on the pier', () => {
  const doc = CITY_JOBS.find((j) => j.id === 'job-water')!;
  const MINUTE = 22 * 60 + 30;
  it('the debrief says that and not that the learner came late', () => {
    const e = entriesOf(doc).find((x) => x.key === 'time')!;
    const wrong = noteOptions(e, MINUTE, 0, doc.clock).map((o) => timeSide(Number(o.value), MINUTE)).filter((side) => side !== 'right');
    expect(wrong).toEqual(['early', 'early']);
    const pier = doc.steps.find((s) => s.kind === 'overhear')!;
    for (const side of wrong) expect(evalCond(pier.kind === 'overhear' ? pier.from?.if : undefined, { note: () => ({ value: '', right: false, early: side === 'early', late: side === 'late' }), flags: new Set(), hits: new Set() })).toBe(true);
    const { name, rejoin } = doc.consequences[doc.facts.find((f) => f.id === 'time')!.consequence];
    expect(`${name} ${rejoin}`).not.toMatch(/muộn|trễ|sớm/);
  });
});

describe('a reaction that quotes one wrong note is said only to who noted that', () => {
  const MINUTE = 18 * 60 + 45;
  /** Every line the scenes, calls, radio and greetings say in a run alone that notes everything right but one pick. */
  const said = (doc: JobDoc, key: string, pick: string): string[] => {
    const entries = entriesOf(doc);
    const s: CondState = {
      note: (k) => {
        const e = entries.find((x) => x.key === k);
        const right = e ? noteAnswer(e, MINUTE) : undefined;
        const value = k === key ? pick : right;
        const side = k === 'time' ? timeSide(Number(value), MINUTE) : 'right';
        return { value, right: !!e && value === right, early: side === 'early', late: side === 'late' };
      },
      flags: new Set(),
      hits: new Set(),
    };
    return doc.steps
      .filter((st) => !('if' in st) || evalCond(st.if, s))
      .flatMap((st) => (st.kind === 'scene' || st.kind === 'phone' || st.kind === 'radio' ? saidNow(st.lines, s) : st.kind === 'pickup' ? saidNow(st.greet, s) : []));
  };
  const job = (id: string) => CITY_JOBS.find((j) => j.id === id)!;
  // job, the note, the wrong pick the line quotes, the other wrong pick, the lines
  it.each([
    ['job-half5', 'copy', 'clean', 'cream', ['d02']],
    ['job-second', 'years', '18', 'few', ['c01']],
    ['job-second', 'back', 'sat730', 'sat8', ['c03']],
    ['job-night', 'lamp', 'slide', 'stairs', ['l03']],
    ['job-water', 'who', 'course', 'husband', ['d01', 'd02', 'd03']],
    ['job-fay1', 'first', '40', '14', ['w01']],
    ['job-fay1', 'second', '14', '30', ['w03']],
    ['job-fay1', 'third', '19', '9', ['w04']],
    ['job-fay2', 'third', 'ferry', 'meal', ['h07']],
    ['job-fay3', 'winner', '70', '7', ['b05']],
    ['job-fay3', 'hat', 'none', 'grey', ['b06']],
    ['job-prof2', 'ferry', '1014', '410', ['c1']],
    ['job-prof2', 'sang', 'sank', 'sat', ['c2']],
    ['job-prof3', 'box', 'n', 'e', ['k1']],
    ['job-prof3', 'shelf', 'first', 'thirteenth', ['k2']],
    ['job-prof3', 'day', 'tue', 'sat', ['k3']],
    ['job-hana1', 'room', '14', '40', ['h03']],
    ['job-hana2', 'weeks', '7', '17', ['f03']],
    ['job-hana2', 'finch', 'sorry4', 'sorry1', ['f04']],
    ['job-hana3', 'meet', '1030', '530', ['h03']],
    ['job-nell1', 'name', 'boyle', 'dale', ['h03']],
    ['job-nell2', 'tin', 'blue', 'drawer', ['h03']],
    ['job-nell3', 'cake', 'chocolate', 'melon', ['h04']],
    ['job-nell3', 'candles', '15', '5', ['h05']],
    ['job-odile3', 'side', 'left', 'stern', ['q02']],
    ['job-odile3', 'when', '50', '5', ['q04']],
    ['job-kit3', 'song', 'new', 'none', ['k02']],
  ])('%s, %s: said for %s, not for %s', (id, key, quoted, other, keys) => {
    const doc = job(id);
    const e = entriesOf(doc).find((x) => x.key === key)!;
    expect(e.options.map((o) => o.value).sort()).toEqual([e.answer, quoted, other].sort());
    const lines = keys.map((k) => `${id}-${k}`);
    expect(said(doc, key, quoted)).toEqual(expect.arrayContaining(lines));
    for (const pick of [other, e.answer]) expect(said(doc, key, pick).filter((l) => lines.includes(l)), pick).toEqual([]);
    // the debrief reports the consequence for the other pick too: it names nobody who did not react to that pick
    // (Kit plays the song whatever was noted)
    if (id === 'job-kit3') return;
    const plain = said(doc, key, e.answer);
    const reacted = said(doc, key, other).filter((l) => !plain.includes(l)).map((l) => jobLine(l)!.line.who);
    const { rejoin } = doc.consequences[doc.facts.find((f) => f.line === e.line)!.consequence];
    for (const who of lines.map((l) => jobLine(l)!.line.who)) {
      if (!reacted.includes(who)) expect(rejoin.toLowerCase(), other).not.toContain(who);
    }
  });
  // the other wrong pick hears the speaker say the right one again, in words they have used already
  it.each([
    ['job-prof2', 'ferry', '410', '02r'],
    ['job-prof2', 'sang', 'sat', '03r'],
    ['job-prof3', 'box', 'e', '02r'],
    ['job-prof3', 'shelf', 'thirteenth', '03r'],
    ['job-prof3', 'day', 'sat', '04r'],
    ['job-nell2', 'tin', 'drawer', 'c01r'],
  ])('%s, %s: who noted %s is put right by %s', (id, key, pick, line) => {
    const doc = job(id);
    for (const o of entriesOf(doc).find((x) => x.key === key)!.options) expect(said(doc, key, o.value).includes(`${id}-${line}`), o.value).toBe(o.value === pick);
  });
  it('the nurse and the doctor never praise a note that was wrong', () => {
    const nell1 = job('job-nell1');
    expect(said(nell1, 'name', 'doyle')).toContain('job-nell1-h05');
    for (const [key, pick] of [['name', 'boyle'], ['name', 'dale'], ['when', 'night'], ['when', 'both']]) expect(said(nell1, key, pick), pick).not.toContain('job-nell1-h05');
    const nell2 = job('job-nell2');
    expect(said(nell2, 'round', '910')).toContain('job-nell2-h05');
    for (const pick of ['950', '1009']) expect(said(nell2, 'round', pick), pick).not.toContain('job-nell2-h05');
  });
  it('a time noted too early is not answered as if it were late', () => {
    const at = (d: number) => String(MINUTE + d);
    const night = (d: number) => said(job('job-night'), 'time', at(d)).filter((l) => /-b0[23]$/.test(l));
    expect(night(30)).toEqual(['job-night-b02']);
    for (const d of [0, -30]) expect(night(d), String(d)).toEqual(['job-night-b03']);
    const ferry = (d: number) => said(job('job-ferry'), 'time', at(d)).includes('job-ferry-p02');
    expect([30, 0, -30].map(ferry)).toEqual([true, false, false]);
  });
  // where the line is needed whatever was noted (it says where the story goes on), every wrong option is what it quotes
  it.each([
    ['job-water', 'boat', 'b01', /bến 5$/],
    ['job-warehouse', 'box', 'n01', /^Thùng N/],
    ['job-odile2', 'boat', 't05', /^BETR[AE]L$/],
    ['job-hana1', 'colin', 'h04', /\bpal$/],
  ] as const)('%s, %s: %s is true for every wrong option', (id, key, line, quoted) => {
    const doc = job(id);
    const e = entriesOf(doc).find((x) => x.key === key)!;
    for (const o of e.options) {
      expect(quoted.test(o.label), o.label).toBe(o.value !== e.answer);
      expect(said(doc, key, o.value).includes(`${id}-${line}`), o.label).toBe(o.value !== e.answer);
    }
  });
});

describe('job-jonah2: what Bo says of the evening', () => {
  const doc = CITY_JOBS.find((j) => j.id === 'job-jonah2')!;
  const report = doc.steps.find((s) => s.kind === 'intent')!;
  const bo = (pick: number, more: string[] = []): string[] => {
    const o = report.kind === 'intent' ? report.options[pick] : null;
    const s: CondState = { note: () => ({ value: '', right: true, early: false, late: false }), flags: new Set(o?.flag ? [o.flag] : []), hits: new Set([...(pick ? ['plan'] : []), ...more]) };
    const last = doc.steps.at(-1)!;
    return last.kind === 'scene' && evalCond(last.if, s) ? saidNow(last.lines, s).map((l) => l.replace('job-jonah2-', '')) : [];
  };
  it('he never says Jonah had the room right when the learner named the small one', () => {
    expect(report.kind === 'intent' && report.options.map((o) => jobLine(o.say)!.line.text.split(' ').slice(0, 3).join(' '))).toEqual(['The big room', 'The small room', 'The big room']);
    expect([0, 1, 2].map((i) => bo(i))).toEqual([['k01'], [], ['k02', 'k03']]);
  });
  it('nor that Mia asked him in the end when the story may end with "next Thursday"', () => {
    expect(bo(2, ['door', 'ask'])).toEqual(['k02']);
    expect(bo(0, ['door', 'ask'])).toEqual(['k01']);
    expect(bo(0, ['door', 'ask', 'noticed'])).toEqual([]);
  });
});

describe('job-warehouse: a start noted too early', () => {
  it('is explained as that, not as coming in late', () => {
    const doc = CITY_JOBS.find((j) => j.id === 'job-warehouse')!;
    const time = doc.facts.find((f) => f.id === 'time')!;
    const { name, rejoin } = doc.consequences[time.early!];
    expect(name).toMatch(/^Ghi giờ sớm/);
    expect(`${name} ${rejoin}`).not.toMatch(/muộn|lỡ|vào sau/);
  });
});

describe('job-jonah3', () => {
  it('asked again where he will be, Jonah says the place', () => {
    const [nb] = notebooksOf(CITY_JOBS.find((j) => j.id === 'job-jonah3')!);
    expect(nb.repeat!.where.map((id) => jobLine(id)!.line.text).join(' ')).toMatch(/night market/);
  });
});

describe('job lines as review cards', () => {
  it('every ref resolves to a line, a templated line with its time filled in', () => {
    const all = allJobRefs();
    expect(new Set(all).size).toBe(all.length);
    for (const ref of all) {
      const found = jobLineByRef(ref);
      expect(found, ref).toBeDefined();
      expect(found!.line.text.includes('{time}'), ref).toBe(false);
    }
    expect(jobLineByRef('job-ferry-c04')).toBeUndefined();
    expect(jobLineByRef('job-ferry-c04-t1845')?.line.text).toBe("Be there at quarter to seven. He's got a ferry to catch.");
    expect(jobLineByRef('job-m2-12-t1915')?.line.text).toBe("Say quarter past seven, if that's alright. I'll be in a navy coat.");
    expect(jobLineByRef('cafe-1-01')).toBeUndefined();
  });
});
