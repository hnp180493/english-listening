// "A listening scene is open" (owner, 2026-12-18: "đừng để tiếng người dân đi đường lọt vào"): while a talk, an episode,
// a scene or a panel with lines to hear is up (the town and Westbay), nothing else in the world may speak over it.
// One flag, set by the page (TownPage / CityPage) and read by core/tts `speak` for every playback marked `ambient`
// (a passer-by's shout, a keeper's call, a greeting, the lane's driver). The scene's own lines are never marked.
// Ambient sound effects and music are not speech and do not look at it. Pure state, no browser calls (tts.ts stops the
// ambient speech when a scene opens, through `onListeningSceneOpen`).

let open = false;
const listeners = new Set<() => void>();

/** The rule: an ambient line is held back while a scene is open; every other line always plays. */
export function ambientSpeechAllowed(sceneOpen: boolean, ambient: boolean): boolean {
  return !(ambient && sceneOpen);
}

export function listeningSceneOpen(): boolean {
  return open;
}

/** The page says whether a listening scene is open. Opening it (not repeating it) tells the listeners. */
export function setListeningScene(next: boolean): void {
  if (next === open) return;
  open = next;
  if (next) for (const f of [...listeners]) f();
}

/** Called each time a scene opens; returns the way to stop listening. */
export function onListeningSceneOpen(f: () => void): () => void {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
}
