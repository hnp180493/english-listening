// A seeded simulation of the town's one shared life (docs/town.md "State consistency sim", 2026-12-18). Two bugs the owner hit
// had one shape: two parts of the game disagreeing about one fact (Zoe broken up in the store but the chat said dating; Max's
// shop shut but the guide pointed at him). So: play the town with random but LEGAL choices through the real store functions
// (dates, confessions, Max's S1–S8 and their variants, break-ups, getting back together, quarrels made up in words, days
// passing with the page closed) and after EVERY step ask every reader of the state the same question and demand one answer.
// Fast run: a few seeds; SIM_SEEDS=200 SIM_STEPS=600 for a long one; SIM_SEED=n replays one seed (the failure prints its seed
// and the step list up to it, which is already the shortest prefix that fails).
import { afterEach, beforeEach, describe, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';

// (the project's tsconfig has no node types: the env is read through globalThis)
const ENV = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const P = STORAGE_PREFIX;
const DEVICE = 'd-test0001';
const SEEDS = Number(ENV.SIM_SEEDS ?? 3);
const STEPS = Number(ENV.SIM_STEPS ?? 80);
const ONLY = ENV.SIM_SEED ? Number(ENV.SIM_SEED) : null;
const T = new Date(2026, 11, 1, 9).getTime();
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };

