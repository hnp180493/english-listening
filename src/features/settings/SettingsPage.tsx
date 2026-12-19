import { useEffect, useId, useRef, useState, type ChangeEvent, type CSSProperties } from 'react';
import { setFeel, useFeel } from '../../core/feel';
import { anyVrm } from '../../data/townVrm';
import { freshGameTownUi, setTownUi, useTownUi } from '../town/townUi';
import { GFX_LABEL, GFX_OPTIONS, gfxSummary, useAutoLevel, useGfxChoice } from '../town/graphicsUi';
import { setGfxChoice } from '../../core/town/graphics';
import { SoftSwitch } from '../town/softStage';
import { hasGameData, resetGame } from '../../core/town/gameReset';
import {
  Check,
  Download,
  Gamepad2,
  Lightbulb,
  Monitor,
  Moon,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trash2,
  TriangleAlert,
  Upload,
  type LucideIcon,
} from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import Segmented from '../../components/Segmented';
import PlayButton from '../../components/PlayButton';
import {
  backupFileName,
  clearAllData,
  exportBackup,
  MAX_BACKUP_SIZE,
  restoreBackup,
  serializeBackup,
  summarizeBackup,
  validateBackup,
  type Backup,
  type StorageLike,
} from '../../core/backup';
import { clampGoal, GOAL_MAX, GOAL_MIN, GOAL_STEP } from '../../core/goals';
import { clearAiDeviceData, clearTtsCache, useAiStatus } from '../../core/ai';
import { clearAiTaskCache } from '../../core/aiTasks';
import { cloudAvailable, flushCloudSync, useCloudSync } from '../../core/cloud/cloudController';
import { navigate, useRoute } from '../../core/nav';
import { REVIEW_MINUTES_OPTIONS } from '../../core/review/constants';
import { LISTEN_GOAL_OPTIONS, sanitizeListenGoal, sanitizeReviewMinutes, updateSettings, useSettings, type Settings } from '../../core/settings';
import { resetStats } from '../../core/stats';
import { KEYS, notifyWrite, removeKey } from '../../core/storage';
import { pickVoice, ttsSupported, useEnglishVoices } from '../../core/tts';
import { connectedText } from '../../core/playback';
import { DEFAULT_TEXT, EXAMPLE_SAY } from '../decoder/examples';
import { sanitizeTheme } from '../../core/theme';
import type { Lang } from '../../i18n';
import { useLiveStats } from '../home/hooks';
import {
  accentLabel,
  clampRate,
  formatDateTimeVi,
  formatRate,
  goalHint,
  goalMinutes,
  goalOptions,
  isRecommendedVoice,
  listenGoalLabel,
  RATE_MAX,
  RATE_MIN,
  RATE_STEP,
  rateHint,
  sortVoices,
  voiceDisplayName,
} from './settingsModel';
import AiSection, { AI_SECTION_ID, VoiceEngineRow } from './AiSection';
import SectionHead, { FoldSection } from './SectionHead';
import CloudSection, { ACCOUNT_SECTION_ID } from './CloudSection';
import KeysSection, { KEYS_SECTION_ID } from './KeysSection';
import './settings.css';
import { tl, tr } from '../../i18n';

const APP_NAME = 'Nghe Nối Âm';
const APP_VERSION = '1.0';
/** "Thử giọng": the decoder's first sample, so with the Gemini clips it plays a clip the app already ships. */
const SAMPLE = DEFAULT_TEXT;
/** Its connected version (the decoder example's reviewed say): what the shipped clip says. */
const SAMPLE_CONNECTED = connectedText(SAMPLE, null, EXAMPLE_SAY[SAMPLE]);
const GOAL_PRESETS = [15, 30, 50, 80];

function appStorage(): StorageLike | null {
  try {
    const s = window.localStorage;
    void s.length;
    return s;
  } catch {
    return null;
  }
}

// ───────────────────────── Shared bits ─────────────────────────

/** Inline style for .set-range: how much of the track is filled. */
function rangeFill(value: number, min: number, max: number): CSSProperties {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return { '--set-pct': `${Math.min(100, Math.max(0, pct))}%` } as CSSProperties;
}

// ───────────────────────── Voice ─────────────────────────

