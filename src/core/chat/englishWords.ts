// The everyday words of English, for two questions about what the learner wrote: is it English at all (./produced), and is a word
// so ordinary that it tells nothing about anybody (./returning: only such words leave the note they stand in). A short list on
// purpose: a word that is not here is only "unknown". Pure.

import { plain } from './notes';

const set = (s: string): ReadonlySet<string> => new Set(s.split(/\s+/).filter(Boolean));

const WORDS = set(`
a an the this that these those i me my mine myself you your yours yourself he him his himself she her hers herself it its itself we us our ours they them their theirs
who whom whose which what when where why how all both each every either neither some any no none not one two three four five six seven eight nine ten eleven twelve twenty thirty hundred thousand first second third last next
someone somebody something somewhere anyone anybody anything anywhere everyone everybody everything everywhere nobody nothing nowhere other another others else such same own
am is are was were be been being do does did done doing have has had having will would shall should can could may might must ought
i'm i've i'll i'd you're you've you'll you'd he's he'll he'd she's she'll she'd it's it'll we're we've we'll we'd they're they've they'll they'd that's there's here's what's who's where's how's let's
don't doesn't didn't isn't aren't wasn't weren't haven't hasn't hadn't won't wouldn't can't couldn't shouldn't mustn't dont doesnt didnt cant im
and or but so because if then than as while until unless although though since before after when once whether
in on at to of for from with without by about into onto over under up down out off through across along around behind between beside near above below against during inside outside toward towards per
yes yeah yep ok okay please thank thanks sorry hello hi hey bye goodbye welcome oh well maybe perhaps really very too also just only even still already yet again always never often sometimes usually almost enough quite rather much many more most less least few little lot lots bit
here there now today tonight tomorrow yesterday ago soon later early late ever forever away back home abroad together alone instead
morning afternoon evening night day week weekend month year hour minute time times moment date birthday holiday monday tuesday wednesday thursday friday saturday sunday january february march april june july august september october november december spring winter
go goes went gone get got gotten make made take took taken come came see saw seen know knew known think thought say said tell told give gave given find found want need like love hate hope wish feel felt look watch hear heard listen
eat ate eaten drink drank drunk sleep slept wake woke woken sit sat stand stood lie lay lain put set let leave left keep kept bring brought buy bought sell sold pay paid cost spend spent send sent write wrote written read speak spoke spoken talk ask answer call
meet met run ran walk drive drove driven ride rode ridden fly flew flown swim swam swum fall fell fallen hold held break broke broken cut hurt hit lose lost win won begin began begun start stop finish end open close wear wore worn choose chose chosen forget forgot forgotten remember
teach taught learn study understand understood mean meant show shown grow grew grown draw drew drawn sing sang sung throw threw thrown catch caught build built become became seem try use help work play live stay wait move turn change happen
arrive visit travel return enter pass follow carry pick drop push pull wash clean cook bake order cook smell taste touch laugh cry smile kiss hug marry agree believe guess decide plan promise share join miss enjoy prefer care worry fix repair check
borrow lend rent save add count hide hid hidden steal stole stolen fight fought shut burn burnt feed fed lead led bite bit blow blew shake shook shine shone sink sank spill lock knock park book rain snow
gonna wanna gotta
good better best bad worse worst big small large long short tall high low old new young hot cold warm cool dry wet full empty hard soft easy difficult fast quick slow heavy light dark bright loud quiet clean dirty cheap expensive free busy ready
happy sad angry tired hungry thirsty sick ill well fine nice great beautiful pretty ugly cute kind funny boring interesting interested bored excited scared afraid nervous proud lonely strong weak safe dangerous important different similar special strange
right wrong true false real sure possible impossible simple whole half single married favorite favourite famous popular delicious sweet sour salty spicy fresh red blue green yellow black white brown pink orange grey gray
man men woman women boy girl child children kid baby people person friend boyfriend girlfriend husband wife mother father mom mum dad parent parents son daughter brother sister uncle aunt cousin grandma grandpa grandmother grandfather family neighbor neighbour boss teacher student doctor nurse driver customer guy guys
house room kitchen bathroom bedroom door window floor wall table chair bed key light school class office shop store market supermarket restaurant cafe hotel hospital bank station airport park beach sea river lake mountain city town village country street road bridge corner building place world garden
car bus train bike bicycle taxi plane boat ferry ticket trip way job work company meeting project money price dollar dollars bill card cash phone computer internet email message picture photo movie film music song game book story news word name number question idea problem thing things
food breakfast lunch dinner meal water coffee tea milk sugar juice beer wine bread rice noodle noodles soup meat beef pork chicken fish egg eggs cake fruit apple banana vegetable vegetables salad pizza ice cream cup glass bottle plate bowl spoon knife
head hair face eye eyes ear nose mouth tooth teeth hand hands arm leg foot feet body heart back stomach headache fever medicine
shirt dress shoe shoes hat coat bag umbrella clothes dog cat bird horse animal tree flower flowers sun moon star sky rain snow wind weather fire
english vietnamese language grammar test exam homework lesson
top bottom side front middle left kind sort part piece pair group team rest reason example chance luck fun joke surprise gift present party wedding
actually finally suddenly probably exactly completely especially quickly slowly
small latte medium
`);

