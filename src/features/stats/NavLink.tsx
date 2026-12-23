import type { MouseEvent, ReactNode } from 'react';
import { hrefFor, navigate, type RouteId } from '../../core/nav';

/** Real link (middle-click and "open in new tab" work) that navigates in the app on a plain click. */
export default function NavLink({
  to,
  params,
  className,
  ariaLabel,
  children,
}: {
  to: RouteId;
  params?: Record<string, string | number | undefined>;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to, params);
  };
  return (
    <a href={hrefFor(to, params)} className={className} aria-label={ariaLabel} onClick={onClick}>
      {children}
    </a>
  );
}