function VoiceSection() {
  const settings = useSettings();
  const voices = useEnglishVoices();
  const uid = useId();
  const supported = ttsSupported();
  const aiTts = useAiStatus().tts;
  const aiOn = settings.voiceEngine === 'ai' && aiTts != null;
  // the default "Giọng Gemini có sẵn": preview the shipped Gemini clip (free), not the browser voice
  const clipsOn = settings.voiceEngine !== 'browser';
  // Voice lists often arrive a moment after load (voiceschanged); wait before saying "none".
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setWaited(true), 2000);
    return () => window.clearTimeout(id);
  }, []);

  const sorted = sortVoices(voices);
  const selectedExists = settings.voiceURI != null && voices.some((v) => v.voiceURI === settings.voiceURI);
  const autoVoice = voices.length > 0 ? pickVoice(null) : null;
  const rate = clampRate(settings.rate);
  const hasRecommended = voices.some((v) => isRecommendedVoice(v.name));
  const current = selectedExists ? voices.find((v) => v.voiceURI === settings.voiceURI) : autoVoice;
  // The tip only matters while the voice in use is not a natural-sounding one.
  const showTip = !aiOn && current != null && !/natural/i.test(current.name);
  // One sentence around the bold voice name ({} in Vietnamese, {0} in English): English puts it elsewhere.
  const [tipBefore, tipAfter = ''] = tr('Giọng {} của Microsoft Edge nghe tự nhiên nhất. Trên Chrome, chọn “Google US English”.').split(/\{0?\}/);

  return (
    <section className="card set-section" aria-labelledby={`${uid}-h`}>
      <SectionHead id={`${uid}-h`} title="Giọng đọc" sub="Giọng tiếng Anh đọc mọi câu." />

      <VoiceEngineRow labelledBy={`${uid}-h`}>
        {!supported ? (
          <div className="callout callout-warn" role="status">
            <Icon icon={TriangleAlert} size={16} />
            <div>Trình duyệt này không hỗ trợ đọc giọng nói (Web Speech). Hãy dùng Microsoft Edge hoặc Google Chrome bản mới nhất.</div>
          </div>
        ) : (
          <div className="set-field">
            <label htmlFor={`${uid}-voice`} className="field-label set-label">
              Giọng tiếng Anh
            </label>
            <select
              id={`${uid}-voice`}
              className="select"
              value={selectedExists ? (settings.voiceURI as string) : ''}
              onChange={(e) => updateSettings({ voiceURI: e.target.value === '' ? null : e.target.value })}
              disabled={voices.length === 0}
              aria-describedby={`${uid}-voice-help`}
            >
              <option value="">Tự động: chọn giọng tự nhiên nhất</option>
              {sorted.map((v, i) => (
                <option key={`${v.voiceURI}|${i}`} value={v.voiceURI}>
                  {voiceDisplayName(v.name)} · {accentLabel(v.lang)}
                  {isRecommendedVoice(v.name) ? ' (khuyên dùng)' : ''}
                </option>
              ))}
            </select>
            <p id={`${uid}-voice-help`} className="field-hint set-field-hint">
              {voices.length === 0 && !waited
                ? 'Đang tải danh sách giọng đọc…'
                : current
                  ? tl`Đang dùng: ${voiceDisplayName(current.name)} (${accentLabel(current.lang)})`
                  : null}
            </p>
            {settings.voiceURI != null && !selectedExists && voices.length > 0 && (
              <div className="callout callout-warn" role="status">
                <Icon icon={TriangleAlert} size={16} />
                <div className="set-callout-body">
                  Giọng đã chọn trước đây không còn trên trình duyệt này, ứng dụng đang tự chọn giọng khác.
                  <div>
                    <button type="button" className="btn btn-sm" onClick={() => updateSettings({ voiceURI: null })}>
                      Dùng giọng tự động
                    </button>
                  </div>
                </div>
              </div>
            )}
            {voices.length === 0 && waited && (
              <div className="callout callout-warn" role="status">
                <Icon icon={TriangleAlert} size={16} />
                <div>
                  Chưa thấy giọng tiếng Anh nào. Hãy đợi vài giây hoặc tải lại trang. Nếu vẫn trống, hãy cài thêm giọng tiếng Anh cho hệ
                  điều hành (Windows: Cài đặt → Thời gian và ngôn ngữ → Giọng nói).
                </div>
              </div>
            )}
          </div>
        )}
      </VoiceEngineRow>

      {(supported || aiOn) && (
        <>
          <div className="set-field">
            <div className="set-label-row">
              <label htmlFor={`${uid}-rate`} className="field-label set-label">
                Tốc độ đọc
              </label>
              <output htmlFor={`${uid}-rate`} className="set-value">
                <span className="set-value-hint">{rateHint(rate)}</span>
                <span className="badge badge-accent set-value-badge">{formatRate(rate)}</span>
              </output>
            </div>
            <input
              id={`${uid}-rate`}
              className="set-range"
              type="range"
              min={RATE_MIN}
              max={RATE_MAX}
              step={RATE_STEP}
              value={rate}
              style={rangeFill(rate, RATE_MIN, RATE_MAX)}
              aria-valuetext={tl`${formatRate(rate).replace('×', '')} lần, ${rateHint(rate)}`}
              onChange={(e) => updateSettings({ rate: clampRate(Number(e.target.value)) })}
            />
            <div className="set-scale" aria-hidden="true">
              <span>0,5× chậm</span>
              <span>1× thường</span>
              <span>1,5× nhanh</span>
            </div>
            {/* With the AI voice, "Nghe thử" next to the voice list is the preview (at this rate). */}
            {!aiOn && (
              <div className="set-try">
                <PlayButton
                  text={clipsOn ? SAMPLE_CONNECTED : SAMPLE}
                  mode={clipsOn ? 'connected' : undefined}
                  rate={rate}
                  label="Thử giọng"
                  size="sm"
                  variant="soft"
                />
                <span className="set-sample" lang="en">
                  “{SAMPLE}”
                </span>
              </div>
            )}
          </div>

          {showTip && (
            <div className="callout">
              <Icon icon={Lightbulb} size={16} />
              <div>
                {tipBefore}
                <strong>“Natural”</strong>
                {tipAfter}
                {!hasRecommended && <> Thiết bị này chưa có giọng như vậy, hãy thử mở ứng dụng bằng Edge.</>}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

// ───────────────────────── Display ─────────────────────────

const THEMES: { id: Settings['theme']; label: string; icon: LucideIcon }[] = [
  { id: 'system', label: 'Theo hệ thống', icon: Monitor },
  { id: 'light', label: 'Sáng', icon: Sun },
  { id: 'dark', label: 'Tối', icon: Moon },
];

/** Each language under its own name, whatever the interface language is. */
const LANG_OPTIONS: { value: Lang; label: string }[] = [
  { value: 'vi', label: 'Tiếng Việt' },
  { value: 'en', label: 'English' },
];

/** How the town's residents who have a VRoid avatar are shown (features/town/townUi.ts `people`, this browser only). */
const PEOPLE_OPTIONS: { value: 'anime' | 'classic'; label: string }[] = [
  { value: 'anime', label: 'Anime 3D' },
  { value: 'classic', label: 'Kiểu cũ' },
];

function DisplaySection() {
  const settings = useSettings();
  const uid = useId();
  const theme = sanitizeTheme(settings.theme);
  const townUi = useTownUi();
  const gfx = useGfxChoice();
  const autoLevel = useAutoLevel();
  const feel = useFeel();
  return (
    <section className="card set-section" aria-labelledby={`${uid}-h`}>
      <SectionHead id={`${uid}-h`} title="Hiển thị" sub="Ngôn ngữ, giao diện sáng/tối và phiên âm." />

      <div className="set-row">
        <span className="set-row-text">
          <span className="set-label">Ngôn ngữ</span>
          <span className="set-hint">Mọi chữ trên màn hình, kể cả phần giải thích.</span>
        </span>
        <Segmented ariaLabel="Ngôn ngữ" value={settings.lang} onChange={(lang) => updateSettings({ lang })} options={LANG_OPTIONS} />
      </div>

      <div className="set-row">
        <span className="set-label">Giao diện</span>
        <Segmented
          ariaLabel="Giao diện"
          className="set-theme"
          value={theme}
          onChange={(t) => updateSettings({ theme: t })}
          options={THEMES.map((t) => ({
            value: t.id,
            label: (
              <>
                <Icon icon={t.icon} size={15} />
                {t.label}
              </>
            ),
          }))}
        />
      </div>

      <div className="set-row set-gfx-row">
        <span className="set-row-text">
          <span className="set-label">Đồ họa của Thị trấn</span>
          <span className="set-hint">{gfx === 'auto' ? tl`Tự động: máy này được xếp ở mức ${GFX_LABEL[autoLevel]}, và tự hạ khi hình giật.` : gfxSummary(gfx)}</span>
          <span className="set-hint">Chỉ lưu trên máy này. Đổi xong, mở lại Thị trấn là thấy.</span>
        </span>
        <Segmented ariaLabel="Đồ họa của Thị trấn" value={gfx} onChange={setGfxChoice} options={GFX_OPTIONS} />
      </div>
      <SoftSwitch variant="settings" />

      {anyVrm() && (
        <div className="set-row">
          <span className="set-row-text">
            <span className="set-label">Nhân vật trong thị trấn</span>
            <span className="set-hint">Anime 3D nặng hơn; máy yếu thì chọn kiểu cũ. Chỉ lưu trên máy này, mở lại Thị trấn là thấy.</span>
          </span>
          <Segmented ariaLabel="Nhân vật trong thị trấn" value={townUi.people} onChange={(people) => setTownUi({ people })} options={PEOPLE_OPTIONS} />
        </div>
      )}
      <label className="set-row set-switch-row" htmlFor={`${uid}-ipa`}>
        <span className="set-row-text">
          <span className="set-label">Hiện phiên âm IPA</span>
          <span className="set-hint">
            Ví dụ{' '}
            <span lang="en">
              want to
              <span className="respell-sep" aria-hidden="true">
                →
              </span>
              <span className="respell">wanna</span>
            </span>{' '}
            <span className="ipa">/ˈwɑːnə/</span>
          </span>
        </span>
        <input
          id={`${uid}-ipa`}
          className="set-switch-input"
          type="checkbox"
          role="switch"
          checked={settings.showIpa === true}
          onChange={(e) => updateSettings({ showIpa: e.target.checked })}
        />
        <span className="set-switch" aria-hidden="true" />
      </label>
      <label className="set-row set-switch-row" htmlFor={`${uid}-feel`}>
        <span className="set-row-text">
          <span className="set-label">Âm thanh khi chấm bài</span>
          <span className="set-hint">Một tiếng ngắn khi bấm Kiểm tra; nghe sai thì phát chậm lại chỗ bị hụt. Chỉ lưu trên máy này.</span>
        </span>
        <input id={`${uid}-feel`} className="set-switch-input" type="checkbox" role="switch" checked={feel} onChange={(e) => setFeel(e.target.checked)} />
        <span className="set-switch" aria-hidden="true" />
      </label>
    </section>
  );
}

// ───────────────────────── Goal ─────────────────────────

function GoalSection() {
  const settings = useSettings();
  const uid = useId();
  const goal = clampGoal(settings.dailyGoal);
  const reviewMinutes = sanitizeReviewMinutes(settings.reviewMinutes);
  const listenGoal = sanitizeListenGoal(settings.listenGoal);
  // A goal outside the presets was set with the slider: keep the slider open for it.
  const [custom, setCustom] = useState(() => !GOAL_PRESETS.includes(goal));
  return (
    <section className="card set-section" aria-labelledby={`${uid}-h`}>
      <SectionHead id={`${uid}-h`} title="Mục tiêu mỗi ngày" sub="Số lượt luyện, thời gian ôn tập và giờ nghe thật." />
      <div className="set-field">
        <div className="set-label-row">
          <span id={`${uid}-goal-l`} className="set-label">
            Số lượt mỗi ngày
          </span>
          <span className="set-value-hint">
            ~{goalMinutes(goal)} phút · {goalHint(goal)}
          </span>
        </div>
        <div className="set-goal-row">
          <Segmented
            ariaLabel="Số lượt mỗi ngày"
            className="set-presets"
            value={goal}
            onChange={(g) => updateSettings({ dailyGoal: clampGoal(g) })}
            options={goalOptions(GOAL_PRESETS, goal).map((g) => ({ value: g, label: tl`${g} lượt` }))}
          />
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            aria-expanded={custom}
            aria-controls={`${uid}-custom`}
            onClick={() => setCustom((v) => !v)}
          >
            <Icon icon={SlidersHorizontal} size={15} />
            Tùy chỉnh…
          </button>
        </div>
        {custom && (
          <div id={`${uid}-custom`} className="set-custom">
            <input
              id={`${uid}-goal`}
              className="set-range"
              type="range"
              min={GOAL_MIN}
              max={GOAL_MAX}
              step={GOAL_STEP}
              value={goal}
              style={rangeFill(goal, GOAL_MIN, GOAL_MAX)}
              aria-labelledby={`${uid}-goal-l`}
              aria-valuetext={tl`${goal} lượt mỗi ngày, khoảng ${goalMinutes(goal)} phút`}
              onChange={(e) => updateSettings({ dailyGoal: clampGoal(Number(e.target.value)) })}
            />
            <div className="set-scale" aria-hidden="true">
              <span>{GOAL_MIN}</span>
              <span>{(GOAL_MIN + GOAL_MAX) / 2}</span>
              <span>{GOAL_MAX}</span>
            </div>
          </div>
        )}
      </div>
      <div className="set-row">
        <span className="set-row-text">
          <span className="set-label">Thời lượng ôn mỗi ngày</span>
          <span className="set-hint">Ôn tập lấy vừa đủ mục cho chừng này phút, phần dư chia sang các ngày sau.</span>
        </span>
        <Segmented
          ariaLabel="Thời lượng ôn mỗi ngày"
          value={reviewMinutes}
          onChange={(m) => updateSettings({ reviewMinutes: m })}
          options={REVIEW_MINUTES_OPTIONS.map((m) => ({ value: m, label: tl`${m} phút` }))}
        />
      </div>
      <div className="set-row">
        <span className="set-row-text">
          <label className="set-label" htmlFor={`${uid}-listen`}>
            Nghe tiếng Anh thật mỗi ngày
          </label>
          <span className="set-hint" id={`${uid}-listen-hint`}>
            Phim, YouTube, podcast… ngoài bài luyện. Ghi lại trong Nhật ký nghe.
          </span>
        </span>
        <select
          id={`${uid}-listen`}
          className="select set-listen-goal"
          aria-describedby={`${uid}-listen-hint`}
          value={listenGoal}
          onChange={(e) => updateSettings({ listenGoal: sanitizeListenGoal(Number(e.target.value)) })}
        >
          {LISTEN_GOAL_OPTIONS.map((m) => (
            <option key={m} value={m}>
              {listenGoalLabel(m)}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}

// ───────────────────────── Data ─────────────────────────

type Pending = { backup: Backup; fileName: string } | null;
type Status = { kind: 'ok' | 'error'; text: string } | null;

/** "Dữ liệu": a backup file to keep or move, restoring it, and the two deletes. Syncing is the "Tài khoản" card. */
function DataSection() {
  const uid = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmHistory, setConfirmHistory] = useState(false);
  const [confirmGame, setConfirmGame] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const stats = useLiveStats();
  const hasHistory = Array.isArray(stats.attempts) && stats.attempts.length > 0;
  const [busy, setBusy] = useState(false);
  const cloud = useCloudSync();
  const cloudOn = cloud.user !== null && cloud.status !== 'off' && cloud.status !== 'signed-out';
  const storage = appStorage();

  const onExport = () => {
    if (!storage) {
      setStatus({ kind: 'error', text: 'Trình duyệt đang chặn bộ nhớ của trang, không thể xuất dữ liệu.' });
      return;
    }
    try {
      const backup = exportBackup(storage);
      const blob = new Blob([serializeBackup(backup)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = backupFileName();
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus({ kind: 'ok', text: tl`Đã tạo tệp ${a.download}. Hãy cất tệp này ở nơi an toàn.` });
    } catch {
      setStatus({ kind: 'error', text: 'Không tạo được tệp sao lưu. Hãy thử lại.' });
    }
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow choosing the same file again
    setConfirmClear(false);
    if (!file) return;
    if (file.size > MAX_BACKUP_SIZE) {
      setPending(null);
      setStatus({ kind: 'error', text: 'Tệp quá lớn, đây không phải bản sao lưu của Nghe Nối Âm.' });
      return;
    }
    try {
      const result = validateBackup(await file.text());
      if (!result.ok) {
        setPending(null);
        setStatus({ kind: 'error', text: result.error });
        return;
      }
      setStatus(null);
      setPending({ backup: result.backup, fileName: file.name });
    } catch {
      setPending(null);
      setStatus({ kind: 'error', text: 'Không đọc được tệp. Hãy chọn lại.' });
    }
  };

  /** Bulk change outside saveJSON: let account sync write it to the account before the reload. */
  const syncThenReload = async (delay: number) => {
    notifyWrite('*');
    await Promise.all([flushCloudSync(3000), new Promise((r) => window.setTimeout(r, delay))]);
    window.location.reload();
  };

  const onRestore = () => {
    if (!pending || !storage) return;
    setBusy(true);
    try {
      const n = restoreBackup(storage, pending.backup);
      setStatus({ kind: 'ok', text: tl`Đã khôi phục ${n} mục dữ liệu. Đang tải lại…` });
      setPending(null);
      void syncThenReload(700);
    } catch {
      setBusy(false);
      setStatus({ kind: 'error', text: 'Không ghi được dữ liệu (bộ nhớ trình duyệt có thể đã đầy). Dữ liệu cũ vẫn được giữ nguyên.' });
    }
  };

  /** Attempts, streak and weak spots only (lessons, review schedule and settings stay). */
  const onResetHistory = () => {
    setConfirmHistory(false);
    try {
      resetStats();
      setStatus({ kind: 'ok', text: 'Đã xóa lịch sử luyện tập.' });
    } catch {
      setStatus({ kind: 'error', text: 'Không xóa được lịch sử luyện tập. Hãy thử lại.' });
    }
  };

  /** "Chơi lại thị trấn từ đầu": the town and Westbay only (core/town/gameReset.ts); learning stays. */
  const onResetGame = () => {
    if (!storage) return;
    setBusy(true);
    try {
      resetGame(storage, freshGameTownUi);
      setConfirmGame(false);
      setStatus({ kind: 'ok', text: 'Đã xóa phần chơi ở thị trấn. Đang tải lại…' });
      void syncThenReload(500);
    } catch {
      setBusy(false);
      setStatus({ kind: 'error', text: 'Không xóa được phần chơi ở thị trấn. Hãy thử lại.' });
    }
  };

  const onClear = () => {
    if (!storage) return;
    setBusy(true);
    try {
      clearAllData(storage);
      // AI key/usage (separate device prefix), the cached AI answers (sessionStorage: explanations quote what
      // the learner typed) and the cached AI voice clips (IndexedDB) go too.
      clearAiDeviceData();
      clearAiTaskCache();
      const ttsCleared = Promise.race([clearTtsCache().catch(() => undefined), new Promise((r) => window.setTimeout(r, 2000))]);
      setStatus({ kind: 'ok', text: 'Đã xóa toàn bộ dữ liệu. Đang tải lại…' });
      void ttsCleared.then(() => syncThenReload(500));
    } catch {
      setBusy(false);
      setStatus({ kind: 'error', text: 'Không xóa được dữ liệu. Hãy thử lại.' });
    }
  };

  const summary = pending ? summarizeBackup(pending.backup) : null;

  return (
    <FoldSection headId={`${uid}-h`} title="Dữ liệu" sub="Sao lưu, khôi phục hoặc xóa dữ liệu trên máy này.">
      {!storage && (
        <div className="callout callout-warn" role="status">
          <Icon icon={TriangleAlert} size={16} />
          <div>Trình duyệt đang chặn bộ nhớ của trang (chế độ riêng tư hoặc đã chặn dữ liệu trang web). Tiến độ sẽ không được lưu lại.</div>
        </div>
      )}

      <div className="set-actions set-actions--top">
        <div className="set-action">
          <div>
            <div className="set-label">Xuất bản sao lưu</div>
            <p className="set-hint">Tệp .json chứa toàn bộ tiến độ, thẻ ôn và cài đặt.</p>
          </div>
          <button type="button" className="btn" onClick={onExport} disabled={!storage}>
            <Icon icon={Download} size={16} />
            Xuất tệp
          </button>
        </div>

        <div className="set-action">
          <div>
            <div className="set-label">Nhập bản sao lưu</div>
            <p className="set-hint">Khôi phục từ tệp đã xuất; dữ liệu hiện tại sẽ bị thay thế.</p>
          </div>
          <input
            ref={fileRef}
            id={`${uid}-file`}
            className="set-file"
            type="file"
            accept=".json,application/json"
            onChange={onFile}
            tabIndex={-1}
            aria-hidden="true"
          />
          <button type="button" className="btn" onClick={() => fileRef.current?.click()} disabled={!storage || busy}>
            <Icon icon={Upload} size={16} />
            Chọn tệp…
          </button>
        </div>

        {pending && summary && (
          <div className="set-confirm" role="alertdialog" aria-labelledby={`${uid}-imp-h`} aria-describedby={`${uid}-imp-d`}>
            <div id={`${uid}-imp-h`} className="set-confirm-title">
              Khôi phục từ “{pending.fileName}”?
            </div>
            <p id={`${uid}-imp-d`} className="set-hint">
              {summary.exportedAt ? tl`Sao lưu ngày ${formatDateTimeVi(summary.exportedAt)}` : 'Không rõ ngày sao lưu'}
              {' · '}
              {tl`${summary.attempts} lượt luyện · ${summary.activeDays} ngày học · ${summary.keys} mục dữ liệu.`}{' '}
              {cloudOn
                ? 'Toàn bộ dữ liệu hiện tại trên trình duyệt này sẽ bị thay thế, và các máy khác đăng nhập cùng tài khoản cũng sẽ theo bản này.'
                : 'Toàn bộ dữ liệu hiện tại trên trình duyệt này sẽ bị thay thế.'}
            </p>
            <div className="row">
              <button type="button" className="btn btn-primary" onClick={onRestore} disabled={busy} autoFocus>
                Khôi phục
              </button>
              <button type="button" className="btn" onClick={() => setPending(null)} disabled={busy}>
                Hủy
              </button>
            </div>
          </div>
        )}

        <div className="set-action">
          <div>
            <div className="set-label">Xóa lịch sử luyện tập</div>
            <p className="set-hint">Chuỗi ngày, độ chính xác và điểm yếu. Bài học, lịch ôn và cài đặt được giữ.</p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setPending(null);
              setConfirmClear(false);
              setConfirmGame(false);
              setConfirmHistory(true);
            }}
            disabled={!storage || busy || !hasHistory}
          >
            <Icon icon={RotateCcw} size={16} />
            Xóa lịch sử…
          </button>
        </div>

        {confirmHistory && (
          <div className="set-confirm" role="alertdialog" aria-labelledby={`${uid}-his-h`} aria-describedby={`${uid}-his-d`}>
            <div id={`${uid}-his-h`} className="set-confirm-title">
              Xóa lịch sử luyện tập?
            </div>
            <p id={`${uid}-his-d`} className="set-hint">
              Chuỗi ngày, độ chính xác và điểm yếu sẽ bắt đầu lại từ đầu. Tiến độ bài học và lịch ôn vẫn được giữ. Thao tác này
              không thể hoàn tác.
            </p>
            <div className="row">
              <button type="button" className="btn btn-danger" onClick={onResetHistory}>
                Xóa lịch sử
              </button>
              <button type="button" className="btn" onClick={() => setConfirmHistory(false)} autoFocus>
                Hủy
              </button>
            </div>
          </div>
        )}

        <div className="set-action">
          <div>
            <div className="set-label">Chơi lại thị trấn từ đầu</div>
            <p className="set-hint">Xóa phần chơi ở thị trấn và Westbay. Thẻ ôn và tiến độ học được giữ.</p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setPending(null);
              setConfirmClear(false);
              setConfirmHistory(false);
              setConfirmGame(true);
            }}
            disabled={!storage || busy || !hasGameData(storage)}
          >
            <Icon icon={Gamepad2} size={16} />
            Chơi lại…
          </button>
        </div>

        {confirmGame && (
          <div className="set-confirm" role="alertdialog" aria-labelledby={`${uid}-game-h`} aria-describedby={`${uid}-game-d`}>
            <div id={`${uid}-game-h`} className="set-confirm-title">
              Chơi lại thị trấn từ đầu?
            </div>
            <div id={`${uid}-game-d`} className="set-confirm-body">
              <p className="set-hint">
                Mất toàn bộ phần chơi ở thị trấn và Westbay: xu, đồ đã mua, nhà, cấp độ, tình bạn, tập truyện,
                vụ án, phi vụ, ca làm, nhân vật của bạn, hẹn hò, hôn nhân, con cái, album kỷ niệm và tin nhắn với cư dân (họ
                sẽ quên bạn).
              </p>
              <p className="set-hint">
                Giữ nguyên toàn bộ tiến trình học: thẻ Ôn tập (cả thẻ lấy từ thị trấn và từ tin nhắn), lỗi viết đã
                ghi, bài học, chép chính tả, kiểm tra, nhật ký nghe, Báo cáo và cài đặt.
              </p>
              <p className="set-hint">
                Thao tác này không thể hoàn tác.
                {cloudOn && ' Đang đăng nhập tài khoản: các máy khác cũng chơi lại từ đầu.'}
              </p>
            </div>
            <div className="row">
              <button type="button" className="btn btn-danger" onClick={onResetGame} disabled={busy}>
                Chơi lại từ đầu
              </button>
              <button type="button" className="btn" onClick={() => setConfirmGame(false)} disabled={busy} autoFocus>
                Hủy
              </button>
            </div>
          </div>
        )}

        <div className="set-action set-action--danger">
          <div>
            <div className="set-label">Xóa toàn bộ dữ liệu</div>
            <p className="set-hint">Tiến độ, thẻ ôn, bài đã học, thư viện video, cài đặt và key AI trên trình duyệt này.</p>
          </div>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setPending(null);
              setConfirmHistory(false);
              setConfirmGame(false);
              setConfirmClear(true);
            }}
            disabled={!storage || busy}
          >
            <Icon icon={Trash2} size={16} />
            Xóa dữ liệu…
          </button>
        </div>

        {confirmClear && (
          <div
            className="set-confirm set-confirm--danger"
            role="alertdialog"
            aria-labelledby={`${uid}-clr-h`}
            aria-describedby={`${uid}-clr-d`}
          >
            <div id={`${uid}-clr-h`} className="set-confirm-title">
              Xóa vĩnh viễn toàn bộ dữ liệu?
            </div>
            <p id={`${uid}-clr-d`} className="set-hint">
              Thao tác này không thể hoàn tác.
              {' Nếu muốn giữ lại tiến độ, hãy “Xuất tệp” trước.'}
              {cloudOn && ' Đang đăng nhập tài khoản: dữ liệu Nghe Nối Âm trong tài khoản cũng bị xóa trắng (dữ liệu Daily English không bị đụng tới).'}
            </p>
            <div className="row">
              <button type="button" className="btn set-btn-danger-solid" onClick={onClear} disabled={busy}>
                <Icon icon={Trash2} size={16} />
                Xóa vĩnh viễn
              </button>
              <button type="button" className="btn" onClick={() => setConfirmClear(false)} disabled={busy} autoFocus>
                Hủy
              </button>
            </div>
          </div>
        )}
      </div>

      {status && (
        <div className={'callout ' + (status.kind === 'ok' ? 'callout-ok' : 'callout-bad')} role={status.kind === 'error' ? 'alert' : 'status'}>
          <Icon icon={status.kind === 'ok' ? Check : TriangleAlert} size={16} />
          <div>{status.text}</div>
        </div>
      )}
    </FoldSection>
  );
}

// ───────────────────────── About ─────────────────────────

function AboutSection() {
  const uid = useId();
  return (
    <FoldSection headId={`${uid}-h`} title="Giới thiệu" sub={tl`${APP_NAME} · phiên bản ${APP_VERSION}`}>
      <p className="set-about-text">
        Người bản xứ không nói từng từ tách rời: <em>“turn it off”</em> thành <strong>tur-ni-doff</strong>, <em>“want to”</em> thành{' '}
        <strong>wanna</strong>. Nghe Nối Âm giúp người Việt nhận ra 8 hiện tượng nối âm của giọng Mỹ.
      </p>
      <details className="set-privacy">
        <summary>
          <Icon icon={ShieldCheck} size={18} />
          Quyền riêng tư
        </summary>
        <ul>
          <li>Không bắt buộc tài khoản, không quảng cáo, không theo dõi.</li>
          <li>
            Tiến độ và cài đặt lưu trong trình duyệt này (localStorage).
          </li>
          {cloudAvailable() && (
            <li>
              Nếu <strong>đăng nhập Google</strong>, tiến độ được lưu thêm vào máy chủ Supabase của Daily English, chỉ tài khoản của bạn đọc
              được. Key AI, lựa chọn giọng AI và đồng hồ nghe không bao giờ được gửi lên.
            </li>
          )}
          <li>
            <strong>Nói nhại</strong> dùng nhận dạng giọng nói của trình duyệt: trên Chrome và Edge, âm thanh được gửi tới dịch vụ đám
            mây của Google/Microsoft.
          </li>
          <li>Các giọng “Online (Natural)” của Edge được tạo trên máy chủ của Microsoft.</li>
        </ul>
      </details>
      <div className="row">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            removeKey(KEYS.onboarding);
            navigate('home');
          }}
        >
          <Icon icon={RotateCcw} size={14} />
          Xem lại phần giới thiệu
        </button>
      </div>
    </FoldSection>
  );
}

export default function SettingsPage() {
  const section = useRoute().params.section;
  // #/settings?section=ai: bring the "Trợ lý AI" card into view (links from AI features); ?section=keys: "Phím tắt"
  // (link from the shortcuts help); ?section=account: "Tài khoản" (the shell's account box).
  useEffect(() => {
    const target = section === 'ai' ? AI_SECTION_ID : section === 'keys' ? KEYS_SECTION_ID : section === 'account' ? ACCOUNT_SECTION_ID : null;
    if (!target) return;
    const id = window.requestAnimationFrame(() => {
      const el = document.getElementById(target);
      // a folded card (Phím tắt) opens when a link asks for it
      if (el instanceof HTMLDetailsElement) el.open = true;
      el?.scrollIntoView({ block: 'start' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [section]);
  return (
    <div className="stack-lg page-focus set-page">
      <PageHeader title="Cài đặt" />
      <VoiceSection />
      <DisplaySection />
      <GoalSection />
      <KeysSection />
      <AiSection />
      <CloudSection />
      <DataSection />
      <AboutSection />
    </div>
  );
}
