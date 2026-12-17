// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFileSync } = await nodeModule('node:fs');
import { describe, expect, it } from 'vitest';
import { AFFECTION_DECLINE_LINES, AFFECTION_KID_LINES, AFFECTION_PARTNER_LINES, type PartnerAffectionAct } from '../../data/townAffection';
import { AFFECTION_OWN, AFFECTION_SHARED_DROPPED, type DeclineKey } from '../../data/townAffectionOwn';
import { audioKey } from '../audioKey';
import { affectionClipLines, affectionLine, declineSay, OWN_SHARE, partnerActLines, partnerSpeech, partnerVoice, stageFits, westbayAffectionLines } from './affectionLines';
import { CAST_VOICES } from './voices';
import { SUITORS } from '../../data/romance';
import { CITY_SUITORS } from '../../data/city/romance';

const partner = (stage: 'dating' | 'engaged' | 'married' | 'separated', who = 'cafe') => ({ kind: 'partner' as const, who, stage, filed: false });
const kid = (age: 'baby' | 'toddler' | 'child') => ({ kind: 'kid' as const, id: 'k1', age });

const ACTS = Object.keys(AFFECTION_PARTNER_LINES) as PartnerAffectionAct[];
const WHYS = Object.keys(AFFECTION_DECLINE_LINES) as DeclineKey[];
const everyOwn = (placeId: string) => [...Object.values(AFFECTION_OWN[placeId].act).flat(), ...Object.values(AFFECTION_OWN[placeId].no).flat()];

describe('the lines of a "Thân mật" act', () => {
  it('every act has at least one line, and every line id is unique', () => {
    for (const lines of [...Object.values(AFFECTION_PARTNER_LINES), ...Object.values(AFFECTION_KID_LINES)]) {
      expect(lines.length).toBeGreaterThan(0);
    }
    const ids = [...Object.values(AFFECTION_PARTNER_LINES), ...Object.values(AFFECTION_KID_LINES), ...Object.values(AFFECTION_DECLINE_LINES), ...Object.keys(AFFECTION_OWN).flatMap((p) => [everyOwn(p)])].flat().map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every line has English to speak and a Vietnamese meaning', () => {
    for (const l of [...Object.values(AFFECTION_PARTNER_LINES), ...Object.values(AFFECTION_KID_LINES)].flat()) {
      expect(l.en.trim()).not.toBe('');
      expect(l.vi.trim()).not.toBe('');
    }
  });

  it('a separated partner never says a line, a dating one never the bound lines', () => {
    expect(stageFits('any', 'separated')).toBe(false);
    expect(stageFits('bound', 'dating')).toBe(false);
    expect(stageFits('bound', 'engaged')).toBe(true);
    expect(stageFits('married', 'engaged')).toBe(false);
    expect(stageFits('married', 'married')).toBe(true);
    expect(affectionLine(partner('separated'), 'five', 0.5)).toBeNull();
    for (let i = 0; i < 40; i++) expect(affectionLine(partner('dating'), 'kiss', i / 40)).toBeNull();
  });

  it('a lift is only for a married partner', () => {
    for (let i = 0; i < 20; i++) {
      expect(affectionLine(partner('engaged'), 'lift', i / 20)).toBeNull();
      expect(affectionLine(partner('married'), 'lift', i / 20)?.id).toMatch(/lift-\d$/);
    }
  });

  it('stepping back has English to hear for every reason, never the same line twice in a row when there are two', () => {
    for (const [why, lines] of Object.entries(AFFECTION_DECLINE_LINES)) {
      expect(lines.length, why).toBeGreaterThan(0);
      for (const l of lines) {
        expect(l.en.trim() && l.vi.trim(), l.id).toBeTruthy();
        const next = declineSay(why as keyof typeof AFFECTION_DECLINE_LINES, 0, l.id);
        expect(lines).toContain(next);
        if (lines.length > 1) expect(next.id).not.toBe(l.id);
      }
    }
  });

  it('a baby says nothing; a toddler and a child say their lines', () => {
    expect(affectionLine(kid('baby'), 'hug', 0.3)).toBeNull();
    expect(affectionLine(kid('toddler'), 'carry', 0.3)).not.toBeNull();
    expect(affectionLine(kid('child'), 'hug', 0.9)).not.toBeNull();
  });

  it('never repeats the line said last when another fits', () => {
    const first = affectionLine(partner('dating'), 'hug', 0.1)!;
    for (let i = 0; i < 30; i++) {
      const next = affectionLine(partner('dating'), 'hug', i / 30, first.id);
      expect(next?.id).not.toBe(first.id);
    }
  });

  it('the seed picks any line of the act that partner says, the same way each time', () => {
    const { own, shared } = partnerActLines('cafe', 'hug');
    const pool = [...own, ...shared].map((l) => l.id);
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) seen.add(affectionLine(partner('dating'), 'hug', i / 200)!.id);
    expect([...seen].sort()).toEqual([...pool].sort());
    expect(affectionLine(partner('dating'), 'hug', 0.42)).toEqual(affectionLine(partner('dating'), 'hug', 0.42));
  });
});

