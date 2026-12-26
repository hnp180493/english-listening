// The shell's account box (owner, 2026-11-29: "hiện tại không thể nào biết được đã login chưa, ai đời lại giấu ở cài
// đặt"): always on screen when the build has account sync. Desktop: a row at the foot of the sidebar (and of the phone's
// menu); phone top bar: a round button beside the menu. Either opens a Popover to sign in, try a failed sync again (no
// "Đồng bộ ngay": the sync runs by itself, owner 2026-11-29) or sign out with the
// same calls as Cài đặt → Tài khoản (useCloudActions), which stays the full place (merge, the portable file's code…).
// Labels come from core/cloud/account.ts (pure, tested). Hidden entirely in a build without a project.

import { useState } from 'react';
import { CircleUserRound, FlaskConical, LogIn, LogOut, RefreshCw, Settings } from 'lucide-react';
import { ADMIN } from '../core/admin';
import { accountView, type AccountView } from '../core/cloud/account';
import { isPortableFile, useCloudSync, type CloudState } from '../core/cloud/cloudController';
import { cloudConfigured } from '../core/cloud/config';
import { hrefFor } from '../core/nav';
import { useNow } from '../features/home/hooks';
import { Icon } from './Icon';
import Popover from './Popover';
import SignOutConfirm from './SignOutConfirm';
import { closeMenu } from './shellMenu';
import { useCloudActions } from './useCloudActions';
import './AccountBox.css';

const SETTINGS_HREF = () => hrefFor('settings', { section: 'account' });
/** CloudSection's ACCOUNT_SECTION_ID (not imported: Cài đặt stays out of the shell's code; AccountBox.test.ts compares). */
const SETTINGS_SECTION = 'set-account';

/**
 * A press on a link to SETTINGS_HREF. When the page already has that address nothing changes, so nothing would close the
 * phone's menu or bring the account back into view: done here (the scroll once the menu has let go of the page).
 */
function goToSettings(close: () => void) {
  close();
  closeMenu();
  if (window.location.hash !== SETTINGS_HREF()) return;
  window.requestAnimationFrame(() => document.getElementById(SETTINGS_SECTION)?.scrollIntoView({ block: 'start' }));
}

/** `data-vi` for the title when it is the account's own name (a one-word name can be a word of the dictionary). */
const ownName = (view: AccountView) => (view.kind === 'signed-in' && view.title !== 'Tài khoản Google' ? '' : undefined);

function Avatar({ view, size }: { view: AccountView; size: 'sm' | 'md' }) {
  const lead =
    view.kind === 'signed-in' && view.initial ? (
      <span className="acct-initial">
        {view.initial}
      </span>
    ) : view.kind === 'admin' ? (
      <Icon icon={FlaskConical} size={size === 'sm' ? 18 : 17} />
    ) : (
      <Icon icon={CircleUserRound} size={size === 'sm' ? 22 : 20} strokeWidth={1.75} />
    );
  return (
    <span className={`acct-avatar acct-avatar--${size}` + (view.kind === 'signed-in' ? ' is-in' : '')} aria-hidden="true">
      {lead}
      {view.dot && <span className={`acct-dot is-${view.dot}`} />}
    </span>
  );
}

