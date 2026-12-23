import { useId, useState, type KeyboardEvent } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import {
  bindingsOf,
  comboOf,
  comboProblem,
  comboText,
  DEFAULT_SHORTCUTS,
  isMacLike,
  problemText,
  SHORTCUT_ACTIONS,
  SHORTCUT_HINTS,
  SHORTCUT_LABELS,
  setShortcutPrefs,
  TOWN_PLAY_KEY_DEFAULT,
  TOWN_RESERVED_KEYS,
  townKeyOf,
  townPlayKeyOf,
  useShortcutPrefs,
  withKey,
  withPlayKey,
  type ShortcutAction,
} from '../../core/shortcuts';
import { FoldSection, SwitchRow } from './SectionHead';
import { tl, tr } from '../../i18n';

export const KEYS_SECTION_ID = 'set-keys';

/**
 * Cài đặt → Phím tắt: the shared practice keys of this browser (core/shortcuts.ts, device-local). A key button
 * records the next combo pressed on it (Esc cancels); a refused combo says why. Keys are labels on buttons here,
 * never <kbd> (that stays in ShortcutsHelp).
 */
export default function KeysSection() {
  const uid = useId();
  const prefs = useShortcutPrefs();
  const bindings = bindingsOf(prefs);
  const mac = isMacLike();
  const [recordingState, setRecording] = useState<ShortcutAction | null>(null);
  // turning the keys off ends a recording
  const recording = prefs.on ? recordingState : null;
  const [error, setError] = useState<{ action: ShortcutAction; text: string } | null>(null);
  const changed = Object.keys(prefs.keys).length > 0;
  // the town's "Chơi" menu key: one plain letter or digit
  const playKey = townPlayKeyOf(prefs);
  const [recPlay, setRecPlay] = useState(false);
  const [playError, setPlayError] = useState<string | null>(null);
  const onRecordPlay = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!recPlay) return;
    if (e.key === 'Tab') {
      setRecPlay(false);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat || e.nativeEvent.isComposing) return;
    if (e.code === 'Escape') {
      setRecPlay(false);
      setPlayError(null);
      return;
    }
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const k = townKeyOf(e.key);
    if (!k) {
      setPlayError('Chọn một chữ cái hoặc chữ số.');
      return;
    }
    const used = TOWN_RESERVED_KEYS[k];
    if (used) {
      setPlayError(tl`${k.toUpperCase()} đang dùng cho “${tr(used)}” trong thị trấn.`);
      return;
    }
    setShortcutPrefs(withPlayKey(prefs, k));
    setRecPlay(false);
    setPlayError(null);
  };

  const onRecordKey = (e: KeyboardEvent<HTMLButtonElement>, action: ShortcutAction) => {
    // the keys just recorded, held on a little (Ctrl+Space): the repeats would press this button again
    if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) return e.preventDefault();
    if (recording !== action) return;
    if (e.key === 'Tab') {
      setRecording(null);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat || e.nativeEvent.isComposing) return;
    const plain = !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey;
    if (plain && e.code === 'Escape') {
      setRecording(null);
      setError(null);
      return;
    }
    const c = comboOf(e.nativeEvent);
    if (!c) return; // a modifier alone: wait for the key that goes with it
    const p = comboProblem(c, action, bindings);
    if (p) {
      setError({
        action,
        text: p.kind === 'taken' ? tl`${comboText(c, mac)} đang dùng cho “${SHORTCUT_LABELS[p.by]}”. Đổi hoặc bỏ phím đó trước.` : problemText(p),
      });
      return;
    }
    setShortcutPrefs(withKey(prefs, action, c));
    setRecording(null);
    setError(null);
  };

  return (
    <FoldSection className="set-keys-section" id={KEYS_SECTION_ID} headId={`${uid}-h`} title="Phím tắt" sub="Một bộ phím cho mọi trang luyện, dùng được cả khi đang gõ. Chỉ lưu trên máy này." data-no-shortcuts="">
      <SwitchRow
        label="Dùng phím tắt khi luyện"
        hint="Tắt thì Enter, phím số và phím chữ của từng trang vẫn dùng được."
        checked={prefs.on}
        onChange={(on) => setShortcutPrefs({ ...prefs, on })}
      />

      {prefs.on && (
        <>
          <ul className="set-keys" aria-label="Phím tắt">
            {SHORTCUT_ACTIONS.map((a) => {
              const c = bindings[a];
              const rec = recording === a;
              const own = a in prefs.keys;
              const err = error?.action === a ? error.text : null;
              return (
                <li key={a} className="set-keys-item">
                  <div className="set-row is-inline">
                    <span className="set-row-text">
                      <span className="set-label" id={`${uid}-${a}`}>
                        {SHORTCUT_LABELS[a]}
                      </span>
                      <span className="set-hint">{SHORTCUT_HINTS[a]}</span>
                    </span>
                    <span className="set-keys-ctl">
                      <button
                        type="button"
                        className={'btn set-keys-key' + (rec ? ' is-recording' : '') + (c ? '' : ' is-empty')}
                        aria-describedby={`${uid}-${a}`}
                        aria-pressed={rec}
                        onMouseDown={(e) => {
                          if (rec) e.preventDefault(); // Safari would blur it here, and the click record again instead of cancelling
                        }}
                        onClick={(e) => {
                          e.currentTarget.focus(); // Safari gives a clicked button no focus: it would hear no key
                          setError(null);
                          setRecording(rec ? null : a);
                        }}
                        onKeyDown={(e) => onRecordKey(e, a)}
                        onBlur={() => {
                          if (recording === a) setRecording(null);
                        }}
                      >
                        {rec ? 'Bấm phím mới…' : c ? comboText(c, mac) : 'Chưa có phím'}
                      </button>
                      {own && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          title={tl`Về phím mặc định (${comboText(DEFAULT_SHORTCUTS[a], mac)})`}
                          aria-label={tl`Về phím mặc định (${comboText(DEFAULT_SHORTCUTS[a], mac)})`}
                          onClick={() => {
                            setError(null);
                            setShortcutPrefs(withKey(prefs, a, undefined));
                          }}
                        >
                          <Icon icon={RotateCcw} size={18} />
                        </button>
                      )}
                      {c && !own && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          title="Bỏ phím này"
                          aria-label="Bỏ phím này"
                          onClick={() => {
                            setError(null);
                            setShortcutPrefs(withKey(prefs, a, null));
                          }}
                        >
                          <Icon icon={X} size={18} />
                        </button>
                      )}
                    </span>
                  </div>
                  {rec && !err && (
                    <p className="set-hint set-keys-note" role="status">
                      Giữ Ctrl (hoặc Alt) rồi bấm một phím. Esc để hủy.
                    </p>
                  )}
                  {err && (
                    <p className="set-keys-error" role="alert">
                      {err}
                    </p>
                  )}
                </li>
              );
            })}
            <li className="set-keys-item">
              <div className="set-row is-inline">
                <span className="set-row-text">
                  <span className="set-label">Kiểm tra, rồi sang câu tiếp</span>
                  <span className="set-hint">Phím của ô gõ, không đổi được.</span>
                </span>
                <span className="set-keys-ctl">
                  <span className="set-keys-fixed">Enter</span>
                </span>
              </div>
            </li>
          </ul>
          {changed && (
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                setError(null);
                setRecording(null);
                setShortcutPrefs({ ...prefs, keys: {} });
                // this button is about to go
                document.getElementById(KEYS_SECTION_ID)?.querySelector('summary')?.focus();
              }}
            >
              <Icon icon={RotateCcw} size={18} />
              Khôi phục mặc định
            </button>
          )}
        </>
      )}

      <ul className="set-keys" aria-label="Phím trong thị trấn">
        <li className="set-keys-item">
          <div className="set-row is-inline">
            <span className="set-row-text">
              <span className="set-label" id={`${uid}-play`}>
                Mở menu Chơi
              </span>
              <span className="set-hint">Trong thị trấn và Westbay, khi đang đi dạo.</span>
            </span>
            <span className="set-keys-ctl">
              <button
                type="button"
                className={'btn set-keys-key' + (recPlay ? ' is-recording' : '') + (playKey ? '' : ' is-empty')}
                aria-describedby={`${uid}-play`}
                aria-pressed={recPlay}
                onMouseDown={(e) => {
                  if (recPlay) e.preventDefault(); // (Safari, as above)
                }}
                onClick={(e) => {
                  e.currentTarget.focus(); // (Safari, as above)
                  setPlayError(null);
                  setRecPlay(!recPlay);
                }}
                onKeyDown={onRecordPlay}
                onBlur={() => setRecPlay(false)}
              >
                {recPlay ? 'Bấm phím mới…' : playKey ? playKey.toUpperCase() : 'Chưa có phím'}
              </button>
              {playKey !== TOWN_PLAY_KEY_DEFAULT && (
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  title={tl`Về phím mặc định (${TOWN_PLAY_KEY_DEFAULT.toUpperCase()})`}
                  aria-label={tl`Về phím mặc định (${TOWN_PLAY_KEY_DEFAULT.toUpperCase()})`}
                  onClick={() => {
                    setPlayError(null);
                    setShortcutPrefs(withPlayKey(prefs, undefined));
                  }}
                >
                  <Icon icon={RotateCcw} size={18} />
                </button>
              )}
              {playKey === TOWN_PLAY_KEY_DEFAULT && (
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  title="Bỏ phím này"
                  aria-label="Bỏ phím này"
                  onClick={() => {
                    setPlayError(null);
                    setShortcutPrefs(withPlayKey(prefs, null));
                  }}
                >
                  <Icon icon={X} size={18} />
                </button>
              )}
            </span>
          </div>
          {recPlay && !playError && (
            <p className="set-hint set-keys-note" role="status">
              Bấm một chữ cái hoặc chữ số. Esc để hủy.
            </p>
          )}
          {playError && (
            <p className="set-keys-error" role="alert">
              {playError}
            </p>
          )}
        </li>
      </ul>
    </FoldSection>
  );
}
