import type { Chunk } from '../../core/types';
import { tr } from '../../i18n';

/** The short gloss of a meaning: its first sentence ("Sẽ, định (làm gì)."), so a row never ends in a clipped "…". */
function gloss(meaning: string): string {
  return meaning.split(/(?<=[.!?])\s|\s—\s/)[0] ?? meaning;
}

/** A phrase in a row: written → how it sounds, and the start of its meaning. */
export default function PhraseText({ chunk }: { chunk: Chunk }) {
  return (
    <span className="list-row-body">
      <span className="drill-row-text" lang="en">
        {chunk.written}
        {chunk.spoken !== chunk.written && (
          <>
            <span className="respell-sep" aria-hidden="true">
              →
            </span>
            <span className="sr-only">, đọc là </span>
            <span className="respell">{chunk.spoken}</span>
          </>
        )}
      </span>
      {chunk.meaning && (
        <span className="drill-row-gloss" title={chunk.meaning}>
          {gloss(tr(chunk.meaning))}
        </span>
      )}
    </span>
  );
}
