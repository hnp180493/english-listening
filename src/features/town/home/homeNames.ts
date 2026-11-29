// The names of the things in the learner's house for the panel (the children's beds and the wedding photo are not
// store items: data/townHome.ts).

import { homeItem } from '../../../data/townHome';
import { tl, tr } from '../../../i18n';
import { KID_BED_IDS, WEDDING_PHOTO } from './homeArrange';

export function pieceName(id: string): string {
  const k = KID_BED_IDS.indexOf(id);
  if (k >= 0) return tl`Giường con ${k + 1}`;
  if (id === WEDDING_PHOTO) return tr('Ảnh cưới');
  return homeItem(id)?.name ?? id;
}
