// What a learner typed against the sentence they heard. A letter slip is forgiven, another word is not (./realWords).

import { alignBy, type AlignResult } from './alignBy';
import { isSlip } from './realWords';

export type { AlignKind, AlignOp, AlignOptions, AlignResult } from './alignBy';

export const align = (target: string | readonly string[], answer: string | readonly string[]): AlignResult => alignBy(isSlip, target, answer);
