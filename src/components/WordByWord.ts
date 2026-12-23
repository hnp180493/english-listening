import { createLucideIcon } from 'lucide-react';

/** "Rõ từng từ": three blocks with gaps between them, the opposite of the turtle's "slow but joined". */
export const WordByWord = createLucideIcon('word-by-word', [
  ['rect', { x: '1.5', y: '8', width: '5', height: '8', rx: '1.4', fill: 'currentColor', stroke: 'none', key: 'a' }],
  ['rect', { x: '9.5', y: '8', width: '5', height: '8', rx: '1.4', fill: 'currentColor', stroke: 'none', key: 'b' }],
  ['rect', { x: '17.5', y: '8', width: '5', height: '8', rx: '1.4', fill: 'currentColor', stroke: 'none', key: 'c' }],
]);
