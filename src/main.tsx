import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './fonts.css';
import './index.css';
import { preloadAudioManifest } from './core/audioManifest';
import { initCloudSync } from './core/cloud/cloudController';
import { ADMIN } from './core/admin';
import { reloadReview } from './core/review/api';
import { getSettings, reloadSettings } from './core/settings';
import { reloadStats } from './core/stats';
import { forgetGameClock } from './core/town/gameClock';
import { applyGameResetHere } from './core/town/gameReset';
// the relationship and mood rules count game days: the story's clock, installed before anything reads them
import { reloadStoryDays } from './core/town/storyLedger';
import { freshGameTownUi } from './features/town/townUi';
import { applyTheme } from './core/theme';
import { i18nMisses } from './i18n';
import { applyLang } from './i18n/load';
import App from './App';
import RootBoundary from './components/RootBoundary';

// A tab of an older deploy asking for a chunk a newer deploy removed reloads itself once, but only from a page's
// boundary (components/PageBoundary.tsx, staleReload.ts), after the server said the file is gone. No `vite:preloadError`
// listener reloads: Vite fires it for EVERY failed import(), also those whose caller falls back on purpose (the avatars,
// the dictionaries, the town's panels), and a reload there lost a job run on a flaky network.

/** Runs one boot step; a failure (e.g. unreadable stored data) is logged and the app still renders. */
function safely(step: string, fn: () => void): void {
  try {
    fn();
  } catch (e) {
    console.warn(`Khởi động: bỏ qua bước "${step}" do lỗi`, e);
  }
}

// Apply the saved theme before the first paint of React content.
safely('theme', () => applyTheme(getSettings().theme));

async function boot() {
  // Account sync (Google sign-in, Supabase): if signed in, bring this browser's data in step before anything reads it.
  // Never waits longer than ~1.5 s. It also retires the old folder sync's leftovers quietly.
  try {
    await initCloudSync(1500);
  } catch {
    // sync is optional; the app works on local data
  }
  // the admin sandbox (core/admin.ts): everything open the first time it starts (its seed reads the town's data: loaded
  // only in the sandbox, so a learner's first page does not download the town's stories)
  if (ADMIN)
    try {
      const { seedAdmin } = await import('./features/admin/seed');
      safely('admin', seedAdmin);
    } catch {
      // the sandbox starts empty
    }
  // "Chơi lại thị trấn từ đầu" made on another machine: this browser's own game bits (clock, spot, heat, phone, the
  // Play menu's memory) start over too, once (core/town/gameReset.ts). The story's days read the clock at import.
  safely('game-reset', () => {
    if (applyGameResetHere(window.localStorage, freshGameTownUi)) forgetGameClock();
  });
  // Settings/stats/story days were read at import time; pick up whatever the sync wrote.
  safely('story-days', reloadStoryDays);
  safely('settings', reloadSettings);
  safely('stats', reloadStats);
  safely('review', reloadReview);
  safely('theme', () => applyTheme(getSettings().theme));
  // English mode: its dictionaries load before the first render (a failed load leaves the texts Vietnamese).
  try {
    await applyLang(getSettings().lang);
  } catch {
    // the interface stays Vietnamese
  }

  const root = document.getElementById('root');
  if (root) {
    createRoot(root).render(
      <StrictMode>
        <RootBoundary>
          <App />
        </RootBoundary>
      </StrictMode>,
    );
  }

  // Shipped clips: load their manifest now (after the page itself), so the first ▶ rarely waits for it. Waiting would
  // also put the browser voice outside the click on iOS, which then stays silent.
  safely('audio', () => {
    if (getSettings().voiceEngine === 'browser') return;
    if (document.readyState === 'complete') preloadAudioManifest();
    else window.addEventListener('load', () => preloadAudioManifest(), { once: true });
  });
}

void boot();

// Development: the Vietnamese texts English mode showed untranslated, for the console (docs/i18n.md).
if (import.meta.env.DEV) (window as unknown as { i18nMisses: typeof i18nMisses }).i18nMisses = i18nMisses;

// Offline support: only in production builds (the dev server serves modules that must not be cached).
// Skipped for the portable single-file build opened from disk (file://), where service workers cannot run.
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      // Offline mode is optional; the app works without it.
    });
  });
}
