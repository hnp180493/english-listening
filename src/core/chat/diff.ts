// Which words of a fixed sentence are new (not in what the learner wrote): bolded where the fix is shown, so the eye
// goes to the change. Word-level LCS, case and punctuation ignored for the match. Pure.

export interface DiffPart {
  text: string;
  /** Not in the other sentence (added or changed). */
  changed: boolean;
}

const key = (w: string) =>
  w
    .replace(/[‘’ʼ`]/g, "'")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}']+/gu, '');

/** `to` split into runs of words, each marked changed when it has no partner in `from`. Spaces stay in the text. */
export function changedWords(from: string, to: string): DiffPart[] {
  const a = from.split(/\s+/).filter(Boolean).map(key);
  const words = to.split(/(\s+)/);
  const b = words.filter((w, i) => i % 2 === 0 && w !== '');
  const bk = b.map(key);
  const n = a.length;
  const m = bk.length;
  // LCS table (messages are short: at most a few dozen words)
  const t: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === bk[j] && a[i] !== '' ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const kept = new Set<number>();
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (a[i] === bk[j] && a[i] !== '') {
      kept.add(j);
      i++;
      j++;
    } else if (t[i + 1][j] >= t[i][j + 1]) i++;
    else j++;
  }
  const parts: DiffPart[] = [];
  let wi = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w === '') continue;
    const space = /^\s+$/.test(w);
    const changed = space ? false : !kept.has(wi) && key(w) !== '';
    if (!space) wi++;
    const last = parts[parts.length - 1];
    // a space between two changed words belongs to the changed run
    if (last && (last.changed === changed || (space && last.changed))) last.text += w;
    else parts.push({ text: w, changed });
  }
  // a changed run never ends in spaces (they move to the next part)
  const out: DiffPart[] = [];
  for (const p of parts) {
    const m2 = p.changed ? /^(.*?)(\s+)$/.exec(p.text) : null;
    if (m2) {
      out.push({ text: m2[1], changed: true });
      out.push({ text: m2[2], changed: false });
    } else out.push(p);
  }
  return out.filter((p) => p.text !== '').reduce<DiffPart[]>((acc, p) => {
    const last = acc[acc.length - 1];
    if (last && last.changed === p.changed) last.text += p.text;
    else acc.push({ ...p });
    return acc;
  }, []);
}
