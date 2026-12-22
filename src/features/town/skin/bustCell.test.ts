import { describe, expect, it } from 'vitest';
import { bustCell } from './bustCell';

const cuts = { cafe: { v: 'aa' }, pete: { v: 'bb', skip: [4] } };
const cell = (src: string, n: number, rows = 3) => ({ src, cell: n, rows });

describe('bustCell: the same face without its background', () => {
  it('finds the column and the row of the cell in the cut sheet', () => {
    expect(bustCell(cell('portraits/cafe.webp?v=1', 5), cuts)).toEqual({ src: 'portraits/cut/cafe.webp?v=aa', col: 2, row: 1, rows: 3 });
    expect(bustCell(cell('portraits/cafe.webp?v=1', 13, 6), cuts)).toEqual({ src: 'portraits/cut/cafe.webp?v=aa', col: 1, row: 4, rows: 6 });
  });
  it('has none for a sheet that was not cut, a cell that came out wrong, or no portrait', () => {
    expect(bustCell(cell('portraits/leo.webp?v=1', 0), cuts)).toBeNull();
    expect(bustCell(cell('portraits/pete.webp?v=1', 4), cuts)).toBeNull();
    expect(bustCell(cell('portraits/pete.webp?v=1', 3), cuts)).not.toBeNull();
    expect(bustCell(null, cuts)).toBeNull();
  });
});
