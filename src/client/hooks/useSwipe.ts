import { useEffect } from 'react';

/** How far a finger moves before the gesture is read as a swipe or a scroll. */
const DECIDE_PX = 10;

/** Whether the touch lands on something of its own that scrolls sideways (a wide tab). */
function inSidewaysScroller(target: EventTarget | null): boolean {
  for (let el = target instanceof Element ? target : null; el; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth && getComputedStyle(el).overflowX !== 'visible') {
      return true;
    }
  }
  return false;
}

/**
 * Calls back on a clear horizontal swipe anywhere on the page. A swipe that is mostly
 * vertical is a scroll, and one starting at the screen edge is the system's back gesture.
 * Once a move reads as sideways, the page holds still for the rest of it: a swipe always
 * drifts a little up or down, and the song shouldn't follow (D154).
 */
export function useSwipe(handlers: { onLeft?: () => void; onRight?: () => void }) {
  const { onLeft, onRight } = handlers;
  useEffect(() => {
    // Nowhere to swipe to (a song on its own): the page is left alone.
    if (!onLeft && !onRight) {
      return;
    }
    let start: { x: number; y: number; t: number } | null = null;
    let sideways: boolean | null = null;
    const onStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      sideways = null;
      if (!touch || e.touches.length > 1) {
        start = null;
        return;
      }
      const edge = 24;
      start =
        touch.clientX < edge ||
        touch.clientX > window.innerWidth - edge ||
        inSidewaysScroller(e.target)
          ? null
          : { x: touch.clientX, y: touch.clientY, t: Date.now() };
    };
    const onMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!start || !touch || e.touches.length > 1) {
        return;
      }
      if (sideways === null) {
        const dx = Math.abs(touch.clientX - start.x);
        const dy = Math.abs(touch.clientY - start.y);
        if (Math.max(dx, dy) < DECIDE_PX) {
          return;
        }
        sideways = dx > dy;
      }
      if (sideways && e.cancelable) {
        e.preventDefault();
      }
    };
    const onEnd = (e: TouchEvent) => {
      const touch = e.changedTouches[0];
      if (!start || !touch) {
        return;
      }
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const quick = Date.now() - start.t < 600;
      start = null;
      if (!quick || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) {
        return;
      }
      if (dx < 0) {
        onLeft?.();
      } else {
        onRight?.();
      }
    };
    window.addEventListener('touchstart', onStart, { passive: true });
    // Not passive: holding the page still is the point.
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
    };
  }, [onLeft, onRight]);
}
