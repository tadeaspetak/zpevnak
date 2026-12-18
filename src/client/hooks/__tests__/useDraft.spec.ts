import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useDraft } from '../useDraft.ts';

/** The draft's text as kept on the device. */
const stored = (key: string) => {
  const raw = localStorage.getItem(`zpevnak.draft:${key}`);
  return raw === null ? null : (JSON.parse(raw) as { text: string }).text;
};

describe('useDraft', () => {
  afterEach(() => localStorage.clear());

  it('starts from the original, with nothing to keep', () => {
    const { result } = renderHook(() => useDraft('new', 'template'));
    expect(result.current).toMatchObject({
      source: 'template',
      dirty: false,
      restored: false,
    });
  });

  it('keeps what is typed on the device, and brings it back on the next visit', () => {
    const first = renderHook(() => useDraft('edit:7', 'saved'));
    act(() => first.result.current.setSource('la la'));
    expect(first.result.current).toMatchObject({
      source: 'la la',
      dirty: true,
      restored: false,
    });
    expect(stored('edit:7')).toBe('la la');
    first.unmount();

    const again = renderHook(() => useDraft('edit:7', 'saved'));
    expect(again.result.current).toMatchObject({
      source: 'la la',
      dirty: true,
      restored: true,
    });
  });

  it('forgets the draft once it is cleared', () => {
    const { result } = renderHook(() => useDraft('new', 'template'));
    act(() => result.current.setSource('la la'));
    act(() => result.current.clear());
    expect(result.current).toMatchObject({ source: 'template', dirty: false });
    expect(stored('new')).toBeNull();
  });

  it('forgets the draft when it is typed back to the original', () => {
    const { result } = renderHook(() => useDraft('new', 'template'));
    act(() => result.current.setSource('la la'));
    act(() => result.current.setSource('template'));
    expect(result.current.dirty).toBe(false);
    expect(stored('new')).toBeNull();
  });

  it('ignores a draft that matches what was saved since', () => {
    localStorage.setItem('zpevnak.draft:edit:7', 'saved');
    const { result } = renderHook(() => useDraft('edit:7', 'saved'));
    expect(result.current).toMatchObject({ dirty: false, restored: false });
  });

  it('keeps one draft per song', () => {
    const one = renderHook(() => useDraft('review:1', 'saved'));
    act(() => one.result.current.setSource('la la'));
    const two = renderHook(() => useDraft('review:2', 'saved'));
    act(() => two.result.current.setSource('lo lo'));
    expect([stored('review:1'), stored('review:2')]).toEqual(['la la', 'lo lo']);
  });

  // D183: a draft is saved against the version it was started from.
  describe('the version it was started from', () => {
    it('is the base a save is checked against, even once the song has moved on', () => {
      const first = renderHook(() => useDraft('edit:7', 'saved', 'v1'));
      act(() => first.result.current.setSource('la la'));
      first.unmount();

      const later = renderHook(() => useDraft('edit:7', 'saved again', 'v2'));
      expect(later.result.current).toMatchObject({
        base: 'v1',
        stale: true,
        restored: true,
      });
      // Kept knowingly: saved against the newer song from now on.
      act(() => later.result.current.keep());
      expect(later.result.current).toMatchObject({
        base: 'v2',
        stale: false,
        source: 'la la',
      });
    });

    it('is the page’s own for a draft started on this version (no false alarm)', () => {
      const { result } = renderHook(() => useDraft('edit:7', 'saved', 'v1'));
      act(() => result.current.setSource('la la'));
      expect(result.current).toMatchObject({ base: 'v1', stale: false });
    });

    it('is unknown for a draft from before drafts kept it: saved as the page has it', () => {
      localStorage.setItem('zpevnak.draft:edit:7', 'la la');
      const { result } = renderHook(() => useDraft('edit:7', 'saved', 'v2'));
      expect(result.current).toMatchObject({ source: 'la la', base: 'v2', stale: false });
    });
  });

  it('puts a discarded draft back when asked (D87)', () => {
    const { result } = renderHook(() => useDraft('edit:7', 'saved', 'v1'));
    act(() => result.current.setSource('la la'));
    let undo = () => {};
    act(() => {
      undo = result.current.discard();
    });
    expect(result.current.dirty).toBe(false);
    expect(stored('edit:7')).toBeNull();
    act(() => undo());
    expect(result.current).toMatchObject({ source: 'la la', base: 'v1' });
    expect(stored('edit:7')).toBe('la la');
  });
});
