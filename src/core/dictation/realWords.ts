// One letter off is a slip of the finger ("tomorow"), unless it makes another English word: "went" typed for "want" is the
// word the learner heard, and calling it right hid the very thing the app is there to show (2026-12-26).
//
// The list is of common words that have a common neighbour one letter away; rarer ones are left out on purpose, where the
// slip is the likelier story ("wand" for "want" is caught by normalize.isEndingSwap). No list is ever whole: a word that is
// not here is forgiven, as before. Pages that do not check typing must not load it (entryGraph.test).

import { isTypo } from './normalize';

const WORDS = new Set(
  `
    able aboard ache acid acre across act acts after again age aged ages ahead aid aimed aims air alike alive all alley
    ally alone along aloud alter aluminium aluminum amid among amount ample and angel anger angle ankle anti ants any
    apart apple apply arch are area arise arm arms army arose around arrived arrives art ash aside ask asked asker asleep
    ate attach attack aunt awake award aware away baby back backing bad badge badly bag bags bail bait bake baked baker
    bakers bakery baking bald ball ballet ballot ban band bands bang bank banking bar bare bark barking barn base bash
    basic basil basin bass bat batch bath baths batter battery battle bay beach beaches bead beak beam bean beans bear
    beard bears beast beat beating beats became become bed beds bee beef been beeping beer bees began begin begun being
    believed believes bell belly below belt bench benches bend bent berry berth best bet better bid bids bike bill bills
    bind bins bird birds birth bit bite bits bitter black blade blame blank blast blaze blazer bleed blend bless blew
    blink bliss block blocked blocking blood bloody bloom blow blown blue board boast boasts boat boats body boil boiled
    boiler bold bolt bomb bond bone boned bony book booked booking books boom boost boot booth boots bore bored boring
    born borrow boss bot both bother bottle bough bought bound bounds bow bowl bowls boy boys braid brain brand brass
    brave braver bread breads break breath breathe breaths bribe brick bride bridge brief bright bring bringing brings
    brisk broad broke broken brook broom broth brother brought brown brush bucks budge budget bugs build built bulb bulk
    bull bullet bully bump bumped bumper bumps bumpy bunch bunches bunk buns buried burn burned burning burnt burst bury
    burying bus buses bush busier bust busy but butter buy buying buys cab cable cables cafe cage cake cakes calf call
    called caller calling calls calm calmer came camp camps campus can candle cane canoe cans cap cape car card cards care
    cared cares carried carries carrot carry carrying cars cart carve case cash cast castle cat catch catches catching
    cats cattle caught cause cave cease ceiling cell cellar cent center chain chair chairs champ chance chances change
    changed changes changing chap charge charged charger chargers charges charging charm charming chart chase chat cheap
    cheat check cheek cheer chef chess chest chet chew chewy chief child chili chilli chills chilly chimp chin chip chips
    choir choke choose chop chord chores chorus chose chosen circled circles city clap clapping claps clash class classes
    claw clay clean cleaned cleaner cleaning clear cleared clever click cling clips cloak clock clone close closed closer
    closes closet closing cloth clothe cloud clouds cloudy clown club clue coach coal coarse coast coat coats cod code
    coil coiling coin coke cold colds collar colon color colors colour colours comb come comes comet complain complains
    complaint complaints concept concert cone content context cook cooked cooking cooks cool cooling cop cope copied
    copies copy cord core cork corn cost costs cot couch cough could count counted counter country counts county course
    court cover covers cow cozy crab crack craft crane crash crates cream creams creep creepy crew cried cries crime
    crisis crisp crisps crispy crooked crop crops cross crossed crosses crow crowd crown crude crush crust crying cube cue
    cups cure curious curl curry curve cut cute cuts cutting dad dairy daisy damp dance dancer dare dared dark dash data
    date dated dates dating daughter dawn days dead deaf deal dealt dear dears debt decay decent decided decides deck deed
    deep deer defend delay deliver delivery dense dent deny depend deserved deserves desk devil dial dice did die died
    dies diet dim dime diner dinner dinners dirt dirty disc dish dishes disk ditch dive diver dock docks dodge dodgy does
    dogs doing doll dollar dome done doom door dose dough down doze dozen dozer draft drag drain drank draw drawn draws
    dread dream dress dressed drew drift drill drink dripping drips drive driven driver drivers drives drooping drop
    dropping drops drought drove drown drowning drug drum drunk dual duck ducks due duke dull dumb dump dust dying each
    ear early earn earned ears ease east easy eat eating eats edge edit eight eighth eighty either elder else email end
    ending ends enter error estate even event ever every evil exist exit expect expert eyes face faces facing fact facts
    fade fail failed fails faint fainted fair fairs fairy fake fall falling falls fame far fare fares farm farmer farther
    fast faster fat fate father favor favorite favour favourite fear feast feather fed fee feed feeding feeds feel feeling
    feels fees feet fell fella fellow felt ferry fever few fewer fifth fifty fight figured figures file filed files fill
    filled film filmed films filter find finding finds fine fined finger finished finishes fire fired firm first fish
    fished fishy fist fit fits fitter fitting five fixed fixes flag flame flap flapping flash flask flat flavor flesh flew
    flight flip float flock flood floor flour flow flower flown flush flying foam fog fold folded folder folders folding
    folds folk folks follow fond food fool foot for forgave forget forgive forgiven forgives forgot fork forks form formal
    former forms fort forth forty fought foul found four fourth frame freak free freed fresh fridge fries fright frog from
    front frost frown frowning froze frozen fudge fuel full fully fund funny fur furious further fuse fuss fussy gain game
    games gang gap gas gasp gate gates gave gaze gear gender gene genre gentle gentleman gentlemen gently germ getting
    ghost giant gift ginger give given gives giving glad glare glass glasses glaze globe glove gloves glow glue goal goat
    god goes going gold golf gone good goose got gotten gown grab grabs grace grade grain grams grand grant grape graph
    grass grassy grave gravy gray great green greet grew grey grief grill grin grind grip groan gross ground grow grown
    grows guess guessed guesses guest guilt guilty gulf gulp guys had hailed hair hairs half hall halt ham hand handed
    handle handled hands hang hanging hangs harbor harbour hard hardest harm harsh harvest has hash hat hate hated hates
    hats haunt have having head heading heads heal healed health healthy heap hear heard hearing hears heart heat heater
    heats heel height held hell hello help helped helper hen her herb herbs here hero hers hey hid hidden hide hides
    hiding high hike hiking hill hills hint hip hire hired his hissing hit hitch hobby hold holders holding holds hole
    hollow holy home honest honestly honesty honey hood hook hop hope hopping horn horse hose host hot hour hours house
    how howl hug huge humor hums hung hunger hunt hunter hurried hurries hurry hurt hut ice idea ideal ideas inch ink
    inner intend intent into invent invest issue issues itch itchy item its jail jams jars jean jeans jelly jobs jogged
    join joint joke joker jokes jolly judge juice juicy jump jumper junk jury just keen keep keeping kettles kick kicked
    kid kids kill kilo kin kind kinds king kiss kit kite knee knew knight knot know known knows lab lace lad ladder lady
    laid lake lamb lame lamp lamps land landed lane lap laps lasagna lasagne laser last lasted lasts late later laughter
    launch law lawn lawyer lay layer lays lazy lead leader leaf leak leaking lean leaning leap learn learned learning
    lease leash least leather leave leaves leaving led ledge left legs lend lending lens less let letter letting level
    lever lick lid lie lied lies life lift lifted lifts light lighten lighter lights like liked likes lime line lined
    linen lines linger link links lip lips list listed listen listened listener lists lit litter live lived liver lives
    living load loaf loan loaves lobby local lock locked locker locking locks lodge loft log logged lonely long longer
    look looked looking looks loop loose lord lorry lose loses losing lost lot lots loud love loved lovely loves loving
    low lowest loyal luck lucky lump lumps lunch lunches lung lying mad madder made maid mail main major make makes making
    male mall man manage managed manager mango many maps march mark marked market marking marks married marry marrying
    mask mass massage master match matches matching mate math maths matter may mayor meal meals mean meaning means meant
    meat medal medals meet melt men mental menu menus mercy merry mess message messaged messages messy met metal mic mice
    middle might mighty mild mile miles milk milky mill mind minding minds mine miner mini minor mint minus miss missed
    misses missing mist mister mixed mock mode model modem moist money monkey month months mood moon more most moth mother
    mount mouse mouth mouths move moved movers moves movie movies moving much muddle mums mush must myth nail nailed nails
    name named names nap near nearly neat neck need needs neighbor neighbors neighbour neighbours neither nerve nest net
    never new next nice nicer niece night nights nine nods noise noisy none noodle noon nope norm normal north nose noses
    nosy not note noted notes noticed notices noun now numb nurse nursed nurses nuts officers offices often oil old older
    olive once one ones onion onto open opens orange order organise organiser organizer other ought ounce our ours
    ourselves oven over owed owes owing owl owls own owned owner owns pace pacing pack packed packs paddle page pages paid
    pain paint painted painter painting pair pairs pal palace pale palm pan pants park parked parking parks parrot part
    partly parts party pass passed past pasta paste pat patch path patrol pause paused pay paying pays peace peach peak
    pear pearl peas peek peel peer pen pens pet petal petrol phase phone phoned phones phrase pick picked pickle picks pie
    piece pile pill pills pilot pin pinch pine pink pinning pins pipe pitch pity place placed places plain plan planet
    planned planner planning plans plant planted planting plants plate plates play played player playing plays please plot
    plug plum plus pocket pockets poem poet point poison poke polar pole police policy polite pond pony poodle pool poor
    poppy pops pork port porter pose post posted poster pot pots pound pour powder power practice practiced practicing
    practise practised practising praise pray prayer prefer present press pressed presses prevent price priced prices
    pride prime prince print printed printer printing prison prize prizes probe projector promised promises proof properly
    property protector prove proven puddle pull pulls pump punch puppy pure purse push pushed pushy puts putting queen
    queer quest quiet quit quite quiz quote race racing rack radio rage raid rail rain rained raining rains rainy raise
    raised ran rang range rank rap rapid rare rash rat rate rates rather ratio rattle rave raw ray reach react read reader
    reading reads ready real realise realize reason recent recorded recorder red redo refer regard relieved rely remind
    reminded reminder remote remove rent renting replay reply report resent reset resort rest resting reward rewind
    rewrite rewrote rice rich ridden riddle ride rider rides ridge riding right ring ringing rings rink rinse ripe ripped
    rise risks risky river road roads roar roast robe robot robs rock rocket rockets rode rods role roll roof room rooms
    root roots rope ropes rose roses roster rotten rough round rounds row rows royal rubs rude rug ruin ruined ruins rule
    ruler rules rumor run rung runs rush rushed rust rusty sack sad saddle sadly safe safely safer safety said sail
    sailing sailor saint sake sale salmon salon salt salty same sample sand sang sank sash sat save saved saves saving say
    saying says scale scam scan scanner scare scared scares scarf scarves scary scene scent scope score scratched
    scratches scream screams screw sea seal sealed season seat seated seats see seed seeds seek seem seems seen sees self
    sell selling sells send sending sends senior sense sensor sent serve set settled settles seven shade shake shaken
    shakes shaking shaky shall shallow shame shape shaped share shared sharing shark sharp she shed sheep sheer sheet
    shelf shell shift shine shiny ship shirt shock shoe shoes shone shook shoot shooting shoots shop shopping shops shore
    short shorten shorter shot shots shout shouting shouts show showed shower shown shows shut shuts sick side sigh sight
    sign silk simple sin sing singer singing sings sink sip sir sister sit site sits sitting sixth sixty size skate ski
    skill skip skipped skirt skull slang slap slave sleep sleeping sleeps sleepy slept slice slices slide slides slight
    slim slip slipped slips slope slow slowed slower slowest slows small smalls smart smash smell smelled smelling smells
    smelly smile smiled smiles smiley smiling smoke snack snail snake snap sneak sneaking sneaky sniff snore snow soaking
    soap sock socket socks sofa soft soften soil solar sold solid some son song songs soon sore sorries sorrow sorry sort
    soul sound sounds soup sour south space spanner spare spark speak speaking speaks spears speed speeds spell spelled
    spelling spells spend spent spice spicy spike spill spilled spin spit split spoil spoke spoken spoon sports spot spots
    sprain spray spring sprint stable stack staff stage stain stairs stake stall stand star stare stared staring stars
    start started starting starts starving state statue status stay stayed staying stays steak steal steam steel steep
    steer stem step steps stick sticks sticky stiff still sting stir stitch stock stole stone stony stood stool stop
    stopping stops store stores stories storm storms story stove strain strange stranger streak stream strike strikes
    string strip stripe stroke strokes strong struck strung stuck stuff stung style such suit suits sun sung sunny supper
    sure surprised surprises swallow swam swap swear sweat sweaty sweep sweeping sweet swept swim swing swinging swipe
    swish switch sword swung table tables tablet tablets tail tailor tails take taken takes taking tale talk talked
    talking talks tall taller tango tank tap tape taped tapped task taste tasted taster tastes taught tax taxi tea teach
    team teams tear tears teas tease teen teeth tell telling tells telly ten tend tender tense tent tenth term terms
    terrible terribly terror test testing tests text texting texts than thank thanks that the theater them theme then
    there these they thick thief thin thing things think thinks thirst thirsty thirty this thorough those though thought
    thread threat three threw throat through throw thrown throws tick tickle tide tidy tie tier tiger tight tiles till
    timber time timed timer times tin tiny tip tipped tips tire tired tires tissue tissues toast toaster toes token told
    tone too took tool tooth top tore torn toss touch touched touches touchy tough tour tours towel tower town towns trace
    track trade trail train trained training trains trap trash tray treat treats treaty tree trees trend tribe trick
    tricks tricky tried tries trip trips truce truck true trunk trust try trying tube tuna tune turn turned turning twin
    twins type typed tyre tyres union untie until upper ups use used user uses using vague valley value vase vast vegan
    verb verbs very vest vet vocal vote voted votes wage wait waited waiter waiting waits wake wakes waking walk walked
    walking walks wall wallet walls wander want wanted wanting wants war warm warmer warming warn warned warning was wash
    washed waste wasted watch watched watcher watches watching water wave waved waves waving way ways weak wear wearing
    wears weather wedge weed week weigh weighs weight well went were west wet whale what wheel when whenever where
    wherever while white whites who whole whom whose wicked wide widow width wife wifi wild will win wind window winds
    windy wine wing wings wink winner winners winning wins winter winters wipe wire wires wise wish wished wishes witch
    with withdraw withdrawn woke woken wolf woman women won wonder woods wool word words work worked worker works world
    worlds worms worn worried worries worry worse worst worth worthy would wound wrap write writer writers writes writing
    wrote yard yeah year years yeast yell yellow yes you your yours yourselves youth zero zone
`
    .trim()
    .split(/\s+/),
);

