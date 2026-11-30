import { createEvent, fireEvent, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useSwipe } from '../useSwipe.ts';

const at = (clientX: number, clientY: number) => [{ clientX, clientY }];

/** A move as the browser sends it, cancelable, saying whether the page was held still. */
function move(clientX: number, clientY: number): boolean {
  const event = createEvent.touchMove(document.body, {
    touches: at(clientX, clientY),
    cancelable: true,
  });
  fireEvent(document.body, event);
  return event.defaultPrevented;
}

describe('useSwipe', () => {
  it('turns the song on a quick sideways swipe', () => {
    const onLeft = vi.fn();
    renderHook(() => useSwipe({ onLeft }));
    fireEvent.touchStart(document.body, { touches: at(300, 300) });
    fireEvent.touchEnd(document.body, { changedTouches: at(150, 310) });
    expect(onLeft).toHaveBeenCalledOnce();
  });

  it('holds the page still once a move reads as sideways, the drift up or down too (D154)', () => {
    renderHook(() => useSwipe({ onLeft: vi.fn() }));
    fireEvent.touchStart(document.body, { touches: at(300, 300) });
    expect(move(296, 301)).toBe(false);
    expect(move(280, 306)).toBe(true);
    expect(move(240, 330)).toBe(true);
  });

  it('lets a scroll scroll', () => {
    renderHook(() => useSwipe({ onLeft: vi.fn() }));
    fireEvent.touchStart(document.body, { touches: at(300, 300) });
    expect(move(303, 280)).toBe(false);
    expect(move(330, 200)).toBe(false);
  });

  it('leaves the page alone with nowhere to swipe to, or on a tab that scrolls sideways', () => {
    const { unmount } = renderHook(() => useSwipe({}));
    fireEvent.touchStart(document.body, { touches: at(300, 300) });
    expect(move(250, 302)).toBe(false);
    unmount();

    const tab = document.createElement('pre');
    tab.style.overflowX = 'auto';
    Object.defineProperties(tab, {
      scrollWidth: { value: 800 },
      clientWidth: { value: 300 },
    });
    document.body.append(tab);
    renderHook(() => useSwipe({ onLeft: vi.fn() }));
    fireEvent.touchStart(tab, { touches: at(300, 300) });
    expect(move(250, 302)).toBe(false);
    tab.remove();
  });
});
