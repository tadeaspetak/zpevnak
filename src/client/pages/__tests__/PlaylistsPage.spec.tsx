import { screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import { PlaylistsPage } from '../PlaylistsPage.tsx';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('PlaylistsPage', () => {
  it('shows a loader, not "no playlists", before the catalog has arrived', async () => {
    localStorage.setItem('zpevnak.locale', 'cs');
    // The server never answers: the catalog is still on its way.
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => {})),
    );
    renderApp(<PlaylistsPage />, { path: '/playlists' });
    expect(await screen.findByRole('status', { name: 'Načítám…' })).toBeTruthy();
    expect(screen.queryByText('Zatím žádné playlisty.')).toBeNull();
  });
});

describe('PlaylistsPage: making one needs a confirmed email, and says so', () => {
  const signedIn = (emailVerified: boolean) =>
    localStorage.setItem(
      'zpevnak.me',
      JSON.stringify({
        id: 1,
        email: 'a@b.c',
        displayName: 'A',
        role: 'user',
        locale: 'cs',
        emailVerified,
      }),
    );
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => {})),
    );
  });
  afterEach(() => localStorage.clear());

  it('tells an unconfirmed account why there is no "Nový playlist", and resends the link', async () => {
    signedIn(false);
    renderApp(<PlaylistsPage />, { path: '/playlists' });
    expect(await screen.findByText(/až potvrdíš e-mail/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Poslat e-mail znovu' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Nový playlist' })).toBeNull();
  });

  it('gives a confirmed one the button, and no alert', async () => {
    signedIn(true);
    renderApp(<PlaylistsPage />, { path: '/playlists' });
    expect(await screen.findByRole('button', { name: 'Nový playlist' })).toBeTruthy();
    expect(screen.queryByText(/až potvrdíš e-mail/)).toBeNull();
  });
});
