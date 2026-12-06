// Written by scripts/cg.mjs (npm run cg): the event CGs drawn so far (public/cg/<id>.webp, docs/portraits/cg.md), each
// with a hash of the file (a new picture is fetched again) and its size in px. Not edited by hand.

import type { CgFile } from './cgPicture';

export const CG_FILES: Readonly<Record<string, CgFile>> = {};
