import { useEffect, useLayoutEffect, useRef } from 'react';

/**
 * The "Xem thêm" at the foot of a long list, which also loads the next rows by itself when it scrolls into view
 * (owner, 2026-12-09: "xem thêm không thấy đáy? sao không làm auto loading"). The button stays: it works where the
 * browser has no IntersectionObserver and from the keyboard. `count` = rows shown now: the watch starts again after
 * each load, so a page too short to push the button out of view keeps loading until it does.
 */
export default function LoadMore({ onMore, count, className }: { onMore: () => void; count: number; className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const more = useRef(onMore);
  useLayoutEffect(() => {
    more.current = onMore;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          more.current();
        }
      },
      { rootMargin: '0px 0px 320px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [count]);
  return (
    <button ref={ref} type="button" className={'btn btn-ghost list-more' + (className ? ' ' + className : '')} onClick={() => more.current()}>
      Xem thêm
    </button>
  );
}
