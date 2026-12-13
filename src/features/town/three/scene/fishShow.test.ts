import { describe, expect, it } from 'vitest';
import { TOWN_WORLD } from '../../../../data/townWorld';
import { FishShow, nearHarbourFish, pierWalk, standForFish } from './fishShow';
import { MeshBasicMaterial } from 'three';

describe('pierWalk (lake + harbour)', () => {
  it('defaults to the lake pier (Chơi → Câu cá)', () => {
    const w = pierWalk(TOWN_WORLD);
    expect(w).toBeTruthy();
    expect(w!.from.x).toBeCloseTo(29.5, 5);
    expect(w!.to.x).toBeLessThan(w!.from.x);
  });

  it('picks the harbour jetty when the player stands on the quay', () => {
    const w = pierWalk(TOWN_WORLD, { x: 78.5, y: 52.5 });
    expect(w).toBeTruthy();
    expect(w!.from.x).toBeCloseTo(78.5, 5);
    expect(w!.to.x).toBeGreaterThan(w!.from.x);
    // tip may hang past the map into the coast sea (mesh + onDeck)
    expect(w!.to.x).toBeGreaterThan(TOWN_WORLD.size - 1);
    expect(w!.heading).toBe(0);
  });

  it('keeps the lake when nearer the park pier', () => {
    const w = pierWalk(TOWN_WORLD, { x: 29.5, y: 27.5 });
    expect(w!.from.x).toBeCloseTo(29.5, 5);
  });

  it('Câu cá prompt: quay stand or anywhere on the harbour planks', () => {
    expect(nearHarbourFish(TOWN_WORLD, 78.5, 52.5)).toBe(true);
    expect(nearHarbourFish(TOWN_WORLD, 81.5, 52.5)).toBe(true);
    expect(nearHarbourFish(TOWN_WORLD, 83.2, 52.5)).toBe(true);
    expect(nearHarbourFish(TOWN_WORLD, 84.5, 52.5)).toBe(true);
    expect(nearHarbourFish(TOWN_WORLD, 40, 40)).toBe(false);
  });

  it('already on the harbour planks: fish where they stand, not a walk from the quay', () => {
    const way = pierWalk(TOWN_WORLD, { x: 81.5, y: 52.5 })!;
    const start = standForFish(TOWN_WORLD, way, { x: 81.5, y: 52.5 });
    expect(start.k).toBe(1);
    expect(start.way.to.x).toBeCloseTo(81.5, 5);
    const show = new FishShow(start.way, new MeshBasicMaterial(), start.k);
    const pose = show.pose();
    expect(pose.x).toBeCloseTo(81.5, 5);
    expect(pose.speed).toBe(0);
    expect(pose.action).toBe('fish');
    show.update(0.4);
    expect(show.pose().x).toBeCloseTo(81.5, 5);
    show.dispose();
  });

  it('from the quay stand they still walk out to the tip', () => {
    const way = pierWalk(TOWN_WORLD, { x: 78.5, y: 52.5 })!;
    const start = standForFish(TOWN_WORLD, way, { x: 78.5, y: 52.5 });
    expect(start.k).toBe(0);
    expect(start.way.to.x).toBeGreaterThan(83);
    const show = new FishShow(start.way, new MeshBasicMaterial(), start.k);
    expect(show.pose().x).toBeCloseTo(78.5, 5);
    show.update(0.2);
    expect(show.pose().x).toBeGreaterThan(78.5);
    show.dispose();
  });
});
