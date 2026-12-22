// What the partner and the learner's children SAY during a "Thân mật" act (features/town/affection/AffectionWheel.tsx,
// docs/town.md §15). Draft approved by the owner (2026-12-14, "làm thoại đi"). One line is picked per act, never the
// one said last. Each line is spoken in the speaker's own Gemini voice (core/town/affectionLines.ts clips).
// `stage`: 'bound' = engaged or married only (kiss), 'married' = married only (lift); no line for a separated partner
// (core/town/affection.ts declineOf steps back on every act).

export type AffectionStage = 'any' | 'bound' | 'married';

export interface AffectionLine {
  id: string;
  en: string;
  vi: string;
  stage: AffectionStage;
}

export type PartnerAffectionAct = 'hug' | 'cheek' | 'kiss' | 'hands' | 'lean' | 'lift' | 'five';
export type KidAffectionAct = 'hug' | 'carry' | 'pat' | 'five' | 'toss';

const partner = (act: PartnerAffectionAct, rows: [string, string, AffectionStage?][]): AffectionLine[] =>
  rows.map(([en, vi, stage], i) => ({ id: `aff-${act}-${i + 1}`, en, vi, stage: stage ?? 'any' }));

const decline = (why: string, rows: [string, string][]): AffectionLine[] => rows.map(([en, vi], i) => ({ id: `aff-no-${why}-${i + 1}`, en, vi, stage: 'any' }));

const kid = (act: KidAffectionAct, rows: [string, string][]): AffectionLine[] =>
  rows.map(([en, vi], i) => ({ id: `aff-kid-${act}-${i + 1}`, en, vi, stage: 'any' }));

/** The partner's lines per act. */
export const AFFECTION_PARTNER_LINES: Record<PartnerAffectionAct, readonly AffectionLine[]> = {
  hug: partner('hug', [
    ["C'mon, come here.", 'Lại đây nào.'],
    ['I missed that. Just for a sec.', 'Mình nhớ cái này. Chỉ một chút thôi.'],
    ['Hey you. Been wanting to do this all day.', 'Này. Cả ngày mình muốn làm vậy đấy.'],
    ["Mm... you're warm. Don't let go yet.", 'Ấm quá. Đừng buông vội.'],
  ]),
  cheek: partner('cheek', [
    ["That's for luck.", 'Lấy may nha.'],
    ["Don't blush. ...Okay, you're blushing.", 'Đừng đỏ mặt. ...Thôi, đỏ rồi kìa.'],
    ["Just a little one. Don't make it weird.", 'Chỉ một cái thôi, đừng làm quá nhé.'],
    ['There. Now you owe me one.', 'Xong rồi. Giờ bạn nợ mình một cái.'],
  ]),
  kiss: partner('kiss', [
    ['Hi, my love.', 'Chào người thương.', 'bound'],
    ["I'll never get tired of that.", 'Mình không bao giờ chán chuyện này đâu.', 'bound'],
    ["Come here... I've missed you since morning.", 'Lại đây... từ sáng mình đã nhớ bạn.', 'bound'],
    ['Still my favourite part of the day.', 'Vẫn là phần mình thích nhất trong ngày.', 'married'],
  ]),
  hands: partner('hands', [
    ["Let's walk like this for a bit.", 'Đi như vậy một lúc đi.'],
    ['Your hand fits in mine. Funny, that.', 'Tay bạn vừa khít tay mình. Lạ thật.'],
    ["Don't let go. I'm not letting go either.", 'Đừng buông nha. Mình cũng không buông đâu.'],
  ]),
  lean: partner('lean', [
    ["Just five minutes, okay? I'm tired.", 'Năm phút thôi nhé. Mình mệt quá.'],
    ['This is nice. Quiet is nice.', 'Dễ chịu ghê. Yên tĩnh cũng hay.'],
    ["Your shoulder's a good spot.", 'Vai bạn chỗ dựa tốt đấy.'],
  ]),
  lift: partner('lift', [
    ["Whoa! Put me down... actually, don't.", 'Ối! Thả mình xuống... thôi, đừng.', 'married'],
    ["Ha! You're still strong, huh.", 'Ha! Bạn vẫn khỏe ghê.', 'married'],
    ["Okay, okay, I'm not heavy at all, right?", 'Được rồi, mình đâu có nặng, đúng không?', 'married'],
  ]),
  five: partner('five', [
    ['High five! Nice work today.', 'Đập tay! Hôm nay làm tốt lắm.'],
    ['Yes! We got it.', 'Được rồi!'],
    ['Ha, you missed. Try again.', 'Ha, hụt rồi. Thử lại đi.'],
  ]),
};

/**
 * What the partner says stepping back from an act, by why (core/town/affection.ts DeclineWhy). It used to be a
 * Vietnamese line in the toast only: nothing was heard (owner 2026-12-16: "sao không có clips nào vậy? … tao còn không
 * hiểu chuyện gì xảy ra"). They fit any act, a hug or a held hand.
 */
export const AFFECTION_DECLINE_LINES: Record<'apart' | 'filing' | 'quarrel' | 'cold' | 'cool' | 'distance', readonly AffectionLine[]> = {
  apart: decline('apart', [["We're living apart. Please don't.", 'Mình đang ở riêng mà. Đừng thế.']]),
  filing: decline('filing', [["The papers are in. Don't make this any harder.", 'Giấy tờ nộp rồi. Đừng làm mọi chuyện khó hơn.']]),
  quarrel: decline('quarrel', [
    ["Not yet. We still have to talk, you know.", 'Chưa được. Mình còn chuyện phải nói với nhau đấy.'],
    ["You can't just make it go away like that.", 'Đâu thể cứ vậy là xong chuyện được.'],
  ]),
  cold: decline('cold', [
    ["Not now. I'm still mad at you.", 'Không phải lúc này. Mình còn giận bạn.'],
    ["Don't. I'm not over it yet.", 'Đừng. Mình vẫn chưa nguôi đâu.'],
  ]),
  cool: decline('cool', [
    ["You've hardly noticed me lately.", 'Dạo này bạn có để ý gì tới mình đâu.'],
    ['Oh, so now you remember me?', 'Ồ, giờ mới nhớ tới mình à?'],
  ]),
  distance: decline('distance', [
    ['I need a few days to think.', 'Cho mình vài ngày để nghĩ đã.'],
    ['Give me a little space, okay?', 'Cho mình ở một mình chút nhé?'],
  ]),
};

/** The learner's children's lines per act (a baby says nothing: no line). */
export const AFFECTION_KID_LINES: Record<KidAffectionAct, readonly AffectionLine[]> = {
  hug: kid('hug', [
    ['Hug! Hug!', 'Ôm! Ôm!'],
    ['Love you!', 'Con thương nhiều lắm!'],
    ["You're the best.", 'Nhất trên đời luôn!'],
  ]),
  carry: kid('carry', [
    ['Up! Up!', 'Lên! Lên!'],
    ['Higher! Higher!', 'Cao hơn nữa!'],
  ]),
  pat: kid('pat', [
    ['Mm... that is nice.', 'Ừm... thích ghê.'],
    ['Again, again!', 'Nữa, nữa!'],
  ]),
  five: kid('five', [
    ['High five!', 'Đập tay!'],
    ['Yay!', 'Yay!'],
  ]),
  toss: kid('toss', [
    ['Whee! Again!', 'Vèo! Nữa!'],
    ['Ha ha, do it again!', 'Ha ha, làm lại đi!'],
  ]),
};
