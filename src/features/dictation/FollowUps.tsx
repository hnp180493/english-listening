import type { MouseEvent } from 'react';
import { Mic, ScanText } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { isCustomId } from '../../core/dictation/custom';
import { hrefFor, navigate, type RouteId } from '../../core/nav';
import type { Sentence } from '../../core/types';

function go(e: MouseEvent<HTMLAnchorElement>, id: RouteId, params: Record<string, string>) {
  // plain click → in-app navigation; ctrl/cmd/middle click keeps the browser's default (new tab)
  if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(id, params);
}

/** After a wrong answer: the same sentence in another module (two links of a `.sess-links` row). */
export default function FollowUps({ sentence }: { sentence: Sentence }) {
  const shadowParams: Record<string, string> = isCustomId(sentence.id) ? { text: sentence.text } : { id: sentence.id };
  const decoderParams = { text: sentence.text };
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
