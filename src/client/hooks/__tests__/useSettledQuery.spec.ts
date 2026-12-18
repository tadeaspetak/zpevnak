import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SEARCH_SETTLE_MS, useSettledQuery } from '../useSettledQuery.ts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('useSettledQuery (D179)', () => {
  it('follows the typing once it pauses, not at every key', () => {
    const { result, rerender } = renderHook(({ typed }) => useSettledQuery(typed), {
      initialProps: { typed: 'k' },
    });
    rerender({ typed: 'ko' });
    rerender({ typed: 'koč' });
    expect(result.current).toBe('k');
    act(() => vi.advanceTimersByTime(SEARCH_SETTLE_MS - 1));
    expect(result.current).toBe('k');
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe('koč');
  });

  it('settles an emptied box at once', () => {
    const { result, rerender } = renderHook(({ typed }) => useSettledQuery(typed), {
      initialProps: { typed: 'kočky' },
    });
    rerender({ typed: '' });
    expect(result.current).toBe('');
  });
});
