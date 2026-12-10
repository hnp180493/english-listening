// "Chi tiết đồ hoạ" (Cài đặt → Hiển thị; features/town/townUi.ts `detail`, this browser only): how much the 3D town
// and Westbay draw. Three tiers and "Tự động", which picks one from the device and steps down while frames stay slow
// (engine3d.ts measure). Pure: the engine and the settings page read it (docs/town.md §38).

export type DetailPick = 'auto' | 'low' | 'medium' | 'high';
export type DetailTier = 'low' | 'medium' | 'high';

export interface DetailSpec {
  /** The most device pixels drawn per CSS pixel (the screen's own ratio when lower). */
  pixelRatio: number;
  /** The sun's shadows: none, a 1024² map, a 2048² map. */
  shadows: 'off' | 'low' | 'high';
  /**
   * How many people, the nearest the middle of the view, cast a shadow (the others none: the shadow pass draws every
   * caster again). Not how many wear their avatar: somebody without one falls back to the body built in code, which
   * costs more draw calls than the avatar (measured: Westbay 227 → 388 calls a frame with 14 avatars instead of 22).
   */
  shadowPeople: number;
  /** How many of the people drawn, the nearest, move every frame; the others every `farEvery` frames (their time kept). */
  fullMotion: number;
  farEvery: number;
  /** Hair and clothes swing on their spring bones (the nearest `fullMotion` only, at any tier). */
  springs: boolean;
}

export const DETAIL_SPECS: Readonly<Record<DetailTier, DetailSpec>> = {
  high: { pixelRatio: 2, shadows: 'high', shadowPeople: 99, fullMotion: 12, farEvery: 2, springs: true },
  medium: { pixelRatio: 1.5, shadows: 'low', shadowPeople: 8, fullMotion: 6, farEvery: 2, springs: true },
  low: { pixelRatio: 1, shadows: 'off', shadowPeople: 0, fullMotion: 3, farEvery: 3, springs: false },
};

export const DETAIL_PICKS: readonly DetailPick[] = ['auto', 'low', 'medium', 'high'];

export function parseDetailPick(raw: unknown): DetailPick {
  return raw === 'low' || raw === 'medium' || raw === 'high' ? raw : 'auto';
}

export interface DeviceHints {
  /** navigator.hardwareConcurrency (0: unknown). */
  cores: number;
  /** navigator.deviceMemory in GB (0: unknown; Chromium only, capped at 8). */
  memoryGb: number;
  /** A phone or a tablet (a coarse pointer and no fine one, or a mobile user agent). */
  mobile: boolean;
  /** The graphics card's name (WEBGL_debug_renderer_info), '' when hidden. */
  gpu: string;
}

/** A graphics card that shares the computer's memory, or a software one: the town's full detail is too much there. */
const WEAK_GPU = /intel|uhd|iris|hd graphics|mali|adreno [1-5]\d\d\b|powervr|videocore|swiftshader|llvmpipe|basic render|software/i;
/** A card made for games. */
const STRONG_GPU = /nvidia|geforce|rtx|gtx|quadro|radeon (rx|pro)|\brx \d{3,4}|apple m\d (pro|max|ultra)/i;

/**
 * The tier "Tự động" starts from, before any frame is measured: from the device's hints (AFK City's idea, picked low on a
 * weak machine). A phone or a small machine starts low, a shared-memory card medium, a gaming card or an Apple chip high.
 */
export function autoTier(d: DeviceHints): DetailTier {
  const small = (d.cores > 0 && d.cores <= 4) || (d.memoryGb > 0 && d.memoryGb <= 4);
  if (d.mobile) return small ? 'low' : 'medium';
  if (small) return 'low';
  if (STRONG_GPU.test(d.gpu)) return 'high';
  if (WEAK_GPU.test(d.gpu)) return 'medium';
  // (a name the browser hides: a computer with 8 threads or more is taken as a fair one)
  return d.cores >= 8 ? 'high' : 'medium';
}

/** One tier lighter (null: the lightest already). */
export function lighter(t: DetailTier): DetailTier | null {
  return t === 'high' ? 'medium' : t === 'medium' ? 'low' : null;
}

/** The tier drawn for a pick: the pick itself, or for "Tự động" the device's start. */
export function tierFor(pick: DetailPick, d: DeviceHints): DetailTier {
  return pick === 'auto' ? autoTier(d) : pick;
}

/** The device's hints from the browser (anything missing reads as unknown). */
export function readDeviceHints(gl?: WebGLRenderingContext | WebGL2RenderingContext | null): DeviceHints {
  const nav = (typeof navigator !== 'undefined' ? navigator : {}) as Navigator & { deviceMemory?: number; userAgentData?: { mobile?: boolean } };
  let gpu = '';
  try {
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    if (gl && info) gpu = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  } catch {
    // hidden
  }
  let coarse = false;
  try {
    coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
  } catch {
    // unknown
  }
  const mobile = nav.userAgentData?.mobile === true || coarse || /android|iphone|ipad|mobile/i.test(nav.userAgent ?? '');
  return { cores: nav.hardwareConcurrency || 0, memoryGb: nav.deviceMemory || 0, mobile, gpu };
}