function Panel({ view, cloud, close }: { view: AccountView; cloud: CloudState; close: () => void }) {
  const { busy, msg, signIn, syncNow, signOut } = useCloudActions();
  const [confirmOut, setConfirmOut] = useState(false);
  const portable = isPortableFile();
  const settingsLink = (
    <a className="acct-settings-link" href={SETTINGS_HREF()} onClick={() => goToSettings(close)}>
      <Icon icon={Settings} size={15} />
      Cài đặt tài khoản
    </a>
  );

  if (view.kind === 'admin') {
    return (
      <div className="acct-panel-body">
        <p className="acct-hint">Đang chơi trên dữ liệu thử của chế độ admin: không đồng bộ, không cần đăng nhập. Tiến độ thật không bị đụng tới.</p>
      </div>
    );
  }

  if (view.kind === 'signed-in') {
    return (
      <div className="acct-panel-body">
        <div className="acct-who">
          <Avatar view={view} size="md" />
          <div className="acct-who-text">
            <span className="acct-who-name" data-vi={ownName(view)}>
              {view.title}
            </span>
            {view.email && view.email !== view.title && (
              <span className="acct-who-email">
                {view.email}
              </span>
            )}
          </div>
        </div>
        <p className="acct-state" role="status">
          {view.line}
        </p>
        {cloud.status === 'error' && cloud.error && <p className="acct-hint">{cloud.error} Dữ liệu trên máy này vẫn được giữ nguyên.</p>}
        {confirmOut ? (
          <SignOutConfirm
            busy={busy}
            onConfirm={() => {
              setConfirmOut(false);
              void signOut();
            }}
            onCancel={() => setConfirmOut(false)}
            className="acct-confirm"
            titleClassName="acct-confirm-title"
            hintClassName="acct-hint"
            confirmClassName="btn btn-soft btn-sm"
          />
        ) : (
          <div className="acct-actions">
            {/* the sync runs by itself (after a change, on leaving the tab, every few minutes): a button only to try a failed one again */}
            {/* (newer data in the account: the same call merges it and reloads, as the banner's "Tải lại") */}
            {(cloud.status === 'error' || cloud.status === 'remote-newer') && (
              <button type="button" className="btn btn-soft btn-sm" onClick={() => void syncNow()} disabled={busy}>
                <Icon icon={RefreshCw} size={15} />
                {busy ? 'Đang đồng bộ…' : cloud.status === 'error' ? 'Thử lại' : 'Tải lại'}
              </button>
            )}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmOut(true)} disabled={busy}>
              <Icon icon={LogOut} size={15} />
              Đăng xuất
            </button>
          </div>
        )}
        {msg && msg.kind === 'error' && (
          <p className="acct-hint" role="alert">
            {msg.text}
          </p>
        )}
        {settingsLink}
      </div>
    );
  }

  // signed out, expired, signing in, waiting for the portable file's code
  const starting = view.kind === 'signing-in';
  return (
    <div className="acct-panel-body">
      {view.kind === 'expired' && <p className="acct-hint">Phiên đăng nhập đã hết hạn. Dữ liệu trên máy này vẫn được giữ nguyên.</p>}
      {msg && (
        <p className="acct-hint" role={msg.kind === 'error' ? 'alert' : 'status'}>
          {msg.text}
        </p>
      )}
      {view.kind === 'awaiting-code' ? (
        <p className="acct-hint">Đăng nhập Google trong tab vừa mở, chép mã hiện ra ở đó rồi dán vào Cài đặt → Tài khoản.</p>
      ) : portable ? (
        // the file cannot receive Google's answer: its sign-in (a code to paste) lives in Cài đặt → Tài khoản
        <a className="btn btn-soft btn-block" href={SETTINGS_HREF()} onClick={() => goToSettings(close)}>
          <Icon icon={LogIn} size={16} />
          Đăng nhập trong Cài đặt
        </a>
      ) : (
        <button type="button" className="btn btn-soft btn-block" onClick={() => void signIn()} disabled={busy || starting} aria-busy={busy || starting}>
          <Icon icon={LogIn} size={16} />
          {starting || busy ? 'Đang đăng nhập…' : 'Đăng nhập bằng Google'}
        </button>
      )}
      <p className="acct-hint">Giữ tiến độ trên mọi máy. Dùng chung tài khoản với Daily English.</p>
      {settingsLink}
    </div>
  );
}

/**
 * `row`: sidebar foot and the phone menu (avatar, name or "Đăng nhập", a line only when there is something to do);
 * `chip`: the phone top bar's round button (avatar and its dot only). A sync that works shows nowhere until the box is opened.
 */
export default function AccountBox({ variant }: { variant: 'row' | 'chip' }) {
  const cloud = useCloudSync();
  const now = useNow();
  const view = accountView({ configured: cloudConfigured(), admin: ADMIN, state: cloud, now });
  if (view.kind === 'hidden') return null;

  const trigger =
    variant === 'chip' ? (
      <Avatar view={view} size="sm" />
    ) : (
      <>
        <Avatar view={view} size="md" />
        <span className="acct-row-text">
          <span className="acct-row-title" data-vi={ownName(view)}>
            {view.title}
          </span>
          {view.rowLine && <span className="acct-row-line">{view.rowLine}</span>}
        </span>
      </>
    );

  return (
    <Popover
      className={`acct acct--${variant}`}
      trigger={trigger}
      triggerClassName={variant === 'chip' ? 'acct-chip' : 'acct-row'}
      triggerLabel={view.aria}
      triggerTitle={variant === 'chip' ? view.aria : undefined}
      title={view.kind === 'admin' ? 'Chế độ admin' : 'Tài khoản'}
      align={variant === 'chip' ? 'end' : 'start'}
      panelClassName={'acct-panel' + (variant === 'row' ? ' acct-panel--up' : '')}
      sheetToBody
    >
      {(close) => <Panel view={view} cloud={cloud} close={close} />}
    </Popover>
  );
}
