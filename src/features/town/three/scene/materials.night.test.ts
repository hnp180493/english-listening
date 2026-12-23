// The night's lights in the shared materials (2026-12-18): bulbs in their own colours, red ones blinking; accent strips
// lit by the facade shader. The shaders compile in the browser only: these check what is wired and what is decided.
import { describe, expect, it } from 'vitest';
import { Color } from 'three';
import { ACCENT_STRIP, BULB_LIGHT, isLampGlass, isRedBulb, makeMaterials, RED_PULSE_HIGH, RED_PULSE_LOW, RED_PULSE_S, redPulse } from './materials';
import { ACCENT_H } from './midrise';
import { LANTERN_PAPER } from '../../motivation3d';
import { C } from './palette3d';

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
  it('only warm lamp glass is milky by day and amber at night: a string of coloured lights keeps its colours', () => {
    expect(isLampGlass(new Color(C.glow))).toBe(1);
    // (the paper lanterns', the string lights' gold and the taxi's sign among them)
    for (const other of [...LANTERN_PAPER, '#ffc04a', '#ffd84a', '#ffd9a0', '#ff6a5a', '#ff9fb2', '#bfe3ff', '#c8f59a', '#7fd6ff', '#ffffff']) expect(isLampGlass(new Color(other))).toBeLessThan(0.1);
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
    expect(s.fragmentShader).toContain('fcEmit = diffuseColor.rgb * 1.5 * mix(0.2, 1.0, smoothstep(0.8, 2.2, 0.035 / fcPx));');
  });
  it('a strip under about two pixels dims instead of crawling: the shader knows how tall the strip is', () => {
    expect(ACCENT_STRIP).toBe(ACCENT_H);
  });
});

// (owner 2026-12-18: "mấy cái đèn đừng gây bug đó, từng có bug lấp loé nhức mắt xảy ra rồi")
describe('the red lights pulse without flicker', () => {
  it('slow: one rise and fall every few seconds, well under 1 Hz', () => {
    expect(RED_PULSE_S).toBeGreaterThanOrEqual(2.5);
    expect(BULB_LIGHT).toContain(`uTime / ${RED_PULSE_S}`);
  });
  it('soft and bounded: never dark, never a jump between two frames at 60 fps (or at 15)', () => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const dt of [1 / 60, 1 / 15]) {
      let prev = redPulse(0);
      for (let t = dt; t < 30; t += dt) {
        const v = redPulse(t);
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
        // the steepest a raised cosine squared moves is about 1.3 × its range per period
        expect(Math.abs(v - prev)).toBeLessThan((RED_PULSE_HIGH - RED_PULSE_LOW) * 1.35 * (dt / RED_PULSE_S) * Math.PI + 1e-9);
        prev = v;
      }
    }
    expect(lo).toBeGreaterThanOrEqual(RED_PULSE_LOW - 1e-9);
    expect(lo).toBeGreaterThan(0.3);
    expect(hi).toBeLessThanOrEqual(RED_PULSE_HIGH + 1e-9);
    expect(hi).toBeLessThanOrEqual(1.2);
  });
  it('every red light in step: no phase drawn from where a pixel lies, so one light never splits in two', () => {
    expect(BULB_LIGHT).not.toMatch(/vBulbW|fract\(sin|hash/);
  });
});

describe("the bridge's cables", () => {
  it('pale and light by day, dark and more solid by night, drawn after the see-through sea', () => {
    const m = makeMaterials();
    m.setNight(0);
    const day = m.cable.color.clone();
    const dayOpacity = m.cable.opacity;
    m.setNight(1);
    expect(m.cable.color.getHSL({ h: 0, s: 0, l: 0 }).l).toBeLessThan(day.getHSL({ h: 0, s: 0, l: 0 }).l);
    expect(m.cable.opacity).toBeGreaterThan(dayOpacity);
    expect(m.cable.transparent).toBe(true);
    expect(m.cable.depthWrite).toBe(false);
    expect(m.sea.transparent).toBe(true);
    m.dispose();
  });
});
