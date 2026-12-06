// "Hẹn hò & gia đình" (docs/town.md §15, docs/marriage-plan.md): who this character can court and how close each one is,
// the next step with the partner (and what it waits for), then married life: the day's exchange with the spouse, what
// married life brings up (a meeting, a quarrel, a cold day, an apology, jealousy, a separation, a filing's three days),
// each child's, a baby. Courtship steps play as a text scene (./StoryChat); married life's as a drama scene
// (./DramaFlow). Finishing one records it (core/town/lifeStore) and pays its friendship points.

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BusFront, Heart, Phone } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { daysOld, kidAge, kidsOf, partnerOf, type Kid } from '../../../core/town/life';
import { custodyToday } from '../../../core/town/drama';
import { finishDrama, finishRomanceStep, townRomanceSteps, useTownLife } from '../../../core/town/lifeStore';
import { BOUQUET, CONFESS_HEARTS, loveListOpen, loveOpensOn, marriedLife, PROPOSE_HEARTS, RING, romanceStatus, type RomanceStep, type RomanceWhere } from '../../../core/town/romance';
import type { ChatOption } from '../../../core/town/romanceTypes';
import { useTownProgress } from '../../../core/town/store';
import { friendHearts, giftInHand } from '../../../core/town/friendship';
import { isBuilt } from '../../../core/town/economy';
import { cityPerson } from '../../../core/town/cityPeople';
import { navigate } from '../../../core/nav';
import { saturdayGuest } from '../../../core/town/westbayVisit';
import { suitorsFor } from '../../../data/romance';
import { dramaPackOf, DIVORCE_FEE } from '../../../data/romance/drama';
import { townPlace } from '../../../data/town';
import type { PlaceId } from '../../../data/townWorld';
import { Hearts, Portrait, type PortraitMood } from '../art';
import { stepOutfit, stepPose, type Outfit, type Pose } from '../../../core/town/outfit';
import { playSfx } from '../sfx';
import type { ActivityPanelProps } from '../activities/types';
import StoryChat from './StoryChat';
import DramaFlow from './DramaFlow';
import './romance.css';
import { asIs, tl, tr } from '../../../i18n';

const AGE_LABEL = { baby: 'Em bé', toddler: 'Mới biết đi', child: 'Đi học' } as const;

/** Their face as a scene begins: shy at a confession, taken by surprise at a proposal, moved at the wedding. */
function openingMood(kind: RomanceStep['kind']): PortraitMood {
  if (kind === 'confess' || kind === 'reconcile') return 'love';
  if (kind === 'proposal') return 'surprised';
  if (kind === 'wedding') return 'moved';
  if (kind === 'quarrel' || kind === 'cold' || kind === 'separation') return 'pout';
  if (kind === 'consider' || kind === 'parting' || kind === 'mediation' || kind === 'apology') return 'worried';
  return 'happy';
}

/** Their face after the learner's answer: a warm one wins a blush (a yes to a confession or a proposal: happy tears). */
function pickedMood(kind: RomanceStep['kind'], points: number): PortraitMood {
  if (points <= 0) return 'pout';
  if (points < 10) return 'happy';
  return kind === 'confess' || kind === 'proposal' || kind === 'wedding' ? 'moved' : 'love';
}

/** What the note says when a step is done (the day's talk, a meeting kept, a quarrel made up…). */
function doneLabel(kind: RomanceStep['kind'], who: string, ok: boolean, baby: string): string {
  switch (kind) {
    case 'confess':
      return tl`${who} đã nhận lời!`;
    case 'date':
      return 'Một buổi hẹn thật vui';
    case 'proposal':
      return tl`${who} đã đồng ý!`;
    case 'wedding':
      return 'Chúc mừng đám cưới!';
    case 'daily':
    case 'promise':
    case 'tell':
    case 'cool':
      return tl`Thêm một ngày bên ${who}`;
    case 'kid':
      return 'Một lúc vui với con';
    case 'baby':
      return tl`Chào mừng bé ${asIs(baby)}!`;
    case 'meet':
      return ok ? 'Đúng hẹn' : tl`${who} đã đợi ở chỗ khác`;
    case 'quarrel':
      return ok ? tl`Đã làm lành với ${who}` : tl`${who} vẫn còn giận`;
    case 'cold':
      return ok ? tl`Đã hiểu vì sao ${who} giận` : tl`${who} vẫn chưa nói hết`;
    case 'apology':
      return ok ? tl`${who} đã nhận lời xin lỗi` : tl`${who} nhận lời xin lỗi, nhưng chưa trọn`;
    case 'birthday':
      return tl`Sinh nhật vui vẻ, ${who}!`;
    case 'separation':
      return tl`${who} sẽ ở riêng một thời gian`;
    case 'mediation':
      return ok ? tl`${who} về nhà rồi` : tl`${who} sẽ nộp đơn ly dị`;
    case 'consider':
      return ok ? 'Đã rút đơn ly dị' : 'Mọi chuyện cứ thế đi tiếp';
    case 'parting':
      return 'Chia tay cho tử tế';
    case 'reconcile':
      return ok ? tl`${who} đồng ý thử lại` : tl`${who} chưa sẵn sàng`;
    case 'break-up':
      return tl`Đã chia tay ${who}`;
    case 'confront':
      return ok ? 'Mọi người đã nghe bạn nói thật' : 'Mọi người bỏ về, vẫn còn giận';
    case 'anniv-tell':
      return 'Đã ghi ngày kỷ niệm vào sổ';
    case 'anniversary':
      return tl`Một ngày kỷ niệm thật đẹp với ${who}`;
    case 'anniv-forgot':
      return ok ? tl`${who} bớt buồn rồi` : tl`${who} vẫn còn buồn`;
  }
}

