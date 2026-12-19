// The small sign of a mood (docs/mood.md): one lucide icon per kind of feeling, in its own colour, always next to its
// word (so hidden from screen readers). Shapes and colours apart (owner 2026-12-19: Happy and Angry read alike, "4 icon
// đó đang giống nhau"): good moods green / warm, cross ones red, low ones blue.

import { Annoyed, Bandage, CloudRain, Eye, Flame, Frown, HandHeart, Heart, HeartCrack, Hourglass, Smile, Sparkles, type LucideIcon } from 'lucide-react';
import { Icon } from '../../components/Icon';
import type { MoodKind } from '../../core/town/mood';

const ICONS: Readonly<Record<Exclude<MoodKind, 'calm'>, readonly [LucideIcon, string]>> = {
  happy: [Smile, 'var(--ok)'],
  excited: [Sparkles, 'var(--mod-home)'],
  love: [Heart, 'var(--mod-drill)'],
  missing: [Hourglass, 'var(--mod-listening)'],
  sad: [CloudRain, 'var(--mod-decoder)'],
  heartbroken: [HeartCrack, 'var(--mod-media)'],
  worried: [Frown, 'var(--warn)'],
  sulking: [Annoyed, 'var(--warn)'],
  angry: [Flame, 'var(--bad)'],
  hurt: [Bandage, 'var(--mod-decoder)'],
  jealous: [Eye, 'var(--bad)'],
  sorry: [HandHeart, 'var(--accent)'],
};

export function MoodIcon({ mood, size }: { mood: MoodKind; size: number }) {
  if (mood === 'calm') return null;
  const [glyph, color] = ICONS[mood];
  return <Icon icon={glyph} size={size} style={{ color }} />;
}
