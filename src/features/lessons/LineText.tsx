// The two lines of an example: the written English and how it is said. Where the lesson marks its joins by hand
// (LessonExample.tied) a ‿ runs under the letters that join and the same letters are coloured in the spoken line;
// elsewhere the decoder's groups are underlined, one colour per sound change.

import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { partsOf } from '../../components/bigSentenceParts';
import { PHENOMENON_INFO } from '../../core/phenomena';
import type { DecodeResult, Phenomenon } from '../../core/types';
import { tr } from '../../i18n';
import { JOIN_PHENOMENON, type JoinKind, type TiedPiece } from './ties';

type ColorStyle = CSSProperties & { '--c'?: string };
const colorOf = (p: Phenomenon | undefined): ColorStyle | undefined => (p ? { '--c': PHENOMENON_INFO[p]?.color } : undefined);

/** "Pick it up." with a ‿ from the k to the i, and from the t to the u. */
export function TiedText({ pieces }: { pieces: readonly TiedPiece[] }) {
  return pieces.map((p, i): ReactNode => {
    if (!p.join) return <Fragment key={i}>{p.text}</Fragment>;
    const space = p.text.indexOf(' ');
    return (
      <span key={i} className="lessons-tie" style={colorOf(JOIN_PHENOMENON[p.join])}>
        <i>{p.text.slice(0, space)}</i>
        {p.text.slice(space)}
        <svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true">
          <path d="M3 2 Q50 38 97 2" vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
    );
  });
}

/** "pi-ki-dup" with the letters that moved in colour. */
export function TiedSaid({ pieces }: { pieces: readonly TiedPiece[] }) {
  return pieces.map((p, i) =>
    p.join ? (
      <i key={i} className="lessons-said-c" style={colorOf(JOIN_PHENOMENON[p.join])}>
        {p.text}
      </i>
    ) : (
      <Fragment key={i}>{p.text}</Fragment>
    ),
  );
}

/** The written sentence, a line in the colour of the sound change under each group that changes. */
export function WrittenLine({ result }: { result: DecodeResult }) {
  const type = new Map(result.annotations.map((a) => [a.id, a.type]));
  return partsOf(result).map((p, i) => (
    <Fragment key={p.from}>
      {i > 0 && ' '}
      {p.spoken === null ? (
        p.words.join(' ')
      ) : (
        <span className="lessons-group" style={colorOf(type.get(p.annotationIds[0]))}>
          {p.words.join(' ')}
        </span>
      )}
    </Fragment>
  ));
}

/** A word that stays as written, the way the spoken line prints it: "Nice" → nice, but I and I'm keep their capital. */
const quiet = (w: string): string => (/^I(?![a-z])/.test(w) ? w : w.toLowerCase()).replace(/[.!?,;:]+$/, '');

/** How the whole sentence is said, the changed groups in their colour. */
export function SaidLine({ result }: { result: DecodeResult }) {
  const type = new Map(result.annotations.map((a) => [a.id, a.type]));
  return (
    <>
      <span className="sr-only">{tr('đọc là')} </span>
      {partsOf(result).map((p, i) => (
        <Fragment key={p.from}>
          {i > 0 && ' '}
          {p.spoken === null ? (
            p.words.map(quiet).join(' ')
          ) : (
            <span className="lessons-said-c" style={colorOf(type.get(p.annotationIds[0]))}>
              {p.spoken}
            </span>
          )}
        </Fragment>
      ))}
    </>
  );
}

/** What each colour of the big phrase stands for. */
export function JoinLegend({ kinds, types }: { kinds?: readonly JoinKind[]; types?: readonly Phenomenon[] }) {
  const JOIN_LABEL: Record<JoinKind, string> = { link: 'phụ âm nối sang từ sau', glide: 'chèn /w/ hoặc /y/ ở giữa', flap: 'T đọc gần như D' };
  const rows = kinds
    ? [...new Set(kinds)].map((k) => ({ key: k as string, label: JOIN_LABEL[k], style: colorOf(JOIN_PHENOMENON[k]) }))
    : [...new Set(types ?? [])].map((p) => ({ key: p as string, label: PHENOMENON_INFO[p]?.label ?? p, style: colorOf(p) }));
  if (rows.length === 0) return null;
  return (
    <ul className="lessons-legend">
      {rows.map((r) => (
        <li key={r.key} style={r.style}>
          {r.label}
        </li>
      ))}
    </ul>
  );
}
