// The way back from a page opened out of another one's work ("Nói nhại câu này" under a video, "Giải mã câu này" under a
// checked sentence): the address carries `back=<route?params>`, and the page's ✕ or back link goes there.

import { tl, tr } from '../i18n';
import { hrefFor, parseHash, ROUTES, type Route, type RouteId } from './nav';

export interface BackLink extends Route {
  href: string;
  /** "Quay lại video", already in the interface's language. */
  label: string;
}

/** A `back` value names a page of the app or nothing: any other text is ignored. */
function parseBack(value: string | undefined): Route | null {
  if (!value || !ROUTES.some((r) => r.id === value.split('?')[0])) return null;
  const { id, params } = parseHash(value);
  delete params.back;
  return { id, params };
}

export function backLink(params: Record<string, string>): BackLink | null {
  const to = parseBack(params.back);
  if (!to) return null;
  const label = to.id === 'media' ? tr('Quay lại video') : tl`Quay lại ${tr(ROUTES.find((r) => r.id === to.id)?.label ?? '')}`;
  return { ...to, href: hrefFor(to.id, to.params), label };
}

/**
 * The `back` of a link from the page `here` to `target`. A page that was itself opened out of another one hands that one
 * on (video → Giải mã câu → Nói nhại goes back to the video), and no page leads back to itself.
 */
export function backParam(target: RouteId, here: Route): string | undefined {
  const { back, ...params } = here.params;
  const to = parseBack(back) ?? { id: here.id, params };
  return to.id === target ? undefined : hrefFor(to.id, to.params).slice(2);
}
