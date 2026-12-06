// An event CG in its scene (data/cg.ts, docs/portraits/cg.md): mounted by the scene player (romance/StoryChat) when
// the CG's line comes, it records the CG seen (the "Kỷ niệm" album opens it) and, when its picture is drawn, shows it
// the panel's width above that line, fading in; a tap opens it big. Without the picture it shows nothing: the scene
// plays as it always did.

import { useEffect, useRef, useState } from 'react';
import type { CgInfo } from '../../../data/cg';
import { markCgSeen } from '../../../core/town/cgStore';
import { cgSrc } from './cgPicture';
import CgViewer from './CgViewer';
import { tl } from '../../../i18n';
import './cg.css';

export default function CgInScene({ cg }: { cg: CgInfo }) {
  const ref = useRef<HTMLLIElement>(null);
  const [broken, setBroken] = useState(false);
  const [big, setBig] = useState(false);
  const src = cgSrc(cg.id);
  useEffect(() => {
    markCgSeen(cg.id);
  }, [cg.id]);
  // the picture in view as it comes (the line under it follows: the scene player keeps the last line in view)
  useEffect(() => {
    if (src) ref.current?.scrollIntoView({ block: 'center' });
  }, [src]);
  if (!src || broken) return null;
  return (
    <li ref={ref} className="town-cg-scene">
      <button type="button" className="town-cg-shot" onClick={() => setBig(true)} aria-label={tl`Xem lớn: ${cg.title}`} title={tl`Xem lớn: ${cg.title}`}>
        <img src={src} alt={cg.title} decoding="async" onError={() => setBroken(true)} />
      </button>
      {big && <CgViewer src={src} title={cg.title} onClose={() => setBig(false)} />}
    </li>
  );
}