/** Ordinary words that are somebody's name too: with a capital they are taken for one. */
const NAMES_TOO = set('will may mark march april june august bill rose grace joy hope rich frank sue pat art jack summer guy ray gray grey brown green white black young park king star sunny');

/** English words that are common Vietnamese ones typed without their marks: finding one says nothing about the language. */
const VI_TOO = set('do an to me no so on the can may hat hen long song sang tin van moi met cam ban ten con hang mai am la co le ho ai anh em a ok hai ha ong ba chi be bang tan ma thing thinh then than chance');

/** Common Vietnamese words typed without their marks that are no English word. */
const VI_PLAIN = set(
  'khong ko hok toi tui duoc dc nhe nha cua nhung vay biet minh nguoi muon thich roi lam gi oi voi hom nay anh em chi chieu trua sang dang da se nay kia day do cai nhu nhieu lam qua rat cung chua sao nao bao gio dau di an uong ngu nho thuong yeu ghet buon vui met doi khoc cuoi cam cho nen neu thi ma la va hay tai vi trong ngoai tren duoi mot hai ba bon nam sau bay tam chin muoi viet tieng choi mua ban tien tra noi nghe xem doc hoc truong nha xe troi mua nang dep xau tot',
);
const VI_MARKS = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹàáèéìíòóùúýãõ]/;
/** The shape of a Vietnamese syllable without its marks: a word like that which is in no list may be either. */
const VI_SHAPE = /^(ngh|ng|nh|gh|gi|kh|ph|th|tr|ch|qu|[bcdghklmnprstvx])?[aeiouy]{1,3}(ng|nh|ch|[cmnpt])?$/;

/** An everyday word, or a plain form of one (walks, walked, walking, bigger, Tom's is not). */
export function isOrdinary(word: string): boolean {
  const w = plain(word);
  if (WORDS.has(w)) return true;
  const stems = [w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ies$/, 'y'), w.replace(/ied$/, 'y'), w.replace(/d$/, ''), w.replace(/ed$/, ''), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/(.)\1(ed|ing|er|est)$/, '$1'), w.replace(/er$/, ''), w.replace(/r$/, ''), w.replace(/est$/, ''), w.replace(/ier$/, 'y'), w.replace(/iest$/, 'y'), w.replace(/ly$/, '')];
  return stems.some((s) => s.length > 1 && s !== w && WORDS.has(s));
}

/** Ordinary, and not written as a name: "Will" and "May" are, "Go" at the start of a sentence is not. */
export const tellsNobody = (word: string): boolean => isOrdinary(word) && !(/^\p{Lu}/u.test(word) && NAMES_TOO.has(plain(word)));

type Kind = 'en' | 'vi' | 'both' | 'unsure';
function kindOf(w: string): Kind {
  if (VI_MARKS.test(w)) return 'vi';
  const en = isOrdinary(w);
  const vi = VI_PLAIN.has(w) || VI_TOO.has(w);
  if (en && vi) return 'both';
  if (vi) return 'vi';
  return en || !VI_SHAPE.test(w) ? 'en' : 'unsure';
}
/** …word by word; Vietnamese words with their marks side by side are one thing said ("bánh mì"). */
function kindsIn(text: string): Kind[] {
  const ws = plain(text).split(' ').filter((w) => /[a-z\u00c0-\u1ef9]/.test(w));
  return ws.filter((w, i) => !(i && VI_MARKS.test(w) && VI_MARKS.test(ws[i - 1]))).map(kindOf);
}

/**
 * Whether a message is English enough to be judged as English. Words that are clearly English must outnumber those that are
 * Vietnamese or may be ("I love phở" is, "em yêu anh" and "toi co the di an" are not); a guess, leaning to "no".
 */
export function speaksEnglish(text: string): boolean {
  const all = kindsIn(text);
  const n = (k: Kind) => all.filter((x) => x === k).length;
  const rest = n('vi') + n('unsure');
  return n('en') > rest || (rest === 0 && all.length > 0);
}

/** The English words of a message; none in one that is not English. */
export const wordsIn = (text: string): number => (speaksEnglish(text) ? kindsIn(text).filter((k) => k !== 'vi').length : 0);
