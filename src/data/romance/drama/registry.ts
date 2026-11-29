// Westbay's registry office (docs/marriage-plan.md §6): where the learner files for a divorce. Mrs Penrose, the
// registrar, is new to the city (a browser voice, no clip: docs/marriage-plan.md §9); she stands in the office district
// (features/town/jobs/jobCast.ts). Filing costs DIVORCE_FEE xu and waits FILING_DAYS days (core/town/life), which can
// be withdrawn in the partner's scenes of those days. What she says is numbers and days: the -teen / -ty and
// three / thirty a careless ear mixes up.

import type { DramaLine, DramaScene } from '../../../core/town/dramaTypes';

const L = (n: number, who: DramaLine['who'], en: string, vi: string): DramaLine => ({ id: `drc-penrose-file-${n}`, who, en, vi });
const id = (n: number) => `drc-penrose-file-${n}`;

/** The registry office's fee for a divorce (xu): docs/marriage-plan.md §11. */
export const DIVORCE_FEE = 500;

export const REGISTRY_FILE: DramaScene = {
  id: 'penrose-file',
  title: 'Phòng hộ tịch Westbay',
  scene: 'Một văn phòng nhỏ ở khu văn phòng. Bà Penrose đẩy cặp kính lên, kéo ra một xấp giấy xanh.',
  lines: [
    L(1, 'clerk', "Good morning. You'll want the blue forms, I expect.", 'Chào buổi sáng. Chắc bạn cần mấy tờ giấy xanh.'),
    L(2, 'clerk', 'Two forms, signed at the bottom, and the fee paid today.', 'Hai tờ, ký ở cuối, và nộp phí ngay hôm nay.'),
    L(3, 'clerk', 'It comes into effect in three days, not thirty. People always ask.', 'Ba ngày sau là có hiệu lực, không phải ba mươi. Ai cũng hỏi câu đó.'),
    L(4, 'clerk', 'Until then you can still withdraw it. Plenty of people do.', 'Trước đó bạn vẫn rút đơn được. Nhiều người rút lắm.'),
    L(5, 'you', 'Thank you. I understand.', 'Cảm ơn bà. Tôi hiểu rồi.'),
  ],
  blocks: [
    { kind: 'say', lines: [id(1), id(2), id(3), id(4)] },
    { kind: 'question', about: id(3), q: 'Bao lâu thì đơn có hiệu lực?', options: [{ id: '3', vi: 'Ba ngày' }, { id: '13', vi: 'Mười ba ngày' }, { id: '30', vi: 'Ba mươi ngày' }], answer: '3', hit: 'registry-days' },
    { kind: 'question', about: id(2), q: 'Cần mấy tờ đơn?', options: [{ id: '2', vi: 'Hai tờ' }, { id: '3', vi: 'Ba tờ' }, { id: '1', vi: 'Một tờ' }], answer: '2', hit: 'registry-forms' },
    { kind: 'say', lines: [id(5)] },
  ],
};
