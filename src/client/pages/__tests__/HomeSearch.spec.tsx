import { act, fireEvent, renderHook, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import { dropSong, putSong, useCatalog } from '../../data/catalog.ts';
import type { SongRecord } from '../../data/store.ts';
import { HomePage } from '../HomePage.tsx';

const song = {
  id: 1,
  title: 'Kočky',
  artist: null,
  status: 'verified',
  source: '{title: Kočky}\nla la [D]la',
  updatedAt: '2026-12-01T10:00:00.000Z',
} as SongRecord;

async function openHome({ withSong }: { withSong: boolean }) {
  renderApp(
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/song/:ref" element={<p>the song</p>} />
    </Routes>,
  );
  const catalog = renderHook(() => useCatalog()).result;
  await vi.waitFor(() => expect(catalog.current.loaded).toBe(true));
  if (withSong) {
    act(() => putSong(song));
  }
  return screen.getByRole('searchbox', { name: 'Hledat' });
}

describe('HomePage: searching (D179)', () => {
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
    // The first sync never answers: the catalog is what the test puts in it.
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => {})),
    );
  });
  afterEach(() => {
    // The catalog outlives a test: the next one starts without the song.
    act(() => dropSong(song.id));
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('opens the first result for what is typed, when Enter comes before the results', async () => {
    const box = await openHome({ withSong: true });
    fireEvent.change(box, { target: { value: 'kočky' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(await screen.findByText('the song')).toBeTruthy();
  });

  it('shows what is typed at once, and the results once typing pauses', async () => {
    const box = await openHome({ withSong: true });
    fireEvent.change(box, { target: { value: 'koč' } });
    expect(box).toHaveProperty('value', 'koč');
    expect(await screen.findByRole('link', { name: /Kočky/ })).toBeTruthy();
  });

  it('says the songs are still coming, not that none was found, on a first visit', async () => {
    const box = await openHome({ withSong: false });
    fireEvent.change(box, { target: { value: 'kočky' } });
    expect(await screen.findByRole('status')).toHaveProperty(
      'textContent',
      'Stahuju písničky…',
    );
    expect(screen.queryByText(/jsme nic nenašli/)).toBeNull();
  });

  it('says nothing was found once there are songs to look in', async () => {
    const box = await openHome({ withSong: true });
    fireEvent.change(box, { target: { value: 'lolo' } });
    expect(await screen.findByText('Pro „lolo“ jsme nic nenašli.')).toBeTruthy();
  });
});
