// The icon of each activity: the "Chơi" menu's tiles and the card that says one has just opened (../PlayTour).
import { BookOpen, CarFront, Coffee, Ear, Egg, Fish, Gift, Heart, House, Images, MessageCircle, Package, PencilLine, Search, Shirt, Sprout, Trophy, UserRound } from 'lucide-react';
import type { ActivityId } from './types';

export const ACTIVITY_ICONS: Readonly<Record<ActivityId, typeof Fish>> = { fish: Fish, farm: Sprout, eggs: Egg, wardrobe: Shirt, album: Trophy, gifts: Gift, journal: BookOpen, love: Heart, character: UserRound, cafe: Coffee, case: Search, delivery: Package, listen: Ear, season: BookOpen, garage: CarFront, home: House, memories: Images, chat: MessageCircle, request: PencilLine };
