import { useEffect } from 'react';

/**
 * Keeps the screen on while mounted: nobody should have to tap a phone awake mid-song (D26).
 * Browsers let go of the lock on their own: when the page is hidden, and on a phone also while
 * it stays in sight (a system sheet, a power setting). Each time it goes, it's taken again;
 * a request refused before the page was touched (iOS) is tried again on the next touch.
 */
export function useWakeLock() {
  useEffect(() => {
    if (!('wakeLock' in navigator)) {
      return;
    }
    let lock: WakeLockSentinel | null = null;
    let active = true;
    let requesting = false;

    const acquire = async () => {
      if (!active || requesting || lock || document.visibilityState !== 'visible') {
        return;
      }
      requesting = true;
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (!active) {
          await sentinel.release();
          return;
        }
        lock = sentinel;
        sentinel.addEventListener('release', () => {
          lock = null;
          // Dropped while still in sight: take it again. Hidden, `visibilitychange` will.
          void acquire();
        });
      } catch {
        // Refused (battery saver, not yet touched): the next touch or return tries again.
      } finally {
        requesting = false;
      }
    };

    const onVisible = () => void acquire();
    const onTouch = () => void acquire();
    void acquire();
    document.addEventListener('visibilitychange', onVisible);
    document.addEventListener('pointerdown', onTouch);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisible);
      document.removeEventListener('pointerdown', onTouch);
      const held = lock;
      lock = null;
      void held?.release().catch(() => undefined);
    };
  }, []);
}
