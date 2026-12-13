// "Đồ họa" in the app's own screens (core/town/graphics.ts, this browser only): the hook, the five labels, the level
// "Tự động" picked on this device, and a short list of what a level changes. Used by Cài đặt → Hiển thị and by the
// town's settings pill.

import { useMemo, useSyncExternalStore } from 'react';
import { GFX_CHOICES, flagsFor, getGfxChoice, readDevice, resolveGfx, subscribeGfx, type GfxChoice, type GfxLevel } from '../../core/town/graphics';

export function useGfxChoice(): GfxChoice {
  return useSyncExternalStore(subscribeGfx, getGfxChoice, getGfxChoice);
}

/** The labels, in Vietnamese (the elements translate them in English mode). */
export const GFX_LABEL: Record<GfxChoice | 'min', string> = {
  auto: 'Tự động',
  min: 'Tối thiểu',
  low: 'Thấp',
  medium: 'Vừa',
  high: 'Cao',
  ultra: 'Rất cao',
};

export const GFX_OPTIONS: { value: GfxChoice; label: string }[] = GFX_CHOICES.map((value) => ({ value, label: GFX_LABEL[value] }));

/** The level "Tự động" means on this device (reads the GPU's name once, through a throwaway WebGL context). */
export function useAutoLevel(): GfxLevel {
  return useMemo(() => resolveGfx('auto', readDevice()), []);
}

/** What a level changes, in one short line (Vietnamese; the element translates it). */
export function gfxSummary(level: GfxLevel): string {
  const f = flagsFor(level);
  if (level === 'min') return 'Một nửa độ phân giải, không bóng, ít cây, ít người, 30 hình/giây. Cho máy không có card đồ họa.';
  if (!f.shadows) return 'Không đổ bóng, ít cây, ảnh vừa với màn hình. Nhẹ nhất, cho máy yếu và điện thoại.';
  if (level === 'medium') return 'Đổ bóng nhỏ, bớt cây, màu theo giờ. Cân bằng cho laptop thường.';
  if (level === 'high') return 'Bóng sắc, đủ cây, màu theo giờ, cảnh biển. Mặc định cho máy khỏe.';
  return 'Vẽ nhiều điểm ảnh hơn màn hình, bóng rất sắc, đủ mọi thứ. Cho máy mạnh.';
}
