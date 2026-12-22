// Which picture (./GameIcon) stands for what.

import type { ActivityId } from '../activities/types';
import type { GameIconName } from './GameIcon';

/** The icon of each thing in "Chơi" (the panels opened only from the world have none). */
export const ACTIVITY_ICON: Partial<Record<ActivityId, GameIconName>> = {
  cafe: 'latte',
  delivery: 'box',
  case: 'glass',
  fish: 'fish',
  farm: 'carrot',
  eggs: 'egg',
  wardrobe: 'shirt',
  album: 'cup',
  gifts: 'gift',
  garage: 'car',
  journal: 'book',
  chat: 'chat',
  love: 'hearts',
  memories: 'photos',
  character: 'person',
  home: 'house',
};

/** The picture of each gift (data/townGifts ids); giftIcons.test.ts keeps the two lists together. */
export const GIFT_ICON: Readonly<Record<string, GameIconName>> = {
  'iced-latte': 'latte',
  'lemon-cake': 'cake',
  'fresh-bread': 'bread',
  chocolate: 'choco',
  'bubble-tea': 'boba',
  'green-tea': 'tea',
  honey: 'honey',
  'fruit-basket': 'basket',
  roses: 'rose',
  sunflowers: 'sun',
  'house-plant': 'plant',
  novel: 'novel',
  'comic-book': 'comic',
  notebook: 'note',
  'board-game': 'dice',
  'movie-ticket': 'ticket',
  scarf: 'scarf',
  headphones: 'phones',
  'dog-treats': 'bone',
  'spicy-noodles': 'noodle',
  bouquet: 'bouquet',
  ring: 'ring',
};
