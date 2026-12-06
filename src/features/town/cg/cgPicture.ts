// Where an event CG's picture is (data/cg.ts, docs/portraits/cg.md): next to the page (public/cg, the portable build's
// cg/ folder), listed in ./cgFiles by scripts/cg.mjs. A CG not in the list has no picture yet.

import { CG_FILES } from './cgFiles';

export interface CgFile {
  /** A hash of the file: a new picture is fetched again. */
  readonly v: string;
  /** Its size in px. */
  readonly w: number;
  readonly h: number;
}

const CG_DIR = 'cg/';

/** The picture's URL, or null when it is not drawn yet. */
export function cgSrc(id: string, files: Readonly<Record<string, CgFile>> = CG_FILES): string | null {
  const f = Object.hasOwn(files, id) ? files[id] : undefined;
  return f ? `${CG_DIR}${id}.webp?v=${f.v}` : null;
}
