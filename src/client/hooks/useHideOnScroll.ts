import { isKeepingPlace } from '../song/keepPlace.ts';
import { useEffect, useState } from 'react';

/**
 * Whether the song's toolbar is out of the way: hidden while the reader scrolls down into the
 * song, shown again on scrolling up or at the top. Scrolling alone (D158): a tap used to toggle
 * it too (D93), and moved the text under a finger pressing a line for its menu.
 */
export function useHideOnScroll(threshold = 8) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      // The page kept the reader's place as the text size changed (a settings panel may be
      // open on the toolbar): nobody scrolled.
      if (isKeepingPlace()) {
        last = y;
        return;
      }
      if (y < 40) {
        setHidden(false);
      } else if (y - last > threshold) {
        setHidden(true);
      } else if (last - y > threshold) {
        setHidden(false);
      }
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return { hidden };
}
