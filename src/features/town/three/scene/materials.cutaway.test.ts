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
    expect(sh.fragmentShader).toMatch(/tn\.w > 0\.0/);
    expect(sh.vertexShader).toContain('vHoleW');
  });
  it('windows: unlit glass and walls darken at night, lit ones are amber with a few cool white', () => {
    expect(sh.fragmentShader).toContain('fcDark');
    expect(sh.fragmentShader).toContain('fcAmber');
    expect(sh.fragmentShader).toContain('fcOff');
  });
});
