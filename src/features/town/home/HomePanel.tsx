// "Nhà của bạn" (docs/town.md "Nhà riêng"): the learner's own house in the town. One job per view, one primary button:
//  - not bought: what it is for, its price, "Mua nhà" (the town's xu store);
//  - bought: the learner is in the room (the stage's dip to dark into the house, the family and today's guest there),
//    and what the things bought let them do, each one something the town already has: the bed (the hideout's "Ngủ tới
//    tối / tới sáng"), the wardrobe (Tủ đồ), the radio (Bay FM, the café radio's turn and daily allowance), the tape
//    player (the town's lines missed, heard again, nothing scored), the table (married life's daily talk and the
//    children's play, here) and the sofa / table ("Mời khách": a resident from 3 hearts, one a day, who tells one of
//    their street talks in the room). "Sắm đồ" buys the things. Nothing here is a measure of anything.

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Armchair, CassetteTape, Home, KeyRound, MoonStar, Move, Paintbrush, Radio, Shirt, ShoppingBag, Sunrise, Users, UtensilsCrossed } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { balance } from '../../../core/town/economy';
import { friendHearts } from '../../../core/town/friendship';
import { atHome, GUEST_HEARTS, guestsWelcome, guestToday, homeItemsOwned, homeUses, isFamily, ownsHome, type HomeVisit } from '../../../core/town/home';
import { buyHome, buyHomeItem, dropIn, homeTape, inviteGuest, welcomeVisit } from '../../../core/town/homeStore';
import { loadTownLife, useTownLife } from '../../../core/town/lifeStore';
import { kidsOf } from '../../../core/town/life';
import { homeQuarrelStep } from '../../../core/town/romance';
import { HomeArrange, HomeFinish } from './HomeDecor';
import { gameHour } from '../../../core/town/sky';
import { useTownProgress } from '../../../core/town/store';
import { HOME_COST, HOME_ITEMS } from '../../../data/townHome';
import { TOWN_PLACES, townPlace } from '../../../data/town';
import { cityPerson } from '../../../core/town/cityPeople';
import { tl } from '../../../i18n';
import { Coin, Portrait } from '../art';
import type { PlaceId } from '../../../data/townWorld';
import { playSfx } from '../sfx';
import { upsetNow } from '../upset';
import type { ActivityPanelProps } from '../activities/types';
import { tapeLines } from '../hideout/tape';
import TapeItem from '../hideout/TapeItem';
import { useGameSleep } from '../hideout/useGameSleep';
import type { HomeFurnish } from '../../../data/townHomeSite';
import './home.css';

const WardrobePanel = lazy(() => import('../activities/WardrobePanel'));
const ListenPanel = lazy(() => import('../scenes/ListenPanel'));
const LovePanel = lazy(() => import('../romance/LovePanel'));
const HomeQuarrel = lazy(() => import('./HomeQuarrel'));

/** Who is in the room as the learner comes in (core/town/home atHome) and today's guest. */
export interface HomeCast {
  spouse: string | null;
  kids: readonly string[];
  guest: string | null;
  /** The guest came in hand in hand with the learner: in the room from the start (else they wait to walk in). */
  together?: boolean;
}

