// The 13 golden-heart episodes (docs/town.md §45): one per resident of the town, id `<placeId>-gold`. Not part of
// TOWN_STORIES (a place's episodes unlock in order, these do not): found here, by place or by id.

import type { StoryEpisode } from '../../core/town/story';
import board from './board';
import cafe from './cafe';
import cinema from './cinema';
import clinic from './clinic';
import friend from './friend';
import home from './home';
import office from './office';
import phone from './phone';
import park from './park';
import school from './school';
import shop from './shop';
import square from './square';
import station from './station';

export const GOLD_EPISODES: readonly StoryEpisode[] = [station, home, friend, square, clinic, office, board, park, school, cinema, phone, cafe, shop];

export function goldEpisodeOf(placeId: string): StoryEpisode | undefined {
  return GOLD_EPISODES.find((e) => e.placeId === placeId);
}

export function goldEpisodeById(id: string): StoryEpisode | undefined {
  return GOLD_EPISODES.find((e) => e.id === id);
}
