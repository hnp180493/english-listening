// The avatar files of the people the first picture shows, asked for while the stage is still being built: people are
// dressed from the first frame on (../chars/vrmPeople.ts), so on a first visit the network had nothing to do until every
// shader was compiled. Only the bytes: nothing is read or dressed here, and nothing waits for it. three's FileLoader
// lets a second request for a file still on its way join the first; one that has come is answered by the service
// worker's or the browser's cache.

import { FileLoader } from 'three';
import { getTownUi } from '../../townUi';
import { avatarOf } from '../chars/vrmPeople';
import type { Character3D } from '../contracts';
import type { Character3DPlus } from '../chars/person';

/** Files at once (the page's last chunks come down the same line). */
const AT_ONCE = 2;

/** Saved by the service worker already: dressing reads it from there, once, as before. */
async function saved(url: string): Promise<boolean> {
  try {
    return typeof caches !== 'undefined' && !!(await caches.match(url));
  } catch {
    return false;
  }
}

/** Fetch the files of these people, in this order, until `stop` says so. Never rejects. */
export async function fetchAvatarsAhead(people: readonly Character3D[], stop: () => boolean): Promise<void> {
  if (getTownUi().people !== 'anime' || (typeof location !== 'undefined' && location.protocol === 'file:')) return;
  const urls = new Set<string>();
  for (const ch of people) {
    const look = (ch as Partial<Character3DPlus>).look;
    if (!look) continue;
    const { who, quat } = avatarOf(ch.id, look);
    if (!quat) urls.add(who.url);
  }
  const left = [...urls];
  const one = async (): Promise<void> => {
    for (;;) {
      const url = left.shift();
      if (!url || stop()) return;
      if (await saved(url)) continue;
      if (stop()) return;
      const files = new FileLoader();
      // (what the avatar's own loader asks for: the two share one request)
      files.setResponseType('arraybuffer');
      // (one that does not come is asked for again by the dressing, which has its own tries)
      await files.loadAsync(url).catch(() => undefined);
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, one));
}