/** Said the same, or nearly: the ear was right and the spelling was not. Both ways round. */
const SAME_SOUND = new Set(
  (
    'than/then for/four meet/meat cent/sent cent/scent scent/sent cell/sell night/knight new/knew not/knot week/weak heel/heal ' +
    'steel/steal rap/wrap hole/whole role/roll base/bass read/red wear/ware warn/worn course/coarse forth/fourth peer/pier ' +
    'peak/peek pray/prey dear/deer heard/herd our/hour ours/hours poor/pour born/borne board/bored bored/board dual/duel ' +
    'been/bean seam/seem groan/grown hall/haul idle/idol chilly/chilli affect/effect medal/metal ' +
    'find/fined chord/cord minor/miner hoarse/horse whine/wine marry/merry vary/very lead/led ' +
    // spelled wrong far more often than heard wrong
    'lose/loose breath/breathe cloth/clothe ' +
    // British and American
    'color/colour colors/colours favor/favour favorite/favourite neighbor/neighbour neighbors/neighbours harbor/harbour gray/grey ' +
    'realise/realize organiser/organizer organise/organize practice/practise practiced/practised practicing/practising tire/tyre ' +
    'tires/tyres aluminum/aluminium lasagna/lasagne disc/disk humor/humour rumor/rumour flavor/flavour flavors/flavours mom/mum moms/mums ' +
    'cozy/cosy story/storey stories/storeys'
  )
    .split(' ')
    .flatMap((p) => [p, p.split('/').reverse().join('/')]),
);

