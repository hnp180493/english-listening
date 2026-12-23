// One lazy panel per activity: the page renders PANELS[id] inside the stage. Each file is owned by its activity.
import { createElement, lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { tr } from '../../../i18n';
import type { ActivityId, ActivityPanelProps } from './types';

/** How long a panel chunk may take before the sheet shows a retry (Vite hang left "Đang mở…" forever). */
const PANEL_LOAD_MS = 12_000;

function lazyPanel(load: () => Promise<{ default: ComponentType<ActivityPanelProps> }>): LazyExoticComponent<ComponentType<ActivityPanelProps>> {
  return lazy(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('panel-timeout')), PANEL_LOAD_MS);
    });
    return Promise.race([load(), timeout]).then(
      (m) => {
        if (timer) clearTimeout(timer);
        return m;
      },
      (err) => {
        if (timer) clearTimeout(timer);
        console.error('activity panel failed to load', err);
        return {
          default: function PanelLoadFail({ onClose }: ActivityPanelProps) {
            // (React's own createElement: no element translates its text here, so tr)
            return createElement(
              'p',
              { className: 'town-build-hint' },
              tr('Không mở được panel (mạng hoặc HMR kẹt). Đóng rồi mở lại, hoặc hard reload. '),
              onClose
                ? createElement(
                    'button',
                    { type: 'button', className: 'btn btn-ghost btn-sm', onClick: onClose },
                    tr('Đóng'),
                  )
                : null,
            );
          },
        };
      },
    );
  });
}

/** Warm the fish chunk before the sheet opens (harbour prompt / Chơi → Câu cá). */
export function preloadFishPanel(): void {
  void import('./FishPanel');
}

export const PANELS: Record<ActivityId, LazyExoticComponent<ComponentType<ActivityPanelProps>>> = {
  fish: lazyPanel(() => import('./FishPanel')),
  farm: lazyPanel(() => import('./FarmPanel')),
  eggs: lazyPanel(() => import('./EggPanel')),
  wardrobe: lazyPanel(() => import('./WardrobePanel')),
  album: lazyPanel(() => import('./AlbumPanel')),
  gifts: lazyPanel(() => import('./GiftShopPanel')),
  journal: lazyPanel(() => import('./JournalPanel')),
  cafe: lazyPanel(() => import('./CafePanel')),
  case: lazyPanel(() => import('./CasePanel')),
  delivery: lazyPanel(() => import('./DeliveryPanel')),
  love: lazyPanel(() => import('../romance/LovePanel')),
  character: lazyPanel(() => import('../romance/CharacterPanel')),
  listen: lazyPanel(() => import('../scenes/ListenPanel')),
  season: lazyPanel(() => import('../city/SeasonPanel')),
  garage: lazyPanel(() => import('./GaragePanel')),
  home: lazyPanel(() => import('../home/HomePanel')),
  memories: lazyPanel(() => import('../cg/MemoriesPanel')),
  chat: lazyPanel(() => import('../../chat/ChatPanel')),
  request: lazyPanel(() => import('./RequestPanel')),
};
