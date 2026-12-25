export interface CompactManifestJson {
  version?: unknown;
  styleVersion?: unknown;
  generatedAt?: unknown;
  src: Record<string, number>;
  k: string;
  d: number[];
  eng?: string[];
}
export declare function compactAudioManifest(manifest: { version?: unknown; styleVersion?: unknown; generatedAt?: unknown; clips: Record<string, unknown> }): CompactManifestJson;
