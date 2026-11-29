// Who of Westbay can be courted (docs/marriage-plan.md §7, M4) and what they think of a gift from the town's Tiệm quà
// (data/townGifts ids), kept apart from their scenes (./index, ~400 kB) so the friendship rules (core/town/friendship)
// can know them without loading their lines. Each taste follows what their lines say about them (docs/city.md and
// ./<id>.ts); unlike the town's residents, nobody has said it in a talk yet (a guess the owner may change).

export interface CityTaste {
  loves: string[];
  likes: string[];
  dislikes: string[];
}

export const CITY_TASTES: Readonly<Record<string, CityTaste>> = {
  // a driver who lives in his car and on its radio; noodles between fares, never a plant (nowhere to put it)
  rico: { loves: ['spicy-noodles', 'headphones'], likes: ['iced-latte', 'comic-book'], dislikes: ['house-plant'] },
  // a busker who writes on anything; eats on Gianna's step
  jonah: { loves: ['notebook', 'headphones'], likes: ['fresh-bread', 'chocolate'], dislikes: ['board-game'] },
  // Bay FM's sound man: sea stories off the bottom-left shelf, tea, quiet
  kit: { loves: ['novel', 'green-tea'], likes: ['notebook', 'headphones'], dislikes: ['roses'] },
  // the voice of Bay FM: "the kettle's on", letters in a shoebox
  marcus: { loves: ['green-tea', 'notebook'], likes: ['honey', 'novel'], dislikes: ['spicy-noodles'] },
  // a barista who counts her lemon-cake attempts and every dollar of the pitch
  tess: { loves: ['lemon-cake', 'notebook'], likes: ['fresh-bread', 'sunflowers'], dislikes: ['bubble-tea'] },
  // an editor: pen for serious, pencil for provisional; three umbrellas at Pete's
  claire: { loves: ['novel', 'notebook'], likes: ['scarf', 'green-tea'], dislikes: ['comic-book'] },
  // Meridian's operations manager, three phones, Saturdays at Mei's
  priya: { loves: ['house-plant', 'chocolate'], likes: ['fruit-basket', 'green-tea'], dislikes: ['board-game'] },
  // the spice stall; her mum's basil and Sunday cooking
  amira: { loves: ['honey', 'house-plant'], likes: ['fruit-basket', 'scarf'], dislikes: ['spicy-noodles'] },
};

/** Their names (core/town/cityPeople has them too; here so the friendship rules need not load it). */
export const CITY_NAMES: Readonly<Record<string, string>> = { rico: 'Rico', jonah: 'Jonah', kit: 'Kit', marcus: 'Marcus', tess: 'Tess', claire: 'Claire', priya: 'Priya', amira: 'Amira' };

/** The Westbay people who can be courted (and so gain friendship: core/town/friendship). */
export const CITY_COURTABLE: readonly string[] = Object.keys(CITY_TASTES);
