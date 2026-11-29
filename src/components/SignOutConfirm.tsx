import { useId } from 'react';

/**
 * "Đăng xuất khỏi tài khoản?": the one confirmation before signing out, in Cài đặt → Tài khoản and in the shell's
 * account box. The data on this browser and in the account both stay.
 */
export default function SignOutConfirm({
  busy,
  onConfirm,
  onCancel,
  className,
  titleClassName,
  hintClassName,
  confirmClassName = 'btn btn-primary',
}: {
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  className: string;
  titleClassName: string;
  hintClassName: string;
  /** The page's own primary action may already be on screen (the shell's box): pass a quieter class there. */
  confirmClassName?: string;
}) {
  const uid = useId();
  return (
    <div className={className} role="alertdialog" aria-labelledby={`${uid}-h`} aria-describedby={`${uid}-d`}>
      <div id={`${uid}-h`} className={titleClassName}>
        Đăng xuất khỏi tài khoản?
      </div>
      <p id={`${uid}-d`} className={hintClassName}>
        Máy này thôi đồng bộ với tài khoản. Dữ liệu trên máy này và trong tài khoản đều được giữ nguyên.
      </p>
      <div className="row">
        <button type="button" className={confirmClassName} onClick={onConfirm} disabled={busy} autoFocus>
          Đăng xuất
        </button>
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>
          Hủy
        </button>
      </div>
    </div>
  );
}
