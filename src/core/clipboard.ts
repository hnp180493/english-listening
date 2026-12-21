// Copying text to the clipboard: the async Clipboard API where the page may use it, else the old textarea +
// execCommand('copy') path (file:// pages of the portable build, older browsers). Shared by Giải mã câu (the link)
// and Nhắn tin (a long press on a message, features/chat/longPress.ts).

export async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
