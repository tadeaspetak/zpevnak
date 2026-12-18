import { act, fireEvent, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import { putPlaylist, putSong, useCatalog } from '../../data/catalog.ts';
import { touchPlaylist } from '../../data/session.ts';
import type { PlaylistRecord, SongRecord } from '../../data/store.ts';
import { HomePage } from '../HomePage.tsx';

const INTRO = 'Zpěvňák: písničky s akordy pro společné hraní';
const INSTALL = 'Zpěvňák jako aplikace';

const song = {
  id: 1,
  title: 'Píseň',
  artist: null,
  status: 'verified',
  source: '{title: Píseň}',
  updatedAt: '2026-12-01T10:00:00.000Z',
} as SongRecord;
const playlist = (id: number, fields: Partial<PlaylistRecord> = {}) =>
  ({
    id,
    name: `Set ${id}`,
    visibility: 'public',
    role: null,
    ownerName: 'Někdo',
    listmateCount: null,
    songIds: [1],
    songKeys: {},
    updatedAt: `2026-12-0${id}T10:00:00.000Z`,
    ...fields,
  }) as PlaylistRecord;

/** A phone whose browser offers the home screen (D141). */
function phoneOfferingInstall() {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(pointer: coarse)',
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  act(() => {
    window.dispatchEvent(
      Object.assign(new Event('beforeinstallprompt'), {
        prompt: () => Promise.resolve(),
      }),
    );
  });
}

async function openHome(playlists: PlaylistRecord[] = []) {
  renderApp(<HomePage />);
  const catalog = renderHook(() => useCatalog()).result;
  await vi.waitFor(() => expect(catalog.current.loaded).toBe(true));
  act(() => {
    putSong(song);
    playlists.forEach((p) => putPlaylist(p.id, p));
  });
  await screen.findAllByText('Píseň');
}

describe('HomePage: a first visit', () => {
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => {})),
    );
  });
  afterEach(() => {
    act(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('tells a stranger what this is, before offering the home screen, one card at a time', async () => {
    phoneOfferingInstall();
    await openHome();
    expect(screen.getByText(INTRO)).toBeTruthy();
    expect(screen.queryByText(INSTALL)).toBeNull();
    expect(
      screen.getByRole('link', { name: 'Více o Zpěvňáku' }).getAttribute('href'),
    ).toBe('/about');

    fireEvent.click(screen.getByRole('button', { name: 'Skrýt' }));
    expect(screen.queryByText(INTRO)).toBeNull();
    expect(screen.getByText(INSTALL)).toBeTruthy();
    expect(localStorage.getItem('zpevnak.introHintHidden')).toBe('1');
  });

  it('stays hidden once closed', async () => {
    localStorage.setItem('zpevnak.introHintHidden', '1');
    await openHome();
    expect(screen.queryByText(INTRO)).toBeNull();
  });

  it('isn’t shown to someone signed in', async () => {
    localStorage.setItem(
      'zpevnak.me',
      JSON.stringify({
        id: 1,
        email: 'a@b.c',
        displayName: 'A',
        role: 'user',
        locale: 'cs',
        emailVerified: true,
      }),
    );
    await openHome();
    expect(screen.queryByText(INTRO)).toBeNull();
  });

  it('names playlists in words before any was played: the public ones, at most three', async () => {
    await openHome([1, 2, 3, 4].map((id) => playlist(id)));
    expect(screen.getByRole('heading', { name: 'Veřejné playlisty' })).toBeTruthy();
    expect(screen.getByText('Set 4')).toBeTruthy();
    expect(screen.queryByText('Set 1')).toBeNull();
  });

  it('shows the recent ones instead, once one was played', async () => {
    touchPlaylist(1);
    await openHome([1, 2].map((id) => playlist(id)));
    expect(screen.getByRole('heading', { name: 'Poslední playlisty' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Veřejné playlisty' })).toBeNull();
  });
});
