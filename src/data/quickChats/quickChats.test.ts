import { describe, expect, it } from 'vitest';
import { LONE_APOSTROPHE, SAPI_MISREAD } from '../../core/decoder/sapiMisread';
import { closeVariant, SOUND_ALIKE_SIGN, soundAlikesOf } from '../../core/town/soundAlike';
import { typingTask } from '../../core/town/typing';
import { choicesFor } from '../../core/town/visit';
import { VISIT_SIZE } from '../../core/town/types';
import { dictationAudio } from '../../features/dictation/decodeCache';
import { TOWN_PLACES } from '../town';
import { QUICK_CHATS, quickChatLines, quickChatPlan, quickChatsOf, quickLineById } from '.';

const words = (s: string): number => s.split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
const key = (vi: string): string =>
  vi
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\s.!?…,;:"'“”‘’()\-–—]+/g, ' ')
    .trim();

describe('quick chats (data/quickChats, docs/town.md §2)', () => {
  it('ids are unique and stable in form', () => {
    const ids = QUICK_CHATS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of QUICK_CHATS) expect(c.id).toMatch(new RegExp(`^qc-${c.placeId}-\\d+$`));
  });

  describe.each(TOWN_PLACES.map((p) => [p.id]))('%s', (placeId) => {
    const chats = quickChatsOf(placeId);
    const pool = quickChatLines(placeId);

    it('has five chats (Lily, the heroine of a route, ten), each of 9 lines: the resident first and last, the two taking turns', () => {
      expect(chats.length).toBe(placeId === 'park' ? 10 : 5);
      chats.forEach((c, i) => {
        expect(c.id).toBe(`qc-${placeId}-${i + 1}`);
        expect(c.lines.length, c.id).toBe(9);
        c.lines.forEach((l, k) => expect(l.who, `${c.id}-${k + 1}`).toBe(k % 2 === 0 ? 'them' : 'you'));
        expect(quickChatPlan(c).length).toBe(VISIT_SIZE);
      });
    });

    it('every line is short spoken English with a Vietnamese meaning; the learner never says the alike', () => {
      for (const c of chats)
        c.lines.forEach((l, k) => {
          const id = `${c.id}-${k + 1}`;
          const n = words(l.text);
          if (l.who === 'them') {
            expect(n, `${id}: ${l.text}`).toBeGreaterThanOrEqual(4);
            expect(n, `${id}: ${l.text}`).toBeLessThanOrEqual(15);
          } else {
            expect(n, `${id}: ${l.text}`).toBeGreaterThanOrEqual(2);
            expect(n, `${id}: ${l.text}`).toBeLessThanOrEqual(12);
            expect(l.alike, id).toBeUndefined();
          }
          expect(l.vi.trim(), id).not.toBe('');
          expect(l.vi, id).toMatch(/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i);
        });
    });

    it("every resident line has connected speech to type (the decoder's chunk, 1–4 words) and is SAPI-safe", () => {
      for (const c of chats)
        for (const { line } of quickChatPlan(c)) {
          const t = typingTask(line.text);
          expect(t, `${line.id}: ${line.text}`).not.toBeNull();
          const sent = dictationAudio(line).connected;
          expect(sent, `${line.id}: ${sent}`).not.toMatch(SAPI_MISREAD);
          expect(sent, `${line.id}: ${sent}`).not.toMatch(LONE_APOSTROPHE);
          expect(line.text, line.id).not.toMatch(LONE_APOSTROPHE);
        }
      for (const c of chats) for (const l of c.lines) if (l.who === 'you') expect(l.text, c.id).not.toMatch(LONE_APOSTROPHE);
    });

    it("the resident's meanings at a place are all different (they are each other's wrong options)", () => {
      const seen = new Map<string, string>();
      for (const l of pool) {
        const k = key(l.vi);
        expect(seen.get(k), `${l.id} reads like ${seen.get(k)}`).toBeUndefined();
        seen.set(k, l.id);
      }
    });

    it('authored sound-alikes apply (a near copy, showing their kind, a different meaning) and are offered', () => {
      for (const c of chats)
        c.lines.forEach((l, k) => {
          const id = `${c.id}-${k + 1}`;
          for (const a of l.alike ?? []) {
            expect(closeVariant(l.text, a.heard), `${id}: ${a.heard}`).toBe(true);
            expect(SOUND_ALIKE_SIGN[a.kind].test(l.text) || SOUND_ALIKE_SIGN[a.kind].test(a.heard), `${id}: ${a.kind}`).toBe(true);
            expect(key(a.vi), id).not.toBe(key(l.vi));
            expect(a.vi, id).toMatch(/[.!?…]$/);
            const line = quickLineById(id)!.line;
            expect(soundAlikesOf(line).some((s) => s.vi === a.vi), id).toBe(true);
          }
        });
    });

    it('at least one line has a sound-alike, and every line gets three or four meanings to choose from', () => {
      expect(pool.some((l) => soundAlikesOf(l).length > 0)).toBe(true);
      for (const c of chats) {
        const own = quickChatPlan(c).map((p) => p.line);
        const others = pool.filter((l) => !own.some((o) => o.id === l.id));
        for (const line of own) {
          const ch = choicesFor(line, others, 0, new Set(own.map((o) => o.id)));
          expect(ch.options.length, line.id).toBeGreaterThanOrEqual(3);
          expect(ch.options[ch.answer]).toBe(line.vi);
        }
      }
    });
  });
});
