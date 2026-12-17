import { describe, expect, it } from 'vitest';
import { FACE_MOODS } from '../../core/town/faceMood';
import { VIEWER_CLOTHES, VIEWER_HATS, VIEWER_HELD, VIEWER_MOTIONS } from './viewerOutfits';
import { personFromAddress, viewerPeople } from './viewerPeople';

const unique = (ids: readonly string[]): boolean => new Set(ids).size === ids.length;

describe('the admin model viewer', () => {
  it('lists every person once, with a name and a look', () => {
    const people = viewerPeople();
    expect(unique(people.map((p) => p.id))).toBe(true);
    for (const p of people) {
      expect(p.name.length).toBeGreaterThan(0);
      expect(p.look.skin).toMatch(/^#/);
    }
    // the twelve old people of docs/town.md §35 are all there
    for (const id of ['home', 'mei', 'okafor', 'osei', 'adeyemi', 'frank', 'hal', 'finch', 'whitlock', 'odile', 'delaney', 'kemp']) expect(people.some((p) => p.id === id)).toBe(true);
  });

  it('finds the person the address asks for, by id or first name', () => {
    const people = viewerPeople();
    expect(personFromAddress('#/duyet-k7q2m9x4?model=home', people)).toBe('home');
    expect(personFromAddress('#/duyet-k7q2m9x4?model=grace', people)).toBe('home');
    expect(personFromAddress('#/duyet-k7q2m9x4?model=frank', people)).toBe('frank');
    expect(personFromAddress('#/duyet-k7q2m9x4?model', people)).toBeNull();
    expect(personFromAddress('#/duyet-k7q2m9x4?model=nobody', people)).toBeNull();
  });

  it('offers unique choices, an everyday one first', () => {
    expect(VIEWER_CLOTHES[0].id).toBe('everyday');
    expect(unique(VIEWER_CLOTHES.map((c) => c.id))).toBe(true);
    expect(unique(VIEWER_HATS.map((h) => h.id))).toBe(true);
    expect(unique(VIEWER_HELD.map((h) => h.id))).toBe(true);
    expect(unique(VIEWER_MOTIONS.map((m) => m.id))).toBe(true);
    for (const h of VIEWER_HATS) expect(h.label).toBeTruthy();
    expect(FACE_MOODS.length).toBeGreaterThan(9);
  });
});
