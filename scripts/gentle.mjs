/**
 * Being gentle with the owner's machine (2026-12-17: five agent sessions at once, 8 cores at 100%, a click took
 * seconds). Two things every script that opens a headless browser does:
 *
 *  - `beGentle()`: this process and what it starts run below normal priority (Windows children inherit it), so the
 *    owner's own programs go first;
 *  - `guardBrowser(proc)`: a browser never outlives its script. A script killed from outside (an agent's command that
 *    ran out of time) never reaches its `finally`: the town then went on drawing on the software renderer for hours,
 *    two such browsers took the whole CPU. A small watcher of its own ends the browser and its children when the
 *    script is gone, or after `maxMin` minutes.
 */
import { spawn } from 'node:child_process';
import { constants, setPriority } from 'node:os';

export function beGentle(pid = 0) {
  try {
    setPriority(pid, constants.priority.PRIORITY_BELOW_NORMAL);
  } catch {
    // not allowed here: it runs at the usual priority
  }
}

/**
 * Edge on Windows starts itself again as another process and lets the first one end: the script's `kill()` and the
 * watcher below then hold a dead pid, and the real browser stays for good (2026-12-17: five of them left open). With
 * this flag the process that was started is the browser. Every script passes it.
 */
export const NO_RELAUNCH = '--edge-skip-compat-layer-relaunch';

/** The watcher's code: `node -e WATCH <script pid> <browser pid> <deadline ms>`. */
const WATCH = `
const { execFileSync } = require('node:child_process');
const [owner, browser, deadline] = process.argv.slice(1).map(Number);
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const end = () => {
  try {
    if (process.platform === 'win32') execFileSync('taskkill', ['/PID', String(browser), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
    else process.kill(browser, 'SIGKILL');
  } catch {}
  process.exit(0);
};
setInterval(() => { if (!alive(browser)) process.exit(0); if (!alive(owner) || Date.now() > deadline) end(); }, 2000);
`;

export function guardBrowser(proc, { maxMin = 20 } = {}) {
  if (!proc?.pid) return;
  const w = spawn(process.execPath, ['-e', WATCH, String(process.pid), String(proc.pid), String(Date.now() + maxMin * 60_000)], { detached: true, stdio: 'ignore', windowsHide: true });
  w.unref();
}
