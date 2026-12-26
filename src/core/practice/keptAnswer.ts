// A checked answer left for "Nói nhại câu này" / "Giải mã câu này" (core/back.ts): coming back shows it again as it was,
// not an empty line to write a second time. One answer, in memory only, for the next time a page draws that line.

let kept: { key: string; value: unknown } | null = null;

export function keepAnswer(key: string, value: unknown): void {
  kept = { key, value };
}

/** The answer kept for this line, for the first draw of its screen (state initialisers). It stays until `dropAnswer`. */
export function keptAnswer<T>(key: string): T | null {
  return kept?.key === key ? (kept.value as T) : null;
}

/** Once the page is on screen the answer is its own again: "Làm lại", or the same line later, starts empty. */
export function dropAnswer(): void {
  kept = null;
}

/** A press that leaves the page, not one that opens another tab. */
export function leavesPage(e: { button: number; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }): boolean {
  return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
}
