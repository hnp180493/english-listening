// Dressing somebody in their avatar (./vrmBody.ts wearVrm) is a long piece of work on the main thread: read all at once it
// was one hitch of 50–300 ms each time somebody walked, or drove, into view (docs/town.md §52). It is cut into steps
// with a `breathe()` between them: while the town is on the screen one step runs a frame, whoever it is for, so two
// people arriving together never add up. Behind the loading card nothing waits (setDressPace(false)): sooner is better.

/** A frame that never comes (a hidden tab stops requestAnimationFrame) is not waited for longer than this. */
const NO_FRAME_MS = 120;

const waiting: (() => void)[] = [];
let paced = false;
let asked = false;

/** True: the town is on the screen, one step a frame. False (the loading card, the town left): no waiting at all. */
export function setDressPace(on: boolean): void {
  paced = on;
  if (!on) for (const go of waiting.splice(0)) go();
}

function nextFrame(run: () => void): void {
  let done = false;
  const once = (): void => {
    if (done) return;
    done = true;
    run();
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(once);
  setTimeout(once, NO_FRAME_MS);
}

function ask(): void {
  if (asked) return;
  asked = true;
  nextFrame(() => {
    asked = false;
    waiting.shift()?.();
    if (waiting.length > 0) ask();
  });
}

/** Let the frame be drawn before the next step (first come, first served). */
export function breathe(): Promise<void> {
  if (!paced) return Promise.resolve();
  return new Promise((go) => {
    waiting.push(go);
    ask();
  });
}
