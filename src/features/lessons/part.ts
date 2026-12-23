// What the blocks of a lesson part share with its dock: which line is chosen, and whether its reasons are open.

import { createContext, useContext } from 'react';
import type { Target } from './sectionModel';

export interface Part {
  connected: boolean;
  targets: ReadonlyMap<string, Target>;
  /** The phrase shown big above the text; its row is left out of the list. */
  hero: string | null;
  chosen: string | null;
  choose: (id: string) => void;
  /** The line whose reasons are open ("Vì sao?"). */
  why: string | null;
}

export const PartContext = createContext<Part>({ connected: true, targets: new Map(), hero: null, chosen: null, choose: () => {}, why: null });
export const usePart = (): Part => useContext(PartContext);
