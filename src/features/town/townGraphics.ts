// What the game draws off its stage (portraits, thumbnails, loot, the people's shared materials, hats and props) lives as
// long as one of its two pages is up, the town or Westbay, and is freed when the game is left from either.
import { disposeHats } from './three/chars/hats';
import { disposeLootAvatar } from './three/chars/lootAvatar';
import { disposeSharedMaterials } from './three/chars/materials';
import { disposePortraits } from './three/chars/portrait';
import { disposeProps } from './three/chars/props';
import { disposeOffscreen } from './three/offscreen';
import { disposeThumbs } from './three/thumbs';

/** The game's pages on screen now (the bus from one to the other, or a quick visit away and back, mounts the next before the last one's clean-up ran). */
let pages = 0;

/**
 * A page of the game is up, until the returned function is called. The last one gone, the offscreen renderer and
 * everything shared is freed: after the stage's own clean-up (engine.destroy), and only when no other page has come
 * up meanwhile.
 */
export function holdTownGraphics(): () => void {
  pages += 1;
  return () => {
    pages -= 1;
    window.setTimeout(() => {
      if (pages > 0) return;
      disposePortraits();
      disposeLootAvatar();
      disposeThumbs();
      disposeOffscreen();
      disposeSharedMaterials();
      disposeHats();
      disposeProps();
    }, 0);
  };
}
