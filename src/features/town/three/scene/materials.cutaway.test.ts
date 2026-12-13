import { describe, expect, it } from 'vitest';
import { makeMaterials } from './materials';

type Sh = { uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string };
const compile = (m: { onBeforeCompile: (s: never, r: never) => void }): Sh => {
  const s: Sh = {
    uniforms: {},
    vertexShader: '#include <common>\n#include <begin_vertex>\n#include <project_vertex>\n#include <worldpos_vertex>',
    fragmentShader: '#include <common>\n#include <clipping_planes_fragment>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <emissivemap_fragment>\n#include <dithering_fragment>',
  };
  m.onBeforeCompile(s as never, undefined as never);
  return s;
};

describe("Westbay's cutaway and night windows (the shader, as text)", () => {
  const mats = makeMaterials();
  const sh = compile(mats.std as never);
  it('every merged thing carries the tunnel from the camera to the person (two of them: the player, the resident)', () => {
    expect(mats.shared.tunnel.value).toHaveLength(2);
    expect(mats.shared.tunnel.value.every((t) => t.w === 0)).toBe(true);
    expect(sh.uniforms.uTunnel).toBe(mats.shared.tunnel);
    expect(sh.fragmentShader).toContain('uniform vec4 uTunnel[2]');
    expect(sh.vertexShader).toContain('vHoleW');
    // cutaway discard killed — no more floating floor-slab walls (owner 2026-12-11)
    expect(sh.fragmentShader).toMatch(/if \(false && vHoleY/);
    expect(sh.fragmentShader).not.toMatch(/dot\(floor\(gl_FragCoord\.xy\)/);
  });
  it('windows: unlit glass and walls darken at night, lit ones are amber with a few cool white', () => {
    expect(sh.fragmentShader).toContain('fcDark');
    expect(sh.fragmentShader).toContain('fcAmber');
    expect(sh.fragmentShader).toContain('fcOff');
  });
  it('facades: the grid is fixed on the wall and filtered over the pixel, the glass a mirror of the sky (owner 2026-12-11 "lập loè", AFK glass)', () => {
    const f = sh.fragmentShader;
    // the window grid never depends on the camera's distance (it slid and re-counted windows as the walker moved)
    expect(f).not.toContain('fcCam');
    expect(f).not.toContain('fcDens');
    expect(f).not.toContain('fcNightFlat');
    // windows and slabs averaged over the pixel's footprint; a window's own numbers fade to their means by screen size
    expect(f).toContain('float fcBox(float x, float a, float b, float w)');
    expect(f).toMatch(/fcWin = fcBox\(fcCell\.x/);
    expect(f).toMatch(/float fcFar = .*smoothstep\(0\.1, 0\.25, fcFw\)/);
    expect(f).toContain('fcCenter');
    expect(f).toContain('fcCool');
    expect(f).not.toContain('atan(vWn');
    // lit or dark: a step on a number fixed to each window, never a soft threshold that crawls
    expect(f).toContain('step(fcH2, 0.03)');
    // a window is picked by whole numbers: interpolated seeds made the hash differ pixel by pixel (owner 2026-12-12 salt and pepper)
    expect(f).toContain('floor(fcSeed * 97.0 + 0.5)');
    expect(f).toMatch(/vec2 fcK = fcId \+ vec2\(fcSeedI/);
    // the glass mirrors the sky by the angle it is seen at
    expect(f).toContain('reflect(-fcV, fcN)');
    expect(f).toContain('fcFr');
    expect(mats.std.dithering).toBe(false);
  });
});

describe('the lit windows’ halo never draws a line at a cell edge', () => {
  // fcInt / fcBox of the facade shader, in JS: a pixel-wide average of [a, b] in each unit cell
  const fract = (x: number) => x - Math.floor(x);
  const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
  const fcInt = (x: number, a: number, b: number) => Math.floor(x) * (b - a) + clamp(fract(x), a, b) - a;
  const fcBox = (x: number, a: number, b: number, w: number) => (fcInt(x + 0.5 * w, a, b) - fcInt(x - 0.5 * w, a, b)) / w;
  it('a part past [0, 1] spikes at the edge (the white lines, owner 2026-12-12); kept inside it stays a share', () => {
    const w = 0.01;
    expect(fcBox(3, -0.13, 1.13, w)).toBeGreaterThan(10);
    for (let x = 0; x < 4; x += 0.0007) expect(fcBox(x, 0, 1, w)).toBeLessThanOrEqual(1 + 1e-9);
  });
  it('the shader clamps the halo’s part of the cell', () => {
    const src = compile(makeMaterials().std as never).fragmentShader;
    expect(src).toContain('max(0.0, fcMx - 0.18), min(1.0, 1.0 - fcMx + 0.18)');
    expect(src).toContain('max(0.0, fcLo - 0.18), min(1.0, fcHi + 0.18)');
  });
});
