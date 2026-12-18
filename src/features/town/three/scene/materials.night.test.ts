// The night's lights in the shared materials (2026-12-18): bulbs in their own colours, red ones blinking; accent strips
// lit by the facade shader. The shaders compile in the browser only: these check what is wired and what is decided.
import { describe, expect, it } from 'vitest';
import { Color } from 'three';
import { BULB_LIGHT, isRedBulb, makeMaterials } from './materials';

const stub = () => ({
  uniforms: {} as Record<string, unknown>,
  vertexShader: '#include <common>\n#include <begin_vertex>\n#include <worldpos_vertex>\n#include <color_vertex>',
  fragmentShader: '#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <emissivemap_fragment>',
});

describe('bulbs glow in their own colours', () => {
  it('the bulb material reads its vertex colours and the clock', () => {
    const mats = makeMaterials();
    expect(mats.bulb.vertexColors).toBe(true);
    const s = stub();
    mats.bulb.onBeforeCompile(s as never, null as never);
    expect(s.uniforms.uTime).toBe(mats.shared.time);
    expect(s.uniforms.uSway).toBe(mats.shared.sway);
    expect(s.fragmentShader).toContain('totalEmissiveRadiance *= vColor.rgb');
    expect(s.vertexShader).toContain('vBulbW =');
  });
  it('only the red lights blink: aviation red yes; gold, amber, pink and cool white no', () => {
    const lin = (hex: string) => new Color(hex);
    for (const red of ['#ff6a5a', '#ff6a55']) expect(isRedBulb(lin(red))).toBe(true);
    for (const other of ['#ffb84a', '#ffcf73', '#ff9fb2', '#bfe3ff', '#ffd27a', '#c8f59a', '#ffd9a0', '#ffe08a']) expect(isRedBulb(lin(other))).toBe(false);
    // the shader's test is the same numbers
    expect(BULB_LIGHT).toContain('step(0.7, vColor.r) * (1.0 - smoothstep(0.18, 0.3, vColor.g))');
  });
});

describe('accent strips', () => {
  it('the facade shader lights aFacade.x = -1 in its own colour at night', () => {
    const mats = makeMaterials();
    const s = stub();
    mats.std.onBeforeCompile(s as never, null as never);
    expect(s.fragmentShader).toContain('else if (vFacade.x < -0.5)');
    expect(s.fragmentShader).toContain('fcEmit = diffuseColor.rgb * 1.5;');
  });
});
