// The break-up scenes of the 11 town partners (docs/town.md "Chia tay"), by place id.

import { EMMA_BREAKUP } from './bu-cafe';
import { KIM_BREAKUP } from './bu-clinic';
import { ZOE_BREAKUP } from './bu-cinema';
import { MIA_BREAKUP } from './bu-friend';
import { SARAH_BREAKUP } from './bu-office';
import { LILY_BREAKUP } from './bu-park';
import { DANIEL_BREAKUP } from './bu-school';
import { BEN_BREAKUP } from './bu-shop';
import { LEO_BREAKUP } from './bu-square';
import { SAM_BREAKUP } from './bu-station';
import { TOM_BREAKUP } from './bu-board';
import type { BreakupPack } from './types';

export type { BreakupGossip, BreakupLeave, BreakupLine, BreakupPack, BreakupWhy } from './types';

export const BREAKUP_PACKS: Readonly<Record<string, BreakupPack>> = {
  cafe: EMMA_BREAKUP,
  friend: MIA_BREAKUP,
  office: SARAH_BREAKUP,
  clinic: KIM_BREAKUP,
  park: LILY_BREAKUP,
  cinema: ZOE_BREAKUP,
  square: LEO_BREAKUP,
  shop: BEN_BREAKUP,
  station: SAM_BREAKUP,
  board: TOM_BREAKUP,
  school: DANIEL_BREAKUP,
};

/** A resident's break-up pack (undefined: none, e.g. a Westbay person). */
export const breakupPackOf = (placeId: string): BreakupPack | undefined => (Object.hasOwn(BREAKUP_PACKS, placeId) ? BREAKUP_PACKS[placeId] : undefined);
