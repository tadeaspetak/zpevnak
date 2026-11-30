import { fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import type { PlaylistRecord } from '../../data/store.ts';
import { ShareModal } from '../ShareModal.tsx';

const playlist = (fields: Partial<PlaylistRecord>) =>
  ({
    id: 7,
    name: 'Trh',
    visibility: 'private',
    role: 'owner',
    ownerName: 'Já',
    listmateCount: 0,
    songIds: [],
    songKeys: {},
    updatedAt: '2026-11-30T10:00:00.000Z',
    ...fields,
  }) as PlaylistRecord;

let fetched: { url: string; body: string }[];

/** What the dialog asked the server to make the playlist. */
const asked = () =>
  fetched
    .filter((f) => f.url.includes('playlists.setVisibility'))
    .map((f) => /"visibility":"(\w+)"/.exec(f.body)?.[1]);

describe('ShareModal: who a playlist is for (D156)', () => {
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
    fetched = [];
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string, init?: RequestInit) => {
        fetched.push({ url: String(url), body: String(init?.body ?? '') });
        return new Promise<Response>(() => {});
      }),
    );
  });
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('makes a private playlist public unlisted, a gig’s set rather than one for everyone', async () => {
    renderApp(<ShareModal playlist={playlist({})} opened onClose={() => {}} />);
    expect(screen.queryByRole('checkbox', { name: /Ukázat mezi veřejnými/ })).toBeNull();
    fireEvent.click(screen.getByText('Veřejný', { exact: true }));
    await vi.waitFor(() => expect(asked()).toEqual(['unlisted']));
  });

  it('lists a public one when ticked, and takes it off the lists again', async () => {
    const { unmount } = renderApp(
      <ShareModal
        playlist={playlist({ visibility: 'unlisted' })}
        opened
        onClose={() => {}}
      />,
    );
    const listed = screen.getByRole('checkbox', { name: /Ukázat mezi veřejnými/ });
    expect(listed).toHaveProperty('checked', false);
    fireEvent.click(listed);
    await vi.waitFor(() => expect(asked()).toEqual(['public']));
    unmount();

    renderApp(
      <ShareModal
        playlist={playlist({ visibility: 'public' })}
        opened
        onClose={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: /Ukázat mezi veřejnými/ }));
    await vi.waitFor(() => expect(asked()).toEqual(['public', 'unlisted']));
  });

  it('shows its people whether it’s listed, the owner’s to change', () => {
    renderApp(
      <ShareModal
        playlist={playlist({ visibility: 'public', role: 'collaborator' })}
        opened
        onClose={() => {}}
      />,
    );
    const listed = screen.getByRole('checkbox', { name: /Ukázat mezi veřejnými/ });
    expect(listed).toHaveProperty('checked', true);
    expect(listed).toHaveProperty('disabled', true);
  });
});
