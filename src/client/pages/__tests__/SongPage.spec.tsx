import { act, fireEvent, renderHook } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from '#shared/urls.ts';
import { renderApp } from '#tests/client/render.tsx';
import { putSong, useCatalog } from '../../data/catalog.ts';
import type { SongRecord } from '../../data/store.ts';
import { SongPage } from '../SongPage.tsx';

const song = {
  id: 5,
  title: 'Lala',
  artist: null,
  status: 'verified',
  source: '{title: Lala}\n\n{start_of_verse}\nla la [D]la\n{end_of_verse}',
  updatedAt: '2026-12-04T10:00:00.000Z',
} as SongRecord;

describe('SongPage: the bars follow scrolling alone (D158)', () => {
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => {})),
    );
  });
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('keeps the toolbar where it is on a tap on the song, so nothing moves under a finger', async () => {
    const { container } = renderApp(
      <Routes>
        <Route path={routes.song} element={<SongPage />} />
      </Routes>,
      { path: '/song/5-lala' },
    );
    const catalog = renderHook(() => useCatalog()).result;
    await vi.waitFor(() => expect(catalog.current.loaded).toBe(true));
    act(() => putSong(song));
    // The line as shown, not its copy laid out out of sight to measure columns.
    const shown = () =>
      [...container.querySelectorAll<HTMLElement>('[data-place]')].find(
        (el) => !el.closest('[inert]'),
      );
    await vi.waitFor(() => expect(shown()).toBeTruthy());
    const line = shown() as HTMLElement;
    fireEvent.click(line);
    expect(container.querySelector('header[data-hidden]')).toBeNull();
  });
});