/** The map the panel is open on: the town's activity, or beside somebody in Westbay (docs/marriage-plan.md §7). */
export type LovePanelProps = ActivityPanelProps & { where?: RomanceWhere };

export default function LovePanel({ focus, onOpen, onReward, sound, onScene, onSceneEnd, where = 'town' }: LovePanelProps) {
  const life = useTownLife();
  // re-read the steps when hearts or gifts in hand move
  const progress = useTownProgress();
  const partner = partnerOf(life);
  const suitors = useMemo(() => (life.profile ? suitorsFor(life.profile.gender) : []), [life.profile]);
  const courtable = (id: string) => suitors.some((s) => s.placeId === id);
  // engaged / married: the partner; dating: the one it was opened beside, so a second confession can be made (QA NEW-C1)
  const [open, setOpen] = useState<string | null>(() => loveOpensOn(life, focus ?? null, courtable, Date.now()));
  const [playing, setPlaying] = useState<RomanceStep | null>(null);
  const [baby, setBaby] = useState<{ name: string; gender: Kid['gender'] } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  // the face of the one in the scene playing (null = as the scene begins)
  const [sceneMood, setSceneMood] = useState<PortraitMood | null>(null);
  // the face the scene's lines call for (their `mood`), over sceneMood while a line says one
  const [lineMood, setLineMood] = useState<PortraitMood | null>(null);
  // what they wear: what the lines name, else what the step calls for (core/town/outfit stepOutfit)
  const [lineWear, setLineWear] = useState<Outfit | null>(null);
  // which way they face: what the lines name, else what the step calls for (stepPose: face to face)
  const [linePoseNow, setLinePose] = useState<Pose | null>(null);
  // the time the steps are read at: of opening the panel, moved on as each scene ends (its event is written after the
  // panel opened, and the book is read up to the moment asked: core/town/life relationsOf; a frozen time kept showing
  // the step just played)
  const [now, setNow] = useState(() => Date.now());
  // opened again beside somebody else while it stays mounted: their page
  const [seenFocus, setSeenFocus] = useState(focus);
  if (focus !== seenFocus) {
    setSeenFocus(focus);
    setOpen(loveOpensOn(life, focus ?? null, courtable, now));
  }
  // a scene staged in the town ends with the panel too (closed, Esc): the camera goes back to the player
  const staged = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (staged.current) onSceneEnd?.({ placeId: staged.current, celebrate: false });
    },
    [onSceneEnd],
  );
  const nameOf = (id: string) => townPlace(id)?.resident ?? cityPerson(id)?.name ?? '';
  // somebody of the other map is not on this stage: nothing to stage (a phone call from the town, a child's play)
  const onMap = (id: string) => (where === 'city' ? !townPlace(id) : !!townPlace(id) || saturdayGuest(life, now) === id);
  const ended = (s: RomanceStep, ok: boolean, points: number, babyName = '') => {
    if (staged.current) {
      onSceneEnd?.({ placeId: staged.current, celebrate: ok && (s.kind === 'confess' || s.kind === 'proposal' || s.kind === 'wedding' || s.kind === 'baby') });
      staged.current = null;
    }
    setNow(Date.now());
    const label = doneLabel(s.kind, nameOf(s.placeId), ok, babyName);
    setNote(points > 0 ? tl`${label} Thân với ${nameOf(s.placeId)} +${points}.` : label);
    playSfx('task', sound);
    onReward({ label });
  };
  const begin = (s: RomanceStep) => {
    if (s.kind === 'break-up') {
      // a breakup is a decision, not a scene: asked once
      if (!window.confirm(tr('Chia tay thật à? Một tuần sau mới tỏ tình được với người khác.'))) return;
      const r = finishDrama(s, { ok: true, hits: [], notes: {} });
      if (r.ok) ended(s, true, 0);
      return;
    }
    setPlaying(s);
    setSceneMood(null);
    setLineMood(null);
    setLineWear(null);
    setLinePose(null);
    // the group scene (M5, QA NEW-H4): all of them come round the player, the first one of this map beside them, the
    // rest standing with them (the stage leaves out whoever is not in this world: a Westbay person in the town)
    if (s.kind === 'confront' && s.group) {
      const host = [s.placeId, ...s.group].find(onMap);
      if (!host) return;
      staged.current = host;
      onScene?.({ placeId: host, spot: null, wedding: false, who: s.group.filter((g) => g !== host) });
      return;
    }
    // a baby is named first; the scene (and the stage) after
    if (s.kind === 'baby' || !onMap(s.placeId)) return;
    staged.current = s.placeId;
    onScene?.({ placeId: s.placeId, spot: s.spot ?? null, wedding: s.kind === 'wedding' });
  };

  if (!life.profile) {
    return (
      <div className="town-love">
        <p className="town-build-hint">Hẹn hò cần biết bạn là ai trước: tạo nhân vật của bạn (nam hay nữ, tên, ngoại hình).</p>
        <button type="button" className="btn btn-primary" onClick={() => onOpen?.('character')}>
          Tạo nhân vật
        </button>
      </div>
    );
  }
  const profile = life.profile;
  const you = profile.name;
  const kids = kidsOf(life);
  const kidName = (id?: string) => kids.find((k) => k.id === id)?.kid.name ?? '';

  // a married-life scene being played
  if (playing?.drama) {
    const s = playing;
    const drama = s.drama!;
    const third = drama.third ? nameOf(drama.third) : '';
    return (
      <div className="town-love">
        <div className="town-love-head is-scene">
          <span className="town-love-face">
            <Portrait placeId={s.placeId as PlaceId} name={nameOf(s.placeId)} size={160} frame="bust" shape="card" fluid mood={lineMood ?? sceneMood ?? openingMood(s.kind)} world outfit={lineWear ?? stepOutfit(s.kind)} pose={linePoseNow ?? stepPose(s.kind)} />
          </span>
          <h3 className="town-love-title">{drama.title}</h3>
        </div>
        <DramaFlow
          scene={drama}
          partner={s.placeId}
          them={nameOf(s.placeId)}
          you={you}
          third={third}
          playerGender={profile.gender}
          autoplay={sound}
          onFace={setLineMood}
          onOutfit={setLineWear}
          onPose={setLinePose}
          onDone={(result) => {
            setPlaying(null);
            const r = finishDrama(s, result);
            if (!r.ok) {
              setNote('Chưa ghi được bước này, thử lại sau nhé.');
              return;
            }
            setSceneMood(result.ok ? 'happy' : 'pout');
            ended(s, result.ok, r.points);
          }}
        />
      </div>
    );
  }

  // a courtship step being played
  if (playing && playing.scene && (playing.kind !== 'baby' || baby)) {
    const done = (choice: ChatOption | null) => {
      const r = finishRomanceStep(playing, choice ? { id: choice.id, points: choice.points } : null, playing.kind === 'baby' ? (baby ?? undefined) : undefined);
      setPlaying(null);
      setBaby(null);
      if (!r.ok) {
        if (staged.current) {
          onSceneEnd?.({ placeId: staged.current, celebrate: false });
          staged.current = null;
        }
        setNote('Chưa ghi được bước này, thử lại sau nhé.');
        return;
      }
      ended(playing, true, r.points, baby?.name ?? '');
    };
    return (
      <div className="town-love">
        <div className="town-love-head is-scene">
          <span className="town-love-face">
            <Portrait placeId={playing.placeId as PlaceId} name={nameOf(playing.placeId)} size={160} frame="bust" shape="card" fluid mood={lineMood ?? sceneMood ?? openingMood(playing.kind)} world outfit={lineWear ?? stepOutfit(playing.kind)} pose={linePoseNow ?? stepPose(playing.kind)} />
          </span>
          <h3 className="town-love-title">{playing.scene.title}</h3>
        </div>
        <StoryChat
          onPick={(o) => setSceneMood(pickedMood(playing.kind, o.points))}
          onFace={setLineMood}
          onOutfit={setLineWear}
          onPose={setLinePose}
          scene={playing.scene}
          them={nameOf(playing.placeId)}
          you={you}
          kid={playing.kind === 'baby' ? (baby?.name ?? '') : kidName(playing.kidId)}
          cast={{ placeId: playing.placeId, kid: playing.kind === 'baby' ? baby?.gender : kids.find((k) => k.id === playing.kidId)?.kid.gender }}
          autoplay={sound}
          onDone={done}
        />
      </div>
    );
  }
  // naming a baby first
  if (playing?.kind === 'baby') {
    return (
      <BabyForm
        onCancel={() => setPlaying(null)}
        onDone={(b) => {
          setBaby(b);
          if (!onMap(playing.placeId)) return;
          staged.current = playing.placeId;
          onScene?.({ placeId: playing.placeId, spot: null, wedding: false });
        }}
      />
    );
  }

  if (open && nameOf(open)) {
    const name = nameOf(open);
    const hearts = friendHearts(progress, open);
    const steps = townRomanceSteps(open, now, where);
    // a step waiting for the other map: the way there (the no. 9 from the town's bus station once it stands)
    const busReady = isBuilt(progress, 'station');
    const goThere = (s: RomanceStep) =>
      s.away === 'city' && where === 'town' ? (
        busReady ? (
          <button type="button" className="btn btn-sm btn-soft" onClick={() => navigate('town', { at: 'city', meet: open })}>
            <Icon icon={BusFront} size={15} />
            Lên Westbay
          </button>
        ) : (
          <span className="town-love-need">Cần xây Bến xe trước</span>
        )
      ) : (s.kind === 'confess' && hearts >= CONFESS_HEARTS && giftInHand(progress, BOUQUET) === 0) || (s.kind === 'proposal' && hearts >= PROPOSE_HEARTS && giftInHand(progress, RING) === 0) ? (
        // the bouquet / the ring: the gift shop opens where the learner is (the town's, or a sheet in Westbay)
        onOpen ? (
          <button type="button" className="btn btn-sm btn-soft" onClick={() => onOpen('gifts')}>
            Tiệm quà
          </button>
        ) : null
      ) : s.away === 'town' && where === 'city' ? (
        <button type="button" className="btn btn-sm btn-soft" onClick={() => navigate('town', { from: 'city' })}>
          <Icon icon={BusFront} size={15} />
          Về thị trấn
        </button>
      ) : null;
    const status = romanceStatus(life, open);
    const m = partner === open ? marriedLife(life, now) : null;
    const married = !!m;
    return (
      <div className="town-love">
        {loveListOpen(life, now) && !(where === 'city' && focus === open) && (
          <button type="button" className="btn btn-ghost btn-sm town-journal-back" onClick={() => setOpen(null)}>
            <Icon icon={ArrowLeft} size={16} />
            Danh sách
          </button>
        )}
        <div className="town-love-head">
          <span className="town-love-hero">
            <Portrait placeId={open as PlaceId} name={name} size={132} frame="bust" shape="card" fluid />
          </span>
          <div>
            <p className="town-love-name">{name}</p>
            <p className="town-love-sub">{status ?? 'Chưa hẹn hò'}</p>
            {!townPlace(open) && where === 'town' && <p className="town-love-sub">{tl`Ở Westbay · ${cityPerson(open)?.role ?? ''}`}</p>}
            {m?.cool && !m.pending.filing && m.union.stage === 'married' && <p className="town-love-sub">{tl`${name} dạo này lạnh nhạt`}</p>}
            <Hearts value={hearts} name={name} />
          </div>
        </div>
        {steps.length === 0 ? (
          <p className="town-build-hint">{partner && partner !== open ? `Bạn đang có đôi rồi.` : 'Chưa có gì để làm lúc này.'}</p>
        ) : (
          <ul className="town-love-steps">
            {steps.map((s) => (
              <li key={s.kind + (s.kidId ?? '') + (s.cause ?? '')} className="town-love-step">
                <span className="town-love-step-label">
                  {s.phone && <Icon icon={Phone} size={14} />}
                  {s.label}
                </span>
                {s.ready ? (
                  <button type="button" className="btn btn-sm btn-soft" onClick={() => begin(s)}>
                    {s.kind === 'break-up' ? 'Chia tay' : s.phone ? 'Gọi' : 'Bắt đầu'}
                  </button>
                ) : goThere(s) ? (
                  <span className="town-love-away">
                    <span className="town-love-need">{s.need}</span>
                    {goThere(s)}
                  </span>
                ) : (
                  <span className="town-love-need">{s.need}</span>
                )}
              </li>
            ))}
          </ul>
        )}
        {kids.length > 0 && partner === open && (
          <ul className="town-love-kids" aria-label="Các con">
            {kids.map(({ id, kid }) => (
              <li key={id}>
                <span className="town-love-name">{kid.name}</span>
                <span className="town-love-sub">
                  {kid.gender === 'boy' ? 'Con trai' : 'Con gái'} · {AGE_LABEL[kidAge(kid.born, now)]} · {daysOld(kid.born, now) + 1} ngày tuổi
                  {custodyToday(life, id, now) === 'with-ex' ? ' · hôm nay ở bên kia' : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
        {married && dramaPackOf(open) && (
          <details className="how">
            <summary>Hôn nhân ở đây thế nào?</summary>
            <p>Mỗi ngày một câu chuyện. Nghe kỹ những gì người ấy hẹn, kể, trách: nghe nhầm thì có chuyện, nghe ra thì làm lành được. Những ngày bạn không vào thị trấn không bị tính là bỏ bê.</p>
            <p>{tl`Muốn ly dị: tới phòng hộ tịch ở Westbay (bà Penrose, khu văn phòng), lệ phí ${DIVORCE_FEE} xu, ba ngày sau mới có hiệu lực và rút lại được.`}</p>
            <p>Tim, độ ấm và lòng tin là điểm trò chơi, không đo khả năng nghe.</p>
          </details>
        )}
        <p className="town-build-hint" role="status">
          {note ?? ''}
        </p>
      </div>
    );
  }

  // who this character can court
  return (
    <div className="town-love">
      <p className="town-build-hint">Thân đủ 8 tim và có một bó hoa thì tỏ tình được. Hẹn hò 3 buổi, đủ 10 tim và có nhẫn thì cầu hôn.</p>
      <ul className="town-love-cards" aria-label="Người bạn có thể hẹn hò">
        {suitors.filter((s) => where === 'town' || !townPlace(s.placeId)).map((s) => {
          const name = nameOf(s.placeId);
          if (!name) return null;
          const hearts = friendHearts(progress, s.placeId);
          const ready = hearts >= 8;
          const status = romanceStatus(life, s.placeId);
          return (
            <li key={s.placeId}>
              <button type="button" className={'town-love-card' + (ready ? ' is-ready' : '')} onClick={() => setOpen(s.placeId)}>
                <Portrait placeId={s.placeId as PlaceId} name={name} size={180} frame="bust" shape="card" fluid />
                <span className="town-love-card-text">
                  <span className="town-love-name">{name}</span>
                  {!townPlace(s.placeId) && where === 'town' && <span className="town-love-sub">Ở Westbay</span>}
                  <span className="town-love-sub">
                    <Icon icon={Heart} size={14} />
                    {status ?? (ready ? 'Đủ tim để tỏ tình' : tl`${hearts}/8 tim`)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onOpen?.('character')}>
        Đổi nhân vật
      </button>
    </div>
  );
}

function BabyForm({ onCancel, onDone }: { onCancel: () => void; onDone: (b: { name: string; gender: Kid['gender'] }) => void }) {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Kid['gender']>('girl');
  const ok = name.trim().length > 0;
  return (
    <form
      className="town-love"
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) onDone({ name, gender });
      }}
    >
      <h3 className="town-love-title">Có em bé</h3>
      <label className="town-me-field">
        <span>Tên bé</span>
        <input className="input" value={name} maxLength={16} onChange={(e) => setName(e.target.value)} autoFocus />
      </label>
      <div className="town-me-row" role="radiogroup" aria-label="Bé trai hay bé gái">
        {(['girl', 'boy'] as const).map((g) => (
          <button key={g} type="button" role="radio" aria-checked={gender === g} className={'btn btn-sm' + (gender === g ? ' btn-soft is-on' : ' btn-ghost')} onClick={() => setGender(g)}>
            {g === 'girl' ? 'Bé gái' : 'Bé trai'}
          </button>
        ))}
      </div>
      <div className="town-talk-foot">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Thôi
        </button>
        <button type="submit" className="btn btn-primary" disabled={!ok}>
          Đón bé về
        </button>
      </div>
    </form>
  );
}
