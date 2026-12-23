import { describe, expect, it } from 'vitest';
import type { CardId } from '../../core/review/types';
import { countGameLines, GAME_ROUND_SIZE, gameGroups, gameRound, leftEarly } from './gameModel';

const NOW = 1_000_000;
const e = (id: string, availableAt: number) => ({ id: id as CardId, availableAt });

describe('countGameLines', () => {
  it('counts saved and due lines and finds the next due time', () => {
    expect(countGameLines([e('talk:a', NOW - 5), e('talk:b', NOW), e('talk:c', NOW + 50), e('talk:d', NOW + 20)], NOW)).toEqual({
      total: 4,
      due: 2,
      nextAt: NOW + 20,
    });
    expect(countGameLines([], NOW)).toEqual({ total: 0, due: 0, nextAt: null });
  });
});

describe('gameGroups', () => {
  it('lines by person: most due lines first, then most lines', () => {
    const who: Record<string, string> = { 'talk:a': 'Tess', 'write:b': 'Tess', 'talk:c': 'Max', 'talk:d': 'Lily', 'talk:e': 'Max' };
    const list = [e('talk:a', NOW + 5), e('write:b', NOW + 9), e('talk:c', NOW + 1), e('talk:d', NOW - 1), e('talk:e', NOW + 2)];
    expect(gameGroups(list, NOW, (id) => who[id])).toEqual([
      { who: 'Lily', ids: ['talk:d'], total: 1, due: 1, nextAt: null },
      { who: 'Max', ids: ['talk:c', 'talk:e'], total: 2, due: 0, nextAt: NOW + 1 },
      { who: 'Tess', ids: ['talk:a', 'write:b'], total: 2, due: 0, nextAt: NOW + 5 },
    ]);
  });
});

describe('leftEarly', () => {
  it('× stops a round only while lines are left; skipped ones behind do not count', () => {
    const queue = ['talk:a', 'talk:b', 'talk:c'] as CardId[];
    expect(leftEarly({ queue, pos: 1, results: { 0: true } })).toBe(true);
    expect(leftEarly({ queue, pos: 1, results: { 0: true, 1: false } })).toBe(true);
    expect(leftEarly({ queue, pos: 2, results: { 0: true } })).toBe(true);
    // line b skipped, the last one answered: played to its end
    expect(leftEarly({ queue, pos: 2, results: { 0: true, 2: true } })).toBe(false);
  });
});

describe('gameRound', () => {
  const list = [e('talk:late', NOW + 100), e('talk:old', NOW - 100), e('talk:soon', NOW + 10), e('talk:new', NOW - 1)];

  it('due lines first (longest due first), then the rest soonest first', () => {
    expect(gameRound(list, NOW)).toEqual(['talk:old', 'talk:new', 'talk:soon', 'talk:late']);
  });

  it('puts lines practised this visit last, leaves out unusable lines, and keeps to the size', () => {
    const done = new Set(['talk:old' as CardId]);
    expect(gameRound(list, NOW, { done })).toEqual(['talk:new', 'talk:soon', 'talk:late', 'talk:old']);
    expect(gameRound(list, NOW, { usable: (id) => id !== 'talk:new' })).toEqual(['talk:old', 'talk:soon', 'talk:late']);
    expect(gameRound(list, NOW, { size: 2 })).toEqual(['talk:old', 'talk:new']);
  });

  it('a round holds at most GAME_ROUND_SIZE lines; ties keep the id order', () => {
    const many = Array.from({ length: 15 }, (_, i) => e(`talk:${String(14 - i).padStart(2, '0')}`, NOW - 1));
    const round = gameRound(many, NOW);
    expect(round).toHaveLength(GAME_ROUND_SIZE);
    expect(round[0]).toBe('talk:00');
  });
});
