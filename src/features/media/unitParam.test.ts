import { describe, expect, it } from 'vitest';
import { parseUnitParam } from './unitParam';

describe('parseUnitParam', () => {
  it('accepts a non-negative integer line index', () => {
    expect(parseUnitParam('0')).toBe(0);
    expect(parseUnitParam('14')).toBe(14);
  });
  it('rejects anything else', () => {
    for (const v of [undefined, '', '-1', '1.5', '1e3', ' 2', 'abc', '9999999', 3]) expect(parseUnitParam(v)).toBeUndefined();
  });
});
