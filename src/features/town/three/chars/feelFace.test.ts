import { describe, expect, it } from 'vitest';
import { FACE_MOODS } from '../../../../core/town/faceMood';
import { EYE_STATES, MOUTH_STATES } from './face';
import { MOOD_EYES_MOUTH, MOOD_VRM, smiles } from './feelFace';
import { Animator } from './anim';
import { clearTalkFaces, setTalkFace, talkFaceOf } from '../../engine/talkFace';

describe('every face on a 3D person', () => {
  it('each face has a VRoid mix and code-body eyes and mouth', () => {
    expect(Object.keys(MOOD_VRM).sort()).toEqual([...FACE_MOODS].sort());
    expect(Object.keys(MOOD_EYES_MOUTH).sort()).toEqual([...FACE_MOODS].sort());
    for (const m of FACE_MOODS) {
      const f = MOOD_VRM[m];
      const ws = [f.happy, f.angry, f.sad, f.relaxed, f.surprised, f.blink, f.wink];
      for (const w of ws) expect(w).toBeGreaterThanOrEqual(0);
      for (const w of ws) expect(w).toBeLessThanOrEqual(1);
      // past about 1.2 in all the blend shapes fight (a mouth open and pressed at once)
      expect(f.happy + f.angry + f.sad + f.relaxed + f.surprised).toBeLessThanOrEqual(1.25);
      expect(EYE_STATES).toContain(MOOD_EYES_MOUTH[m].eyes);
      expect(MOUTH_STATES).toContain(MOOD_EYES_MOUTH[m].mouth);
    }
    // the plain face puts nothing on
    expect(Object.values(MOOD_VRM.neutral).every((w) => w === 0)).toBe(true);
  });

  it('faces that mean different things look different', () => {
    const key = (m: keyof typeof MOOD_VRM) => JSON.stringify(MOOD_VRM[m]);
    expect(new Set(FACE_MOODS.map((m) => key(m))).size).toBe(FACE_MOODS.length);
    expect(smiles('laugh')).toBe(true);
    expect(smiles('gentle')).toBe(true);
    expect(smiles('cry')).toBe(false);
    expect(smiles('angry')).toBe(false);
  });

  it('the animator shows a face over its own, and drops it', () => {
    const a = new Animator({ seed: 3 });
    a.update(0.016, 0);
    expect(a.face.mouth).toBe('smile');
    a.feel = 'surprised';
    a.update(0.016, 0);
    expect(a.face.mouth).toBe('o');
    a.feel = 'cry';
    a.update(0.016, 0);
    expect(a.face.eyes).toBe('closed');
    a.feel = null;
    a.update(0.016, 0);
    expect(a.face.mouth).toBe('smile');
  });

  it('a conversation puts a face on a resident and takes it off; a later one is not taken off by an earlier one', () => {
    clearTalkFaces();
    const off = setTalkFace('park', 'flustered');
    expect(talkFaceOf('park')).toBe('flustered');
    expect(talkFaceOf('cafe')).toBeNull();
    const off2 = setTalkFace('park', 'cry');
    off();
    expect(talkFaceOf('park')).toBe('cry');
    off2();
    expect(talkFaceOf('park')).toBeNull();
    // the plain face is their own
    setTalkFace('park', 'neutral');
    expect(talkFaceOf('park')).toBeNull();
  });
});
