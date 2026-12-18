import { useEffect, useState } from 'react';

/** How long typing pauses before a search runs (D179): short, so results still feel live. */
export const SEARCH_SETTLE_MS = 150;

/**
 * A search box's text once typing pauses (D179): the box shows every key at once, the results
 * follow when the typing stops, so a fast typist's keys don't each search and redraw the list.
 * An emptied box is settled at once: clearing doesn't wait.
 */
export function useSettledQuery(typed: string, wait = SEARCH_SETTLE_MS): string {
  const [settled, setSettled] = useState(typed);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(typed), wait);
    return () => clearTimeout(timer);
  }, [typed, wait]);
  return typed.trim() === '' ? typed : settled;
}