/** Two letters changed places: "form" for "from", "quite" for "quiet". Fingers do that, ears do not. */
const swapped = (a: string, b: string): boolean => a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 2;

/** A consonant written once for twice, or twice for once: "diner" for "dinner", "later" for "latter". */
function doubled(a: string, b: string): boolean {
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  return long.length === short.length + 1 && [...long].some((c, i) => c === long[i - 1] && !/[aeiou]/.test(c) && long.slice(0, i) + long.slice(i + 1) === short);
}

/** "waiting" for "waitin'": the same word. "thing" for "thin" is not. */
const droppedG = (target: string, answer: string): boolean => answer === target + 'g' && target.endsWith('in') && !WORDS.has(target);

/** `answer` is a word of its own, heard for `target`. Only for two words one letter apart (normalize.isTypo). */
export function isOtherWord(target: string, answer: string): boolean {
  if (!WORDS.has(answer) || SAME_SOUND.has(`${target}/${answer}`)) return false;
  if (target.replaceAll("'", '') === answer.replaceAll("'", '')) return false; // "phones" for "phone's"
  return !swapped(target, answer) && !doubled(target, answer) && !droppedG(target, answer);
}

/** What the learner TYPED is a small misspelling of `target`: normalize.isTypo, but never another word. */
export const isSlip = (target: string, answer: string): boolean => isTypo(target, answer, false, isOtherWord);
