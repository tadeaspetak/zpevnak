import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/**
 * A page reached by a link starts at its top: the router keeps the window's scroll, so „O
 * Zpěvňáku“ opened from far down a page opened as far down. Not on the browser's back and
 * forward (POP), which mean to return, nor for a link to a part of a page (`#schvaleni`), which
 * the page scrolls to itself.
 */
export function useNewPageAtTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  useLayoutEffect(() => {
    if (navigationType !== 'POP' && !hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, navigationType]);
}