/** What the page does for the house: in through the dark with who is there; a guest's street talk in the room. */
export interface HomeHooks {
  /** Into the house (`ready` once inside); false without the 3D stage (the list mode). */
  enter: (cast: HomeCast, ready: () => void) => boolean;
  /** Who the learner led here by the hand (their hand is let go at the door), or null. */
  led?: () => string | null;
  /** The guest who waits unseen at the visitor's mark comes in. */
  guestComes?: () => void;
  /** The guest who came in by the hand goes home: not in the room any more. */
  guestLeaves?: () => void;
  /** A resident asked round: the page closes this panel, puts them in the room and opens their street talk there. */
  guest: (placeId: string) => void;
  /** The learner goes and stands by a thing of the house (its id: 'home-radio'…), when the room has a mark for it. */
  stand?: (itemId: string) => void;
  /** Who is home has changed while the learner is in (the game's hour, a sleep): the room follows, without a dip if it can. */
  refresh?: (cast: HomeCast) => void;
  /** Somebody in the room changes into a scene's date clothes, or back into home clothes. */
  wear?: (id: string, outfit: 'date' | 'home') => void;
  /** Arranging: the room built again as kept now, the thing picked up drawn where it would go (green fits, red not). */
  redraw?: (pick: HomeFurnish['pick']) => void;
  /** Arranging: a click on the stage comes here first (true = taken); null to stop. */
  onClick?: (fn: ((x: number, y: number) => boolean) | null) => void;
  /** Arranging: the thing of the room under a point of the stage. */
  pickAt?: (x: number, y: number, spots: readonly { id: string; x: number; z: number; h: number }[]) => string | null;
}

export type HomePanelProps = ActivityPanelProps;

/** A friend who drops in comes a moment after the learner is in (a guess). */
const VISIT_AFTER_MS = 900;

type View = 'main' | 'shop' | 'tape' | 'wardrobe' | 'radio' | 'family' | 'guests' | 'arrange' | 'finish';