describe("each partner's own lines", () => {
  const town = SUITORS.map((s) => s.placeId);
  const westbay = CITY_SUITORS.map((s) => s.placeId);

  it('every courtable partner, in the town and in Westbay, has lines of their own for every act and every reason', () => {
    expect(new Set(town).size).toBe(11);
    expect(westbay.length).toBeGreaterThan(0);
    for (const id of [...town, ...westbay]) {
      expect(AFFECTION_OWN[id], id).toBeDefined();
      for (const act of ACTS) {
        const lines = AFFECTION_OWN[id].act[act];
        expect(lines.length, `${id} ${act}`).toBeGreaterThan(0);
        // the stage limits are the shared lines' (a kiss once engaged, a lift once married)
        for (const l of lines) expect(l.stage).toBe(act === 'kiss' ? 'bound' : act === 'lift' ? 'married' : 'any');
      }
      for (const why of WHYS) expect(AFFECTION_OWN[id].no[why].length, `${id} ${why}`).toBeGreaterThan(0);
      for (const l of everyOwn(id)) {
        expect(l.en.trim() && l.vi.trim(), l.id).toBeTruthy();
        expect(l.en.split(/\s+/).length, l.id).toBeLessThanOrEqual(16);
      }
    }
    expect(Object.keys(AFFECTION_OWN).sort()).toEqual([...town, ...westbay].sort());
  });

  it('no two partners share a line (the text), and none is a shared line', () => {
    const shared = new Set([...Object.values(AFFECTION_PARTNER_LINES), ...Object.values(AFFECTION_DECLINE_LINES)].flat().map((l) => l.en.trim().toLowerCase()));
    const seen = new Map<string, string>();
    for (const id of Object.keys(AFFECTION_OWN)) {
      for (const l of everyOwn(id)) {
        const key = l.en.trim().toLowerCase();
        expect(shared.has(key), `${l.id} is a shared line`).toBe(false);
        expect(seen.get(key), `${l.id} is also ${seen.get(key)}`).toBeUndefined();
        seen.set(key, l.id);
      }
    }
  });

  it('a line is not sexual and keeps to speakable spelling', () => {
    for (const id of Object.keys(AFFECTION_OWN)) {
      for (const l of everyOwn(id)) {
        expect(l.en, l.id).not.toMatch(/\b(sex|naked|bed|strip|undress|horny|breast)\b/i);
        // SAPI misreads (docs: src/core/decoder/sapiMisread.ts): no clipped forms, no dashes, plain quotes
        expect(l.en, l.id).not.toMatch(/\b(gonna|wanna|ya|jus)\b|'n\b|'er\b|'em\b|[—–]/i);
      }
    }
  });

  it('a partner says their own lines more often than a shared one, and a stage that fits only', () => {
    let own = 0;
    const n = 400;
    for (let i = 0; i < n; i++) {
      const l = affectionLine(partner('married'), 'hands', i / n)!;
      if (l.id.startsWith('own-')) own++;
    }
    expect(own / n).toBeGreaterThanOrEqual(OWN_SHARE - 0.02);
    for (let i = 0; i < 50; i++) {
      expect(affectionLine(partner('dating', 'rico'), 'kiss', i / 50)).toBeNull();
      expect(affectionLine(partner('engaged', 'rico'), 'lift', i / 50)).toBeNull();
    }
  });

  it("stepping back is the partner's own line for every reason, and a person's own lines are one person's", () => {
    for (const id of Object.keys(AFFECTION_OWN)) {
      for (const why of WHYS) {
        const line = declineSay(why, 0.3, null, id);
        expect(line.id.startsWith(`own-${id}-no-${why}`), `${id} ${why}`).toBe(true);
      }
      expect(declineSay('texts', 0.3, null, id).id).toContain('-no-cold-');
    }
    // nobody else known: the shared lines, as before
    expect(declineSay('cold', 0.3).id.startsWith('aff-no-cold')).toBe(true);
  });

  it('a line with a clip is taken while the partner has none for the others yet; nothing known: any', () => {
    const only = (id: string) => (l: { id: string }) => l.id === id;
    // only a shared hug has its clip: the partner says it, never an own line without one
    for (let i = 0; i < 50; i++) expect(affectionLine(partner('dating'), 'hug', i / 50, null, only('aff-hug-2'))?.id).toBe('aff-hug-2');
    // only an own line has one: that
    for (let i = 0; i < 50; i++) expect(affectionLine(partner('dating'), 'hug', i / 50, null, only('own-cafe-hug-1'))?.id).toBe('own-cafe-hug-1');
    // no clip for any: any line fits (shown silently)
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) seen.add(affectionLine(partner('dating'), 'hug', i / 100, null, () => false)!.id);
    expect(seen.size).toBeGreaterThan(2);
  });
});