let map: Map<string, string>;
beforeEach(() => {
  map = new Map();
  const storage = {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
  map.set(P + KEYS.deviceId, JSON.stringify(DEVICE));
  vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {}, removeEventListener: () => {} });
  vi.useFakeTimers({ now: T, toFake: ['Date'] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function load() {
  vi.resetModules();
  const [life, store, rom, mx, maxClock, town, progress, friendship, rb, breakup, mood, moodStore, ctx, prompt, send, overview, eb, blockFor, quests, shell, clock, mem, romData, ep] = await Promise.all([
    import('./life'),
    import('./lifeStore'),
    import('./romance'),
    import('./maxDrama'),
    import('./maxClock'),
    import('./store'),
    import('./progress'),
    import('./friendship'),
    import('./romanceBranch'),
    import('./breakup'),
    import('./mood'),
    import('./moodStore'),
    import('../../features/chat/context'),
    import('../chat/prompt'),
    import('../chat/send'),
    import('./overview'),
    import('./episodeBlock'),
    import('../../features/town/blockFor'),
    import('../../features/town/quests'),
    import('../../features/town/shellModel'),
    import('./clockMath'),
    import('../chat/memory'),
    import('../../data/romance'),
    import('./episodes'),
  ]);
  return { life, store, rom, mx, maxClock, town, progress, friendship, rb, breakup, mood, moodStore, ctx, prompt, send, overview, eb, blockFor, quests, shell, clock, mem, romData, ep };
}

const DRAMA_ONLY_WITH_PARTNER = new Set(['daily', 'kid', 'baby', 'promise', 'tell', 'cool', 'meet', 'cold', 'apology', 'birthday', 'separation', 'mediation', 'consider', 'parting', 'anniv-tell', 'anniversary', 'anniv-forgot', 'break-up', 'date', 'proposal', 'confront']);

class Fail extends Error {}

async function play(seed: number): Promise<void> {
  const m = await load();
  const rand = rng(seed);
  const pick = <X,>(xs: readonly X[]): X => xs[Math.floor(rand() * xs.length)]!;
  const D = m.clock.GAME_DAY_MS;
  const log: string[] = [];
  let now = T;
  const at = (t: number) => {
    now = Math.round(t);
    vi.setSystemTime(now);
  };
  const fail = (why: string): never => {
    throw new Fail(`seed ${seed}: ${why}\n  steps:\n${log.map((l, i) => `   ${i + 1}. ${l}`).join('\n')}`);
  };
  const must = (ok: unknown, why: string): void => {
    if (!ok) fail(why);
  };

  m.store.saveProfile(ME, now);
  const dataTown = await import('../../data/town');
  // the town's own people (Westbay's four are met in the city, which this sim does not walk)
  const courtable = m.romData.suitorsFor('male').map((s) => s.placeId).filter((id) => dataTown.townPlace(id));
  // a learner who has listened for weeks: every courtable person is a close friend, their stories heard, xu to spend
  let p = m.town.loadTownProgress();
  for (const who of courtable) {
    p = m.friendship.addFriendPoints(p, who, 1200, DEVICE).progress;
    for (let i = 1; i <= 6; i++) p = m.progress.updateEpisode(p, `${who}-${i}`, (e) => ({ ...e, stage: 1, at: T, okAt: T }));
  }
  p = m.progress.addEarned(p, DEVICE, 100000);
  m.town.commitTown(p, now);

  // every house of the town built (Zoe's cinema, Max's shop…), paid with xu earned
  for (const who of [...courtable, m.mx.MAX]) m.town.buyTownItem(who);
  const life = () => m.store.loadTownLife();
  const progress = () => m.town.loadTownProgress();
  const everyone = [...new Set([...courtable, m.mx.MAX, 'square', 'clinic'])];

  // ───────────────────────── what every reader must agree on ─────────────────────────
  const timing: Record<string, number> = {};
  const timed = <X,>(k: string, f: () => X): X => {
    const t0 = performance.now();
    try {
      return f();
    } finally {
      timing[k] = (timing[k] ?? 0) + performance.now() - t0;
    }
  };
  /** The people the last move was about, and two at random: the chat's prompt is the heavy reader. */
  const touched = new Set<string>();
  function readers(what: string): void {
    const watch = new Set([...touched, pick(everyone), pick(everyone), m.mx.ZOE]);
    touched.clear();
    const l = life();
    const rel = m.life.relationsOf(l, now);
    const prog = progress();
    const clock = m.maxClock.liveMaxClock(now);
    const activeWho = new Set(rel.active.map((u) => u.who));
    for (const who of everyone) {
      const unions = rel.unions.filter((u) => u.who === who);
      const u = unions[unions.length - 1];
      const stage = !u ? 'none' : u.stage === 'over' ? 'ex' : u.stage;
      const tag = `${what} | ${who} (${stage})`;

      // 1. the chat prompt's relationship line vs the romance store
      const c = watch.has(who) ? timed('chatctx', () => m.ctx.buildChatContext(who, prog, l, now)) : null;
      if (c) {
        must(c.relation === stage, `${tag}: chat relation ${c.relation} ≠ book ${stage}`);
        if (stage === 'ex') {
          must(c.standing?.includes('NOT together'), `${tag}: chat has no "not together" standing for an ex`);
          must(c.since && c.since.at === u!.ended!.at, `${tag}: chat.since ${c.since?.at} ≠ break-up ${u!.ended!.at}`);
        }
        if (stage !== 'ex' && stage !== 'none') must(!c.standing?.includes('NOT together'), `${tag}: chat says "not together" for somebody the book has ${stage}`);
        if (unions.length > 1 && stage !== 'ex') {
          must(c.since, `${tag}: got back together but the chat has no "since" (old notes would revive the break-up)`);
          must(c.since!.at >= u!.start, `${tag}: chat.since ${c.since!.at} is older than the reunion ${u!.start}`);
        }
        if (stage === 'none') must(!c.standing && !c.since, `${tag}: chat has a standing for somebody never courted`);
        // somebody they are with now is a "tie" for everybody else, an ex is "used to date", or "divorced from" after a marriage
        for (const other of [pick(everyone)]) {
          if (other === who) continue;
          const oc = timed('chatctx', () => m.ctx.buildChatContext(other, prog, l, now));
          if (!oc) continue;
          const name = m.ctx.chatName(who);
          if (!name) continue;
          const mine = (oc.ties ?? []).filter((t) => t.endsWith(` ${name}`) && /^(dating|engaged to|married to|separated from|used to date|divorced from) /.test(t));
          const want = stage === 'none' ? 0 : 1;
          must(mine.length === want, `${tag}: ${other}'s chat has ${mine.length} tie lines about ${name}, wanted ${want}`);
          if (stage === 'ex') must(mine[0]!.startsWith(u!.ended?.how === 'divorced' ? 'divorced from' : 'used to date'), `${tag}: ${other}'s chat calls an ex "${mine[0]}"`);
          if (stage === 'dating') must(mine[0]!.startsWith('dating'), `${tag}: ${other}'s chat calls a dated person "${mine[0]}"`);
        }
        // Zoe's chat: the three days and the street's break-up are told only while they are the present / the cause of THIS break-up
        if (who === m.mx.ZOE) {
          const zd = !!m.mx.zoeDating(l, now);
          must(!c.drama?.includes('three days') || (zd && m.mx.d3Pending(l)), `${tag}: Zoe's chat says she gave three days, but ${zd ? 'the three days are settled' : 'she is not dating the learner'}`);
          must(!c.standing?.includes('to end it with the other one') || (zd && m.mx.d3Pending(l)), `${tag}: Zoe's standing has a deadline running that is not (dating ${zd})`);
          if (stage === 'ex' && c.standing?.includes('Max told you in the street')) {
            const left = Object.values(l.events).filter((e) => e.kind === 'scene' && e.who === m.mx.ZOE && e.o === m.mx.CODE.left).map((e) => e.at);
            must(left.some((t) => Math.abs(t - u!.ended!.at) <= 10), `${tag}: standing blames Max's exposure for a break-up it did not cause (ended ${u!.ended!.at}, exposure left at ${left.join(',')})`);
          }
          if (m.mx.d3Pending(l) && !zd) must(!m.mx.maxZoeHold(l, m.mx.realClock(now)) || stage === 'dating', `${tag}: maxZoeHold is set while Zoe is not dating`);
        }
        // the standing line wins: a memory story that says "dating" never sets the relationship (main session, 2026-12-18)
        if (stage === 'ex') {
          const sys = m.prompt.chatSystem({ ...c, memory: { notes: [], summary: '', story: 'They met, fell in love and are happily dating.' } });
          must(sys.includes('NOT together'), `${tag}: the prompt of an ex lacks the standing line when a story says dating`);
        }
        // memory older than the last change is dropped or dated (2026-12-18)
        if (c.since) {
          const mk = (id: string, kind: 'fact' | 'feeling' | 'thread', t: number) => ({ id, kind, text: `${kind} ${id}`, weight: 2 as const, at: t, up: t });
          const memory = { notes: [mk('old-f', 'fact', c.since.at - 5), mk('old-t', 'thread', c.since.at - 5), mk('old-e', 'feeling', c.since.at - 5), mk('new-t', 'thread', c.since.at + 5)], summary: { text: 'old summary', at: c.since.at - 5 }, story: null, cleared: 0 };
          const out = m.send.memoryForPrompt(memory, c.since, now);
          must(!out.notes.some((n) => n.text.includes('old-t') || n.text.includes('old-e')), `${tag}: a thread / feeling from before "${c.since.label}" is still in the prompt`);
          must(out.notes.some((n) => n.text.includes('old-f') && n.text.includes('BEFORE')), `${tag}: an older fact is not dated`);
          must(out.notes.some((n) => n.text.includes('new-t') && !n.text.includes('BEFORE')), `${tag}: a newer note was dropped or dated`);
          must(out.summary === '', `${tag}: a summary from before "${c.since.label}" is kept`);
        }
      }

      // 2. Sổ tay / LovePanel status vs the book
      const status = m.rom.romanceStatus(l, who, now);
      if (stage === 'none') must(status === null, `${tag}: Sổ tay shows "${status}" for somebody never courted`);
      else if (stage === 'ex') must(status === 'Người yêu cũ' || status === 'Vợ / chồng cũ', `${tag}: Sổ tay shows "${status}" for an ex`);
      else must(status && !/cũ/.test(status), `${tag}: Sổ tay shows "${status}" for ${stage}`);

      // 3. the talk card: a partner's steps (dates, daily talk, quarrels…) are never ready for somebody the learner is not with
      if (courtable.includes(who)) {
        for (const s of timed('steps', () => m.store.townRomanceSteps(who, now))) {
          if (!s.ready) continue;
          if (s.kind === 'confess' || s.kind === 'reconcile' || s.kind === 'max') {
            must(s.kind !== 'confess' || !activeWho.has(who), `${tag}: "confess" is ready for somebody the learner is already with`);
            continue;
          }
          if (DRAMA_ONLY_WITH_PARTNER.has(s.kind)) must(activeWho.has(who), `${tag}: step "${s.kind}" is ready but the learner is not with them`);
        }
      }

      // 4. mood vs the book
      const mo = timed('mood', () => m.moodStore.moodNow(who, now));
      if (mo.decline === 'apart' || mo.decline === 'filing') must(rel.active.some((x) => x.who === who && (x.stage === 'separated' || x.filed)), `${tag}: mood says ${mo.decline} but the book has no separation or filing`);
      if (!activeWho.has(who) && (mo.why === 'filing-you' || mo.why === 'filing-them' || mo.why === 'apart' || mo.why === 'home' || mo.why === 'cool' || mo.why === 'together' || mo.why === 'engaged' || mo.why === 'wedding'))
        must(false, `${tag}: mood is "${mo.why}" (a couple's mood) but the learner is not with them`);
    }

    // 5. guide / main button / Việc hôm nay / map never point at somebody who refuses
    const raw = timed('overview', () => m.overview.townOverview(prog, now, DEVICE));
    const blockOf = (id: string) => m.blockFor.blockFor(l, id, now);
    const ov = m.eb.blockOverview(raw, blockOf);
    for (const pv of ov.places) {
      const b = blockOf(pv.place.id);
      if (!b) continue;
      must(!pv.episode || pv.episode.mode === 'relisten', `${what} | ${pv.place.id}: blocked (${b.why}) but the overview still has an episode`);
      must(!pv.homeEpisode && !pv.friendEpisode, `${what} | ${pv.place.id}: blocked but a home / friend episode is still offered`);
    }
    const sug = m.shell.suggestedPlace(ov.places);
    must(!sug || !blockOf(sug.place.id), `${what} | the guide suggests ${sug?.place.id}, who refuses (${sug && blockOf(sug.place.id)?.why})`);
    for (const q of m.quests.townQuests(ov.places, sug?.place.id ?? null)) {
      if (q.id.startsWith('relisten:')) continue;
      const mm = /^town:([^:]+):/.exec(q.id);
      if (mm) must(!blockOf(mm[1]!), `${what} | Việc hôm nay has "${q.id}" but ${mm[1]} refuses (${blockOf(mm[1]!)?.why})`);
    }

    // 6. Max's drama: what is due can be opened (the finisher accepts exactly what the hook offers)
    const tick = m.mx.maxTick(l, now, clock);
    if (tick?.scene) must(m.store.maxSceneDue(tick.scene, l, now, clock), `${what} | maxTick offers ${tick.scene} but maxSceneDue refuses it`);
    const shop = m.mx.maxShopNow(l, now, clock);
    if (shop.kind === 'play') must(m.store.maxSceneDue(shop.scene, l, now, clock), `${what} | Max's shop offers ${shop.scene} but maxSceneDue refuses it`);
    // the shop shut ⇔ the block, one rule
    must((shop.kind === 'closed') === (blockOf(m.mx.MAX)?.why === 'shop') || blockOf(m.mx.MAX)?.why === 'distance', `${what} | Max's shop is ${shop.kind} but the block says ${blockOf(m.mx.MAX)?.why ?? 'none'}`);
    // Zoe: dating by the book ⇔ zoeDating
    must(!!m.mx.zoeDating(l, now) === rel.active.some((x) => x.who === m.mx.ZOE && x.stage === 'dating'), `${what} | zoeDating() disagrees with the book`);
  }

  // ───────────────────────── legal moves ─────────────────────────
  const randomPicks = (scene: import('./romanceTypes').RomanceScene | null, memory: import('./romanceBranch').SceneMemory | undefined) => {
    if (!scene) return [];
    const paths = m.rb.scenePaths(scene, memory, 40);
    return paths.length ? pick(paths).path.picks.map(({ heard: _h, read: _r, ...x }) => x) : [];
  };

  const moves: { name: string; run: () => boolean }[] = [];
  const romanceMove = (): boolean => {
    // a bouquet and a ring in hand (bought with xu earned)
    m.town.buyTownGift('bouquet', now);
    m.town.buyTownGift('ring', now);
    const all = courtable.flatMap((w) => m.store.townRomanceSteps(w, now).filter((x) => x.ready));
    if (!all.length) return false;
    // leaving is rare: with nothing else to do, mostly nothing happens
    if (all.every((x) => x.kind === 'break-up') && rand() < 0.9) return false;
    // courting and making up are likelier than leaving, so the long chains (dates, Max's drama, engagement) are reached
    const weight = (k: string) => (k === 'confess' ? 4 : k === 'break-up' ? 0.2 : k === 'reconcile' ? 3 : 1);
    let r = rand() * all.reduce((n, x) => n + weight(x.kind), 0);
    const s = all.find((x) => (r -= weight(x.kind)) < 0) ?? all[0]!;
    const who = s.placeId;
    const fresh = m.store.townRomanceSteps(who, now).find((x) => x.kind === s.kind && x.kidId === s.kidId && x.heard === s.heard && x.cause === s.cause);
    if (!fresh?.ready) return false;
    let ok: boolean;
    let note = '';
    if (s.kind === 'break-up') {
      if (!s.scene) return false;
      const paths = m.rb.scenePaths(s.scene!, s.memory, 80).filter((x) => m.breakup.breakupResult(who, Object.entries(x.picks).map(([key, id]) => ({ key, id }))));
      if (!paths.length) return false;
      const chosen = pick(paths);
      ok = m.store.finishBreakUp(s, Object.entries(chosen.picks).map(([key, id]) => ({ key, id })), now).ok;
    } else if (s.drama || ['promise', 'tell', 'cool', 'meet', 'quarrel', 'cold', 'apology', 'birthday', 'separation', 'mediation', 'consider', 'parting', 'reconcile', 'anniv-tell', 'anniversary', 'anniv-forgot', 'confront'].includes(s.kind)) {
      const good = rand() < 0.7;
      ok = m.store.finishDrama(s, { ok: good, hits: [], notes: {} }, now).ok;
      note = good ? ' (right)' : ' (wrong)';
    } else {
      const baby = s.kind === 'baby' ? { name: 'Bin', gender: 'boy' as const } : undefined;
      const picks = s.scene ? randomPicks(s.scene, s.memory) : null;
      ok = m.store.finishRomanceStep(s, picks && picks.length ? picks : null, baby, now).ok;
    }
    touched.add(who);
    log.push(`t=${((now - T) / D).toFixed(1)}d ${who}: ${s.kind}${note} → ${ok ? 'ok' : 'REFUSED'}`);
    must(ok, `a step the list calls ready was refused by its finisher: ${who} ${s.kind}`);
    return true;
  };
  const maxMove = (): boolean => {
    m.maxClock.stampSeen(life(), now);
    const l = life();
    const clock = m.maxClock.liveMaxClock(now, rand() < 0.5);
    const tick = m.mx.maxTick(l, now, clock);
    let key: import('./maxDrama').MaxPlayKey | null = null;
    let other: string | null = null;
    let late = false;
    if (tick?.silent) {
      m.store.writeMaxSilent(tick.silent, now);
      log.push(`t=${((now - T) / D).toFixed(1)}d max silent ${tick.silent.map((x) => x.o).join(',')}`);
      return true;
    }
    if (tick?.scene) {
      key = tick.scene;
      if (key === 's8' || key === 's8v2') {
        other = m.mx.otherOf(l, now);
        late = key === 's8' && m.mx.tenIsTomorrow(clock.game);
      }
    } else {
      const shop = m.mx.maxShopNow(l, now, clock);
      if (shop.kind === 'play') key = shop.scene;
    }
    if (!key) return false;
    touched.add(m.mx.ZOE).add(m.mx.MAX);
    if (other) touched.add(other);
    const step = m.rom.maxStep(l, key, now, other, late);
    const picks = randomPicks(step.scene, step.memory);
    const r = m.store.finishMaxScene(step, picks, now);
    log.push(`t=${((now - T) / D).toFixed(1)}d max ${key}${other ? ' with ' + other : ''} picks=${picks.map((x) => x.id.replace(/^.*-max-/, '')).join('/')} → ${r.ok ? 'ok' : 'REFUSED'}`);
    must(r.ok, `Max's ${key} was offered as due but its finisher refused it`);
    return true;
  };
  const mendMove = (): boolean => {
    const who = pick(courtable);
    const before = m.moodStore.moodNow(who, now);
    if (!before.decline) return false;
    const pts = m.store.mendByWords(who, now);
    log.push(`t=${((now - T) / D).toFixed(1)}d ${who}: sorry in words (was ${before.decline}) → +${pts}`);
    return true;
  };
  moves.push({ name: 'romance', run: romanceMove }, { name: 'romance', run: romanceMove }, { name: 'romance', run: romanceMove }, { name: 'max', run: maxMove }, { name: 'max', run: maxMove }, { name: 'mend', run: mendMove });

  for (let i = 0; i < STEPS; i++) {
    // time: usually a little, sometimes days of the game, sometimes the page is shut for real days
    const r = rand();
    const REAL_DAY = 86_400_000;
    const open = r < 0.93;
    at(now + (r < 0.5 ? (0.05 + rand() * 0.4) * D : r < 0.75 ? (0.5 + rand() * 3) * D : r < 0.93 ? REAL_DAY * (1 + rand() * 0.5) : REAL_DAY * (2 + rand() * 8)));
    log.push(`t=${((now - T) / D).toFixed(1)}d ${open ? 'page open' : 'PAGE CLOSED, days pass'}`);
    if (open) {
      m.store.markSeenToday(now);
      m.maxClock.stampSeen(life(), now);
    }
    const order = [...moves].sort(() => rand() - 0.5);
    for (const mv of order) if (mv.run()) break;
    readers(`after step ${i + 1}`);
  }
  if (ENV.SIM_STATS) {
    const kinds: Record<string, number> = {};
    for (const l of log) { const k = /: (\S+)/.exec(l)?.[1] ?? l.split(' ')[1]!; kinds[k] = (kinds[k] ?? 0) + 1; }
    console.log('timing', JSON.stringify(Object.fromEntries(Object.entries(timing).map(([k, v]) => [k, Math.round(v)]))));
    console.log(`seed ${seed}`, JSON.stringify(kinds), 'unions', m.life.relationsOf(life(), now).unions.map((u) => `${u.who}:${u.stage}`).join(' '));
  }
}

describe('state consistency sim: every reader of the town agrees', { timeout: 120_000 }, () => {
  const seeds = ONLY !== null ? [ONLY] : Array.from({ length: SEEDS }, (_, i) => i + 1);
  for (const seed of seeds) {
    it(`seed ${seed}`, async () => {
      await play(seed);
    });
  }
});
