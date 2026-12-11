// Can this browser draw the 3D town? WebGL 2 on a real graphics card ('gpu'), WebGL 2 only through a software renderer
// ('software': WARP / "Microsoft Basic Render Driver", SwiftShader, llvmpipe; the CPU draws, so the page offers the
// world instead of showing it: core/town/soft3d.ts), or none. Checked once per session.

import { isSoftwareGpu } from '../../../core/town/graphics';
import type { WebglSupport } from '../../../core/town/soft3d';
import { TOWN_PROBE } from './probe';

let known: WebglSupport | null = null;

function tryContext(caveat: boolean): { ok: boolean; name: string } {
  const c = document.createElement('canvas');
  const gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: caveat });
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const name = gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  (gl?.getExtension('WEBGL_lose_context') as { loseContext?: () => void } | null)?.loseContext?.();
  return { ok: !!gl, name };
}

export function webglSupport(): WebglSupport {
  if (known !== null) return known;
  try {
    // a real graphics card: the browser gives a context even when it is asked to refuse a slow one
    const hw = tryContext(true);
    if (hw.ok && !isSoftwareGpu(hw.name)) known = 'gpu';
    else known = hw.ok || tryContext(false).ok ? 'software' : 'none';
  } catch {
    known = 'none';
  }
  return known;
}

/**
 * Dev builds: `#/town?r=soft` draws the 3D town on a software renderer too, a frame or two a second. For a look at
 * it from a machine without a graphics card (an agent's headless browser, a remote session): screenshots, not play.
 * (Until 2026-11-25 an agent could not see the town it changed at all, and shipped walls nobody could see.)
 */
export function wantsSoft(hash: string = typeof window !== 'undefined' ? window.location.hash : ''): boolean {
  if (!TOWN_PROBE) return false;
  const q = hash.indexOf('?');
  return q >= 0 && new URLSearchParams(hash.slice(q + 1)).get('r') === 'soft';
}

/** Dev builds: `#/town?r=flat` shows the page as a browser without 3D sees it. */
export function wantsFlat(hash: string = typeof window !== 'undefined' ? window.location.hash : ''): boolean {
  if (!import.meta.env.DEV) return false;
  const q = hash.indexOf('?');
  return q >= 0 && new URLSearchParams(hash.slice(q + 1)).get('r') === 'flat';
}