export default function HomePanel({ sound, onReward, onClose, onOpen, home }: HomePanelProps) {
  const progress = useTownProgress();
  const life = useTownLife();
  const owned = ownsHome(progress.bought);
  const [view, setView] = useState<View>('main');
  const [now, setNow] = useState(() => Date.now());
  const [note, setNote] = useState<string | null>(null);
  const [inside, setInside] = useState(false);
  // led in by the hand: a wife or husband is home with the learner, anybody else they are with comes in as a guest
  const [led] = useState(() => home?.led?.() ?? null);
  const [left, setLeft] = useState(false);
  const family = useMemo(() => {
    const f = atHome(life, now, gameHour(now));
    return led && f.married && !f.spouse && isFamily(life, led, now) ? { ...f, spouse: led } : f;
  }, [life, now, led]);
  const beside = led && !left && led !== family.spouse ? led : null;
  // the first time somebody only dated is led in, unasked: the two have it out at the door (core/town/romance homeQuarrelStep)
  const [quarrel, setQuarrel] = useState(() => (led ? homeQuarrelStep(life, led, Date.now()) : null));
  // the game's hour moves on (two real minutes an hour): who is home is read again now and then
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  const guest = guestToday(progress, now);
  // a close friend who drops in by themselves today (core/town/home visitorToday), never on top of somebody led in
  const [due] = useState(() => (owned && !led ? dropIn(progress, life, Date.now()) : null));
  const [visit, setVisit] = useState<HomeVisit | null>(null);
  const [greeted, setGreeted] = useState(false);
  useEffect(() => {
    if (!inside || !due) return;
    const id = window.setTimeout(() => {
      const came = welcomeVisit(loadTownLife());
      if (!came) return;
      home?.guestComes?.();
      playSfx('pop', sound);
      setVisit(came);
    }, VISIT_AFTER_MS);
    return () => window.clearTimeout(id);
    // (once, as the learner is in)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inside, due]);

  // in through the dark as soon as it is the learner's (on opening, or right after buying it)
  useEffect(() => {
    if (!owned || inside) return;
    if (!home || !home.enter({ spouse: family.spouse, kids: family.kids, guest: beside ?? due?.placeId ?? null, together: !!beside }, () => setInside(true))) setInside(true);
    // (once: entering is what the stage does; leaving is the page's close)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owned]);

  // the spouse comes home (the evening, a sleep till evening) while the learner is in: the room follows (QA NEW-H2)
  useEffect(() => {
    if (inside && family.spouse) home?.refresh?.({ spouse: family.spouse, kids: family.kids, guest: null });
    // (on the spouse's coming home only; the kids' list is read with it)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inside, family.spouse]);

  const sleeper = useGameSleep((to) => {
    setNow(Date.now());
    onReward({ label: to === 'evening' ? 'Ngủ một giấc tới tối.' : 'Ngủ một giấc tới sáng.' });
  });
  const tape = useMemo(() => (view === 'tape' ? tapeLines(homeTape(now)) : []), [view, now]);
  // a scene of the two told in the house: in the clothes it calls for (an anniversary: the date dress), home clothes after it
  // (the same two while the panel is up: the page makes its hooks again when a synced life comes in, and the book ends the
  // scene being told when it is given another onSceneEnd)
  const homeRef = useRef(home);
  useEffect(() => {
    homeRef.current = home;
  });
  const onScene = useCallback<NonNullable<HomePanelProps['onScene']>>((s) => homeRef.current?.wear?.(s.placeId, s.wear ?? 'home'), []);
  const onSceneEnd = useCallback<NonNullable<HomePanelProps['onSceneEnd']>>((s) => homeRef.current?.wear?.(s.placeId, 'home'), []);

  if (!owned) {
    const have = balance(progress);
    const missing = Math.max(0, HOME_COST - have);
    const buy = () => {
      const r = buyHome();
      if (!r.ok) {
        setNote('Chưa mua được. Thử lại sau nhé.');
        playSfx('wrong', sound);
        return;
      }
      setNote(null);
      playSfx('build', sound);
      onReward({ label: 'Nhà này là của bạn' });
    };
    return (
      <div className="home">
        <p className="home-lead">Một căn nhà nhỏ trên con đường của xóm nhà, qua nhà Mia vài bước. Ngoài cổng cắm biển bán nhà.</p>
        <ul className="home-uses">
          <li>
            <Icon icon={Home} size={16} />
            <span>Chỗ của bạn trong thị trấn: sắm giường, tủ, đài, máy nghe băng, bàn ghế dần dần.</span>
          </li>
          <li>
            <Icon icon={Users} size={16} />
            <span>Mời người quen tới chơi, gia đình ở cùng bạn.</span>
          </li>
        </ul>
        <p className="home-price">
          <Coin size={16} /> {tl`${HOME_COST} xu, mua một lần là của bạn trên mọi máy.`}
        </p>
        {missing > 0 && <p className="home-note">{tl`Bạn có ${have} xu, còn thiếu ${missing} xu.`}</p>}
        {note && <p className="home-note">{note}</p>}
        <button type="button" className="btn btn-primary" onClick={buy} disabled={missing > 0}>
          <Icon icon={KeyRound} size={16} />
          {tl`Mua nhà · ${HOME_COST} xu`}
        </button>
      </div>
    );
  }

  const back = (
    <button type="button" className="btn btn-ghost btn-sm home-back" onClick={() => setView('main')}>
      <Icon icon={ArrowLeft} size={15} />
      Nhà của bạn
    </button>
  );

  if (view === 'shop') {
    const have = balance(progress);
    const buy = (id: string) => {
      const r = buyHomeItem(id);
      if (!r.ok) {
        playSfx('wrong', sound);
        return;
      }
      playSfx('build', sound);
      onReward({ label: tl`Đã mua ${HOME_ITEMS.find((i) => i.id === id)?.name ?? ''}` });
    };
    return (
      <div className="home">
        {back}
        <p className="home-note">{tl`Bạn có ${have} xu. Món nào có công dụng thì ghi bên dưới.`}</p>
        <ul className="home-shop">
          {HOME_ITEMS.map((i) => {
            const mine = progress.bought.includes(i.id);
            return (
              <li key={i.id} className="home-shop-row">
                <span className="home-shop-text">
                  <span className="home-shop-name">{i.name}</span>
                  {i.uses.length > 0 && <span className="home-note">{i.uses.map(useLabel).join(' · ')}</span>}
                </span>
                {mine ? (
                  <span className="home-note">Đã có</span>
                ) : (
                  <button type="button" className="btn btn-sm" onClick={() => buy(i.id)} disabled={have < i.cost}>
                    <Coin size={14} /> {i.cost}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  if (view === 'arrange') {
    return <HomeArrange hooks={home} owned={new Set(progress.bought)} married={family.married} kids={kidsOf(life).length} sound={sound} back={back} />;
  }

  if (view === 'finish') {
    return <HomeFinish hooks={home} sound={sound} back={back} />;
  }

  if (view === 'wardrobe') {
    return (
      <div className="home">
        {back}
        <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
          <WardrobePanel sound={sound} onReward={onReward} onClose={() => setView('main')} />
        </Suspense>
      </div>
    );
  }

  if (view === 'radio') {
    // Bay FM on the house's radio: the café radio's turn and its daily allowance (scenes/ListenPanel), nobody walks anywhere
    return (
      <div className="home">
        {back}
        <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
          <ListenPanel where="town" focus="thing:radio" sound={sound} onReward={onReward} onClose={() => setView('main')} />
        </Suspense>
      </div>
    );
  }

  if (view === 'family') {
    // married life's daily talk and the children's play, in the house: nobody is staged anywhere else
    return (
      <div className="home">
        {back}
        <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
          <LovePanel focus={family.spouse} sound={sound} onReward={onReward} onClose={() => setView('main')} onOpen={onOpen} onScene={onScene} onSceneEnd={onSceneEnd} />
        </Suspense>
      </div>
    );
  }

  if (view === 'tape') {
    return (
      <div className="home">
        {back}
        <p className="home-lead">Nghe trước, chữ hiện sau. Ở đây chỉ nghe lại, không chấm điểm.</p>
        {tape.length === 0 ? (
          <p className="home-note">Chưa có câu nào bạn nghe sót ở thị trấn.</p>
        ) : (
          <ol className="hid-tape">
            {tape.map((line) => (
              <TapeItem key={line.ref} line={line} />
            ))}
          </ol>
        )}
      </div>
    );
  }

  if (view === 'guests') {
    const welcome = guestsWelcome(progress, life, now, (id) => friendHearts(progress, id), TOWN_PLACES.map((p) => p.id).filter((id) => id !== beside && id !== visit?.placeId));
    return (
      <div className="home">
        {back}
        <p className="home-lead">{tl`Mỗi ngày mời một người tới chơi, từ ${GUEST_HEARTS} tim. Họ kể bạn nghe một chuyện của họ ngay trong nhà.`}</p>
        {welcome.length === 0 ? (
          <p className="home-note">{guest ? tl`Hôm nay ${nameOf(guest)} đã tới chơi rồi. Mai mời người khác nhé.` : tl`Chưa ai đủ ${GUEST_HEARTS} tim để mời tới nhà.`}</p>
        ) : (
          <ul className="home-shop">
            {welcome.map((id) => (
              <li key={id} className="home-shop-row">
                <span className="home-shop-name">{nameOf(id)}</span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    // (cross with the learner: the page says why, and today's guest is not spent)
                    if (!inviteGuest(id)) {
                      if (upsetNow(id)) home?.guest(id);
                      return;
                    }
                    playSfx('pop', sound);
                    home?.guest(id);
                  }}
                >
                  Mời
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  if (quarrel) {
    if (!inside) return <p className="town-build-hint">Đang vào nhà…</p>;
    return (
      <Suspense fallback={<p className="town-build-hint">Đang mở…</p>}>
        <HomeQuarrel
          step={quarrel}
          sound={sound}
          onDone={(stays) => {
            setQuarrel(null);
            setNow(Date.now());
            if (stays) return;
            setLeft(true);
            home?.guestLeaves?.();
          }}
        />
      </Suspense>
    );
  }

  // a friend has just dropped in: what they brought, and a seat with them
  if (visit && !greeted) {
    const who = nameOf(visit.placeId);
    return (
      <div className="home">
        <div className="home-visit">
          <Portrait placeId={visit.placeId as PlaceId} size={72} mood="happy" />
          <div>
            <p className="home-lead">{tl`${who} ghé nhà bạn chơi.`}</p>
            <p className="home-note">
              {tl`${who} mang cho bạn:`} <strong>{visit.gift.name}</strong>. Bạn có thể tặng lại ai đó.
            </p>
          </div>
        </div>
        <div className="home-actions">
          <button type="button" className="btn btn-primary" onClick={() => home?.guest(visit.placeId)}>
            <Icon icon={Armchair} size={16} />
            {tl`Ngồi nói chuyện với ${who}`}
          </button>
          <button type="button" className="btn" onClick={() => setGreeted(true)}>
            Để lát nữa
          </button>
        </div>
      </div>
    );
  }

  // the room: what the things bought let the learner do
  const uses = homeUses(progress.bought);
  const items = homeItemsOwned(progress.bought);
  const someone = !!family.spouse || family.kids.length > 0;
  type Act = { id: View | 'visit' | 'sleep' | 'sleep-tomorrow'; icon: typeof Home; label: string; run: () => void; off?: boolean };
  const acts: Act[] = [];
  // the learner goes and stands by the thing used (the room's mark beside it)
  const by = (item: string, v: View) => () => {
    home?.stand?.(item);
    setNow(Date.now());
    setView(v);
  };
  if (visit) acts.push({ id: 'visit', icon: Armchair, label: tl`Ngồi nói chuyện với ${nameOf(visit.placeId)}`, run: () => home?.guest(visit.placeId) });
  if (uses.has('family') && someone) acts.push({ id: 'family', icon: UtensilsCrossed, label: family.spouse ? tl`Ngồi bàn với ${nameOf(family.spouse)}` : family.kids.length > 1 ? 'Chơi với các con' : 'Chơi với con', run: by('home-table', 'family') });
  if (uses.has('guest')) acts.push({ id: 'guests', icon: Armchair, label: guest ? tl`Hôm nay ${nameOf(guest)} đã tới chơi` : 'Mời khách', run: () => setView('guests'), off: !!guest });
  if (uses.has('tapes')) acts.push({ id: 'tape', icon: CassetteTape, label: 'Nghe lại băng', run: by('home-tapes', 'tape') });
  if (uses.has('radio')) acts.push({ id: 'radio', icon: Radio, label: 'Mở đài Bay FM', run: by('home-radio', 'radio') });
  if (uses.has('wardrobe')) acts.push({ id: 'wardrobe', icon: Shirt, label: 'Đổi đồ', run: by('home-wardrobe', 'wardrobe') });
  if (uses.has('sleep'))
    acts.push({
      id: 'sleep',
      icon: sleeper.to === 'evening' ? MoonStar : Sunrise,
      label: sleeper.to === 'evening' ? 'Ngủ tới tối' : 'Ngủ tới sáng',
      run: () => {
        home?.stand?.('home-bed');
        sleeper.sleep();
      },
      off: sleeper.dip !== null,
    });
  if (uses.has('sleep'))
    acts.push({
      id: 'sleep-tomorrow',
      icon: Sunrise,
      label: 'Ngủ tới sáng mai',
      run: () => {
        home?.stand?.('home-bed');
        sleeper.sleepTomorrow();
      },
      off: sleeper.dip !== null,
    });
  const shopAct: Act = { id: 'shop', icon: ShoppingBag, label: items.length === 0 ? 'Sắm đồ cho nhà' : 'Sắm thêm đồ', run: () => setView('shop') };
  // one primary: the first thing to do here (the family, a guest, the tape…), or furnishing an empty house
  const primary = acts.find((a) => !a.off)?.id ?? 'shop';
  const cls = (id: Act['id']) => (id === primary ? 'btn btn-primary' : 'btn');
  return (
    <div className="home">
      <p className="home-lead">{!inside ? 'Căn nhà của bạn trong xóm.' : left && led ? tl`${nameOf(led)} về rồi.` : beside || visit ? tl`${nameOf(beside ?? visit?.placeId ?? '')} đang ở đây với bạn.` : whoLine(family)}</p>
      {items.length === 0 && <p className="home-note">Nhà còn trống. Sắm một cái giường, cái bàn hay cái đài là có thêm việc để làm ở đây.</p>}
      <div className="home-actions">
        {acts.map((a) => (
          <button key={a.id} type="button" className={cls(a.id)} onClick={a.run} disabled={a.off}>
            <Icon icon={a.icon} size={16} />
            {a.label}
          </button>
        ))}
        <button type="button" className={cls(shopAct.id)} onClick={shopAct.run}>
          <Icon icon={shopAct.icon} size={16} />
          {shopAct.label}
        </button>
        {items.length + family.kids.length + (family.married ? 1 : 0) > 0 && (
          <button type="button" className="btn" onClick={() => setView('arrange')}>
            <Icon icon={Move} size={16} />
            Sắp xếp đồ
          </button>
        )}
        <button type="button" className="btn" onClick={() => setView('finish')}>
          <Icon icon={Paintbrush} size={16} />
          Tường và sàn
        </button>
      </div>
      {sleeper.ahead && <p className="home-note">{tl`Giờ trong game trên máy này đang đi trước các máy khác, tới khoảng ${sleeper.ahead} thì khớp lại.`}</p>}
      {sleeper.dip && <div className={'hid-dip' + (sleeper.dip === 'in' ? ' is-dark' : '')} aria-hidden="true" />}
      <details className="how">
        <summary>Nhà để làm gì?</summary>
        <p>Mỗi món đồ mở một việc đã có trong thị trấn: giường để ngủ tới tối hay tới sáng, tủ để thay đồ, đài để nghe Bay FM, máy băng để nghe lại những câu bạn nghe sót, bàn ghế để ngồi với gia đình và mời khách.</p>
        <p>Vợ hay chồng của bạn về nhà buổi tối và ban đêm (giờ trong game); con ở nhà, trừ ngày ở với bố hoặc mẹ bên kia. Mỗi ngày mời được một người quen từ ba tim. Ai có ba tim vàng với bạn thì thỉnh thoảng tự ghé chơi, mang theo một món quà.</p>
        <p>Nhà là một phần của trò chơi, không đo gì về khả năng nghe.</p>
      </details>
      <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
        Ra ngoài
      </button>
    </div>
  );
}

/** A resident's name, or a Westbay spouse's (QA NEW-H3: their id was shown, "tess"). */
const nameOf = (id: string): string => townPlace(id)?.resident ?? cityPerson(id)?.name ?? id;

/** What the learner finds as they come in. */
function whoLine(f: { spouse: string | null; kids: readonly string[] }): string {
  if (f.spouse && f.kids.length > 1) return tl`${nameOf(f.spouse)} và các con đang ở nhà.`;
  if (f.spouse && f.kids.length === 1) return tl`${nameOf(f.spouse)} và con đang ở nhà.`;
  if (f.spouse) return tl`${nameOf(f.spouse)} đang ở nhà.`;
  if (f.kids.length > 1) return 'Các con đang ở nhà.';
  if (f.kids.length === 1) return 'Con đang ở nhà.';
  return 'Nhà yên ắng.';
}

function useLabel(u: string): string {
  switch (u) {
    case 'sleep':
      return 'Ngủ tới tối / tới sáng';
    case 'wardrobe':
      return 'Đổi đồ';
    case 'radio':
      return 'Nghe Bay FM';
    case 'tapes':
      return 'Nghe lại băng';
    case 'family':
      return 'Ngồi với gia đình';
    default:
      return 'Mời khách';
  }
}
