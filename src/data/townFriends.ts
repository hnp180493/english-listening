// Close friends by canon (docs/marriage-plan.md §5 "Họ hàng và phe", §15: "Bạn thân theo canon … phải lập từ các tập
// truyện trước M2"). Family is core/town/drama.ts RELATIVES; this is the rest: who spends their evenings with whom, who
// confides in whom, who taught whom, as the residents' own lines and docs/city.md tell it. Read by core/town/gossip.ts:
// a friend of the learner's partner hears first, is glad first, and leans to their friend's side after a divorce.
//
// Strict on purpose: a coffee served once or a neighbour named once is not a friendship. Pairs only the club or the
// market brings together (Daniel–Kim, Daniel–Sam at the Thursday club) are left out. Every tie names its evidence:
// a line id (checked by townFriends.test.ts) or a section of docs/city.md.

export type TieKind = 'friend' | 'mentor' | 'ex';

export interface CanonTie {
  /** A place id (a town resident) or a Westbay person's id (core/town/cityPeople.ts). */
  a: string;
  b: string;
  /** 'friend' and 'mentor' take sides; 'ex' (Zoe and Max, a couple in their story) never does. */
  kind: TieKind;
  /** Where canon says so: a line id of the stories (data/stories, data/townStories.ts), or a doc section. */
  line?: string;
  doc?: string;
}

export const CANON_TIES: readonly CanonTie[] = [
  // ── in the town ──
  { a: 'friend', b: 'cafe', kind: 'friend', line: 'friend-7-10' }, // Mia: "And now I've got Emma, Leo, Grace... and you."
  { a: 'square', b: 'cafe', kind: 'friend', line: 'square-1-06' }, // Leo: "Tell her Leo sent you."
  { a: 'friend', b: 'square', kind: 'friend', line: 'friend-7-10' },
  { a: 'friend', b: 'home', kind: 'friend', line: 'friend-7-10' },
  { a: 'home', b: 'clinic', kind: 'mentor', doc: 'docs/city.md §11' }, // Grace minds Kim's front desk on Thursdays
  { a: 'home', b: 'shop', kind: 'friend', line: 'shop-6-08' }, // Ben's loaf for Grace
  { a: 'square', b: 'board', kind: 'friend', line: 'square-5-09' }, // the festival team; the Saturday market
  { a: 'board', b: 'home', kind: 'friend', doc: 'data/romance/drama/board.ts (Grace\'s shopping day)' },
  { a: 'cinema', b: 'phone', kind: 'ex', line: 'cinema-6-05' }, // Zoe and Max
  // ── a town resident and somebody of Westbay ──
  { a: 'board', b: 'marcus', kind: 'friend', doc: 'docs/city.md §7' }, // pen friends since they were nine
  { a: 'office', b: 'priya', kind: 'friend', doc: 'docs/city.md §7' }, // desk-mates in their first year
  { a: 'phone', b: 'dev', kind: 'friend', doc: 'docs/city.md §10' }, // six years online, never met
  { a: 'friend', b: 'jonah', kind: 'friend', doc: 'docs/city.md §3' }, // the old band
  { a: 'clinic', b: 'osei', kind: 'mentor', doc: 'docs/city.md §7' }, // the 3 a.m. call
  { a: 'home', b: 'bridget', kind: 'mentor', doc: 'docs/city.md §3' }, // trained under Grace in London
  { a: 'phone', b: 'jun', kind: 'mentor', doc: 'docs/city.md §7' }, // Max's first job
  { a: 'school', b: 'adeyemi', kind: 'mentor', doc: 'docs/city.md §7' }, // Daniel was his student
  { a: 'cafe', b: 'tess', kind: 'mentor', doc: 'docs/city.md §3' }, // a summer at Emma's café
];

/** The close friends of somebody (friends and mentors both ways; an ex never). */
export function closeFriendsOf(id: string): string[] {
  const out: string[] = [];
  for (const t of CANON_TIES) {
    if (t.kind === 'ex') continue;
    if (t.a === id && !out.includes(t.b)) out.push(t.b);
    else if (t.b === id && !out.includes(t.a)) out.push(t.a);
  }
  return out;
}

/** Whether two people are close friends by canon. */
export function areCloseFriends(x: string, y: string): boolean {
  return CANON_TIES.some((t) => t.kind !== 'ex' && ((t.a === x && t.b === y) || (t.a === y && t.b === x)));
}