describe('the shared lines a town partner keeps', () => {
  const clips = new Set(Object.keys((JSON.parse(readFileSync('public/audio/manifest.json', 'utf8')) as { clips: Record<string, unknown> }).clips));
  const all = [...Object.values(AFFECTION_PARTNER_LINES), ...Object.values(AFFECTION_DECLINE_LINES)].flat();

  it('is written out for each of the 11 town partners (and for nobody of Westbay)', () => {
    expect(Object.keys(AFFECTION_SHARED_DROPPED).sort()).toEqual(SUITORS.map((s) => s.placeId).sort());
    for (const id of CITY_SUITORS.map((s) => s.placeId)) expect(partnerActLines(id, 'hug').shared).toEqual([]);
  });

  it("keeps a shared line only with that partner's own clip of it; drops the ones with none", () => {
    for (const s of SUITORS) {
      const voice = CAST_VOICES[s.placeId];
      const dropped = new Set(AFFECTION_SHARED_DROPPED[s.placeId]);
      for (const id of dropped) expect(all.some((l) => l.id === id), `${s.placeId} drops ${id}, which is no shared line`).toBe(true);
      for (const l of all) {
        const has = clips.has(audioKey('connected', l.en, voice));
        if (dropped.has(l.id)) expect(has, `${s.placeId} has a clip of ${l.id}: keep it (take it off the dropped list)`).toBe(false);
        else expect(has, `${s.placeId} keeps ${l.id} but has no clip of it: add it to the dropped list`).toBe(true);
      }
    }
  });

  it('never leaves an act or a reason without a line', () => {
    for (const s of SUITORS) {
      for (const act of ACTS) expect(partnerActLines(s.placeId, act).own.length, `${s.placeId} ${act}`).toBeGreaterThan(0);
    }
  });
});

describe('the voices and clips', () => {
  it('every dateable partner of the town has a Gemini voice; Westbay has none here', () => {
    for (const s of SUITORS) expect(partnerVoice(s.placeId)).toBe(CAST_VOICES[s.placeId]);
    expect(partnerVoice('city-x')).toBeNull();
    expect(partnerVoice('player')).toBeNull();
  });

  it("a Westbay partner speaks as Westbay's people do (their own voice, the browser's until a clip is made)", () => {
    for (const s of CITY_SUITORS) {
      const speech = partnerSpeech(s.placeId, 'Hello.');
      expect(speech?.westbay, s.placeId).toBe(true);
      expect(speech?.voice.voice, s.placeId).toBeTruthy();
    }
    expect(partnerSpeech('cafe', 'Hello.')?.westbay).toBe(false);
    expect(partnerSpeech('nobody', 'Hello.')).toBeNull();
  });

  it("the town's clip list is each partner's own lines and the shared ones they keep in their voice, and each child line in both children voices", () => {
    const clips = affectionClipLines();
    const kidLines = Object.values(AFFECTION_KID_LINES).flat().length;
    let partnerLines = 0;
    for (const s of SUITORS) {
      const sharedKept = ACTS.reduce((n, act) => n + partnerActLines(s.placeId, act).shared.length, 0);
      partnerLines += everyOwn(s.placeId).length + sharedKept;
    }
    expect(clips.length).toBe(partnerLines + kidLines * 2);
    const refs = clips.map((c) => c.id);
    expect(new Set(refs).size).toBe(refs.length);
    for (const c of clips) expect(c.text.trim()).not.toBe('');
  });

  it("Westbay's partners' own lines go to Westbay's romance group, one per line", () => {
    const lines = westbayAffectionLines();
    expect(lines.length).toBe(CITY_SUITORS.length * (ACTS.length + 1 + WHYS.length));
    expect(new Set(lines.map((l) => `${l.id}@${l.placeId}`)).size).toBe(lines.length);
  });
});
