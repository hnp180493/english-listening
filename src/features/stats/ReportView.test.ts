import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { ReportPeriod } from '../../core/progressReport';
import type { StatsState } from '../../core/stats';
import { PHENOMENA } from '../../core/types';
import ReportView from './ReportView';

// The learner practises only inside the app (nothing in the listening log, no checkup).
const now = new Date(2026, 11, 23, 12).getTime();
const statsAt = (activeDays: string[]): StatsState => ({
  attempts: [],
  byPhenomenon: Object.fromEntries(PHENOMENA.map((p) => [p, { seen: 0, missed: 0 }])) as StatsState['byPhenomenon'],
  activeDays,
});
const html = (period: ReportPeriod, ...days: string[]) =>
  renderToStaticMarkup(createElement(ReportView, { period, onPeriod: () => {}, stats: statsAt(days), reviewStore: null, now }));
const SWITCH = 'aria-label="Khoảng thời gian"';

describe('the period switch of Báo cáo', () => {
  it('stays when the chosen period is empty, so a longer one can be reached', () => {
    expect(html('7d', '2026-12-13')).toContain(SWITCH);
    expect(html('4w', '2026-10-01')).toContain(SWITCH);
    expect(html('4w', '2026-12-13')).toContain(SWITCH);
  });
  it('is not there before any practice', () => {
    expect(html('4w')).not.toContain(SWITCH);
  });
});
