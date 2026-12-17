export declare const SHEET_LAYOUT: readonly string[];
export declare const HARD_LAYOUT: readonly string[];
export declare const RESIDENTS: Readonly<Record<string, string>>;
export declare const CITY_PEOPLE: readonly string[];
export declare const OUTFITS: readonly string[];
export type ParsedName = { id: string; kind: 'auto' | 'grid'; sheet?: number; outfit?: string; front?: true; hard?: true } | { id: string; kind: 'cell'; mood: string; outfit?: string; front?: true; hard?: true };
export declare function canvasPlan(rows: { side: number; front: number }, outfits?: Partial<Record<string, { side?: boolean; front?: boolean }>>, hard?: boolean): { files: { outfit: string | null; front: boolean; hard?: true; row0: number; rows: number }[]; rows: number };
export declare function parseName(file: string): ParsedName | null;
export declare function panelSpans(gap: readonly boolean[]): [number, number][] | null;
type Pixels = ArrayLike<number> & { [i: number]: number };
export interface FaceMeasure {
  top: number;
  cx: number;
  w: number;
}
export declare function measureFace(px: Pixels, stride: number, x0: number, y0: number, size: number, bg: readonly number[]): FaceMeasure | null;
export declare function alignCells(metrics: readonly (FaceMeasure | null)[], size: number, perSheet?: number): { k: number; dx: number; dy: number }[];
export declare function matchScale(px: Pixels, stride: number, a: readonly [number, number], b: readonly [number, number], size: number, anchor: { cx: number; top: number }): number;
export declare function shiftBackground(px: Pixels, stride: number, x0: number, y0: number, size: number, from: readonly number[], to: readonly number[], near?: number): void;
export declare function openBrowser(): Promise<{ run(expression: string): Promise<unknown>; close(): Promise<void> }>;
