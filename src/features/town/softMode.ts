// The 3D town on a machine without a graphics card (core/town/soft3d.ts): what the page shows now.

import { useState, useSyncExternalStore } from 'react';
import { getSoft3d, stageModeFor, subscribeSoft3d, type SoftPlace, type StageMode } from '../../core/town/soft3d';
import { wantsFlat, wantsSoft, webglSupport } from './three/webgl';

export function useSoft3d() {
  return useSyncExternalStore(subscribeSoft3d, getSoft3d, getSoft3d);
}

/** What the town's page shows on this browser now (follows "Vẫn thử vẽ 3D" and its way back). */
export function useStageMode(): StageMode {
  const soft = useSoft3d();
  const [asked] = useState(() => ({ flat: wantsFlat(), soft: wantsSoft() }));
  return stageModeFor(webglSupport(), soft.on, asked.flat, asked.soft);
}

/** The place whose first seconds the stage checks: only where a software renderer draws (else null). */
export function softCheckFor(mode: StageMode, place: SoftPlace): SoftPlace | null {
  return mode === 'stage' && webglSupport() === 'software' ? place : null;
}

