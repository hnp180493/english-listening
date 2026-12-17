// The small sign of a mood (docs/mood.md): one lucide icon per kind of feeling, always next to its word (so hidden from
// screen readers).

import { Angry, CloudRain, Frown, HandHeart, Heart, HeartCrack, Hourglass, Smile, Sparkles, type LucideIcon } from 'lucide-react';
import { Icon } from '../../components/Icon';
import type { MoodKind } from '../../core/town/mood';

const ICONS: Readonly<Record<Exclude<MoodKind, 'calm'>, LucideIcon>> = {
  happy: Smile,
  excited: Sparkles,
  love: Heart,
  missing: Hourglass,
  sad: CloudRain,
  heartbroken: HeartCrack,
  worried: Frown,
  sulking: Angry,
  angry: Angry,
  hurt: CloudRain,
  jealous: Angry,
  sorry: HandHeart,
};

export function MoodIcon({ mood, size }: { mood: MoodKind; size: number }) {
  return mood === 'calm' ? null : <Icon icon={ICONS[mood]} size={size} />;
}
