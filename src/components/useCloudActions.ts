// The account actions shared by Cài đặt → Tài khoản (features/settings/CloudSection.tsx), the shell's account box
// (AccountBox.tsx) and the sync banner: the same calls to cloudController.ts, one "busy" while a call runs and the
// message it left. Nothing here talks to the network itself.

import { useEffect, useState } from 'react';
import { clearCloudNotice, cloudSyncNow, isPortableFile, signInWithGoogle, signOutCloud, submitPortableCode } from '../core/cloud/cloudController';

export type CloudMsg = { kind: 'ok' | 'error'; text: string } | null;

/** Said after "Đăng xuất": the data stays on both sides. */
export const SIGNED_OUT_TEXT = 'Đã đăng xuất. Dữ liệu vẫn còn trên máy này và trong tài khoản.';

export function useCloudActions() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<CloudMsg>(null);
  // the page is on its way to Google: stay busy until it has gone (a second click would start a second sign-in)
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (!leaving) return;
    // back from Google with the browser's back button (page restored from the back/forward cache): usable again
    const back = (e: PageTransitionEvent) => {
      if (e.persisted) setLeaving(false);
    };
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, [leaving]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch {
      setMsg({ kind: 'error', text: 'Có lỗi không mong muốn. Hãy thử lại.' });
    } finally {
      setBusy(false);
    }
  };

  /** "Đăng nhập bằng Google": the page leaves for Google (web) or opens the web app in a new tab (portable file). */
  const signIn = () =>
    run(async () => {
      clearCloudNotice();
      setMsg(null);
      const r = await signInWithGoogle();
      if (r.message) setMsg({ kind: r.ok ? 'ok' : 'error', text: r.message });
      else if (r.ok && !isPortableFile()) setLeaving(true);
    });

  /** Portable file: the code the web app showed. Resolves true when it was taken. */
  const submitCode = async (code: string): Promise<boolean> => {
    const taken = { ok: false };
    await run(async () => {
      clearCloudNotice();
      setMsg(null);
      const r = await submitPortableCode(code);
      if (!r.ok && r.message) setMsg({ kind: 'error', text: r.message });
      taken.ok = r.ok;
    });
    return taken.ok;
  };

  /** "Đồng bộ ngay": runs one cycle and says how it ended. */
  const syncNow = () =>
    run(async () => {
      setMsg(null);
      const r = await cloudSyncNow();
      if (r) setMsg({ kind: r.ok ? 'ok' : 'error', text: r.text });
    });

  const signOut = () =>
    run(async () => {
      await signOutCloud();
      setMsg({ kind: 'ok', text: SIGNED_OUT_TEXT });
    });

  return { busy: busy || leaving, msg, setMsg, signIn, submitCode, syncNow, signOut };
}
