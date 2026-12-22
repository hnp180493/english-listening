/** The `unit` route param of #/media (a transcript line index, e.g. from "Mở video" in Ôn tập), else undefined. */
export function parseUnitParam(raw: unknown): number | undefined {
  if (typeof raw !== 'string' || !/^\d{1,6}$/.test(raw)) return undefined;
  return Number(raw);
}
