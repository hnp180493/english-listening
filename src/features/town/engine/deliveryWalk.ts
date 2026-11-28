// Handing Emma's order over (docs/town.md §18): only once the player has reached the one it is offered to. Pure, tested
// (deliveryWalk.test.ts). Until 2026-11-28 the page handed it over at once when the resident was indoors (`inside ?? true`)
// or the walk found no way, and two such hands to the wrong person lost the order without the player going anywhere
// (QA BUG-07). Now: indoors they come out to the walk (sim.walkToResident wakes them); no way there = a notice, no hand.

/** What the page does with a "give it to this one" while carrying an order. */
export type DeliveryApproach = 'walking' | 'give' | 'unreachable';

/**
 * `hasWorld`: the stage has a world to walk in (false = the list without 3D, where nobody walks: handed over at once).
 * `walk(give)`: starts the walk to them, `give` on arrival; false = no way there.
 */
export function approachForDelivery(hasWorld: boolean, walk: (give: () => void) => boolean, give: () => void): DeliveryApproach {
  if (!hasWorld) {
    give();
    return 'give';
  }
  return walk(give) ? 'walking' : 'unreachable';
}
