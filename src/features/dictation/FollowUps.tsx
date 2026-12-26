import type { MouseEvent } from 'react';
import { Mic, ScanText } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { isCustomId } from '../../core/dictation/custom';
import { backParam } from '../../core/back';
import { hrefFor, navigate, useRoute, type RouteId } from '../../core/nav';
import { leavesPage } from '../../core/practice/keptAnswer';
import type { Sentence } from '../../core/types';

/** After a wrong answer: the same sentence in another module (two links of a `.sess-links` row). */
export default function FollowUps({ sentence, onLeave }: { sentence: Sentence; onLeave?: () => void }) {
  const here = useRoute(); // Chép chính tả, Ôn tập, Thử thách tuần or the town: both pages lead back to it
  const shadowParams = { ...(isCustomId(sentence.id) ? { text: sentence.text } : { id: sentence.id }), back: backParam('shadowing', here) };
  const decoderParams = { text: sentence.text, back: backParam('decoder', here) };
  const go = (e: MouseEvent<HTMLAnchorElement>, id: RouteId, params: Record<string, string | undefined>) => {
    // plain click → in-app navigation; ctrl/cmd/middle click keeps the browser's default (new tab)
    if (!leavesPage(e)) return;
    e.preventDefault();
    onLeave?.();
    navigate(id, params);
  };
  return (
    <>
      <a className="link-btn" href={hrefFor('shadowing', shadowParams)} onClick={(e) => go(e, 'shadowing', shadowParams)}>
        <Icon icon={Mic} size={18} />
        Nói nhại câu này
      </a>
      <a className="link-btn" href={hrefFor('decoder', decoderParams)} onClick={(e) => go(e, 'decoder', decoderParams)}>
        <Icon icon={ScanText} size={18} />
        Giải mã câu này
      </a>
    </>
  );
}
