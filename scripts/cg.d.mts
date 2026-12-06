export declare const MAX_W: number;
export declare const MAX_H: number;
export declare function registryIds(source?: string): string[];
export declare function cgIdOf(file: string, ids: readonly string[]): string | null;
export declare function webpSize(buf: Uint8Array): { w: number; h: number } | null;
