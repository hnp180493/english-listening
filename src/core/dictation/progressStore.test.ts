import { afterEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';
import { loadProgressOr } from './progressStore';

describe('stored progress', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const stubStorage = (data: Record<string, string>) => {
    vi.stubGlobal('window', {
      localStorage: { getItem: (k: string) => (k in data ? data[k] : null) },
    });
  };

  it('reads the stored map fresh instead of the in-memory copy', () => {
    const stored = { s1: { best: 1, attempts: 2, lastAt: 5 } };
    stubStorage({ [STORAGE_PREFIX + KEYS.dictation]: JSON.stringify(stored) });
    expect(loadProgressOr({ old: { best: 0.5, attempts: 1, lastAt: 1 } })).toEqual(stored);
  });

  it('a wiped store (key removed in another tab) reads as empty, not as the stale copy', () => {
    stubStorage({});
    expect(loadProgressOr({ old: { best: 0.5, attempts: 1, lastAt: 1 } })).toEqual({});
  });

  it('falls back to memory when storage cannot be read', () => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: () => {
          throw new Error('blocked');
        },
      },
    });
    const mem = { old: { best: 0.5, attempts: 1, lastAt: 1 } };
    expect(loadProgressOr(mem)).toBe(mem);
  });
});
