import { act, fireEvent, renderHook, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import { routes } from '#shared/urls.ts';
import { putPlaylist, useCatalog } from '../../data/catalog.ts';
import type { PlaylistRecord } from '../../data/store.ts';
import { PlaylistPage } from '../PlaylistPage.tsx';

const playlist = (name: string) =>
  ({
    id: 7,
    name,
    visibility: 'unlisted',
    role: null,
    ownerName: 'Někdo',
    listmateCount: null,
    songIds: [],
    songKeys: {},
    updatedAt: '2026-12-04T10:00:00.000Z',
  }) as unknown as PlaylistRecord;

let bodies: string[];

/** The name the page asked the server to give the copy. */
const askedName = () => bodies.map((b) => /"name":"([^"]*)"/.exec(b)?.[1]).find(Boolean);

async function open(name: string) {
  renderApp(
    <Routes>
      <Route path={routes.playlist} element={<PlaylistPage />} />
    </Routes>,
    { path: '/playlist/7' },
  );
  const catalog = renderHook(() => useCatalog()).result;
  await vi.waitFor(() => expect(catalog.current.loaded).toBe(true));
  act(() => putPlaylist(7, playlist(name)));
}

describe('PlaylistPage: duplicating (D159)', () => {
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
    // Signed in, confirmed: the last known answer, while the server's is on its way.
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
    bodies = [];
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string, init?: RequestInit) => {
        if (String(url).includes('playlists.duplicate')) {
          bodies.push(String(init?.body ?? ''));
        }
        return new Promise<Response>(() => {});
      }),
    );
  });
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('makes a copy of someone else’s playlist, named as one in the reader’s language', async () => {
    await open('Trh');
    fireEvent.click(await screen.findByRole('button', { name: 'Duplikovat' }));
    await vi.waitFor(() => expect(askedName()).toBe('Trh (kopie)'));
  });

  it('shortens a long name to fit, the copy still saying it is one', async () => {
    await open('x'.repeat(98));
    fireEvent.click(await screen.findByRole('button', { name: 'Duplikovat' }));
    await vi.waitFor(() => expect(askedName()).toBe(`${'x'.repeat(92)} (kopie)`));
  });
});
