// The City Kit's data (cityKitData.ts, 330 kB gzipped) is fetched with Westbay's page, before it is drawn, and held
// here. Without it (a failed load, the tests, the town) every block is built the old way (midrise.ts, towers.ts).
// A trial district first, the whole city since the owner saw it (2026-12-25: "Làm cả thành phố").

import { getGfxChoice, readDevice, resolveGfx } from '../../../../core/town/graphics';

export type KitData = typeof import('./cityKitData') & { KIT_BYTES: string };

/** What was fetched, and what the city standing now is built with (chosen as its page opens: chooseCityKit). */
let data: KitData | null = null;
let inUse: KitData | null = null;
let fetching: Promise<void> | null = null;

export const cityKitData = (): KitData | null => inUse;

/** The buildings' geometry in three files (each under the 500 kB a chunk may be), put together. */
export async function fetchKit(): Promise<KitData> {
  const [d, a, b, c] = await Promise.all([import('./cityKitData'), import('./cityKitBytes1'), import('./cityKitBytes2'), import('./cityKitBytes3')]);
  return { ...d, KIT_BYTES: a.default + b.default + c.default };
}

/** Westbay waits this long (ms) for the kit, then opens with its own blocks (the kit, come late, is there on the next visit). */
const KIT_WAIT = 12000;

/** Not on the two lowest graphics levels: they must get no heavier. */
function wanted(): boolean {
  const level = resolveGfx(getGfxChoice(), readDevice());
  return level !== 'min' && level !== 'low';
}

/** Fetch the kit if this machine's level wants it; never fails (the city is then built without it; the next visit tries again). */
export async function loadCityKit(): Promise<void> {
  if (data || !wanted()) return;
  fetching ??= fetchKit()
    .then((d) => {
      data = d;
    })
    .catch(() => {})
    .finally(() => {
      fetching = null;
    });
  await Promise.race([fetching, new Promise<void>((ok) => setTimeout(ok, KIT_WAIT))]);
}

/** As Westbay's page opens, before its stage: the kit if it is here and the graphics level now wants it. */
export function chooseCityKit(): void {
  const want = wanted();
  inUse = want ? data : null;
  if (want && !data) void loadCityKit();
}

/** The tests put the kit in, or take it out. */
export function _setCityKit(d: KitData | null): void {
  inUse = d;
}
