import { act, fireEvent, renderHook, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import { routes } from '#shared/urls.ts';
import { ShareModal } from '../../components/ShareModal.tsx';
import { putPlaylist, putSong, useCatalog } from '../../data/catalog.ts';
import type { PlaylistRecord, SongRecord } from '../../data/store.ts';
import { PlaylistQrPage, SongQrPage } from '../QrPage.tsx';

const song = {
  id: 3,
  title: 'Lala',
  artist: 'Někdo',
  status: 'verified',
  source: '{title: Lala}\n{artist: Někdo}\nla la',
  updatedAt: '2026-11-30T10:00:00.000Z',
} as SongRecord;
const playlist = {
  id: 7,
  name: 'Vánoce',
  isPublic: true,
  role: 'owner',
  songIds: [3],
  songKeys: {},
  updatedAt: '2026-11-30T10:00:00.000Z',
} as unknown as PlaylistRecord;

/** The app's own routes for these paths, a playlist's positions among them. */
function open(path: string) {
  renderApp(
    <Routes>
      <Route path={routes.songQr} element={<SongQrPage />} />
      <Route path={routes.playlistQr} element={<PlaylistQrPage />} />
      <Route path={routes.playlistSong} element={<p>a song in the playlist</p>} />
    </Routes>,
    { path },
  );
}

async function withCatalog() {
  const catalog = renderHook(() => useCatalog()).result;
  await vi.waitFor(() => expect(catalog.current.loaded).toBe(true));
  act(() => {
    putSong(song);
    putPlaylist(playlist.id, playlist);
  });
}

describe('the QR code of a song or a playlist (D155)', () => {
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

  it('shows a song’s view link as a code, with what it opens and its address', async () => {
    open('/song/3-lala/qr');
    await withCatalog();
    expect(await screen.findByRole('heading', { name: 'Lala' })).toBeTruthy();
    expect(screen.getByText('Někdo')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'QR kód: Lala' })).toBeTruthy();
    expect(screen.getByText(`${window.location.origin}/song/3-lala-nekdo`)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Zpět: Lala' }).getAttribute('href')).toBe(
      '/song/3-lala-nekdo',
    );
  });

  it('shows a playlist’s, “qr” taken for no position in it, and prints', async () => {
    const print = vi.fn();
    vi.stubGlobal('print', print);
    open('/playlist/7-vanoce/qr');
    await withCatalog();
    expect(await screen.findByRole('img', { name: 'QR kód: Vánoce' })).toBeTruthy();
    expect(screen.queryByText('a song in the playlist')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Vytisknout' }));
    expect(print).toHaveBeenCalledOnce();
  });

  it('is in the playlist’s sharing dialog too, a tap away from its own page', async () => {
    renderApp(<ShareModal playlist={playlist} opened onClose={() => {}} />);
    const link = await screen.findByRole('link', { name: /QR kód na celou stránku/ });
    expect(link.getAttribute('href')).toBe('/playlist/7-vanoce/qr');
    expect(screen.getByRole('img', { name: 'QR kód: Vánoce' })).toBeTruthy();
  });
});
