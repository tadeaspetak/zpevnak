import 'fake-indexeddb/auto';
import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { putPlaylist, useCatalog } from '../catalog.ts';
import { loadStored, storeAll, type PlaylistRecord } from '../store.ts';

const playlist = (id: number, fields: Partial<PlaylistRecord> = {}) =>
  ({
    id,
    name: `List ${id}`,
    visibility: 'private',
    role: 'owner',
    ownerName: 'Ola',
    listmateCount: 0,
    songIds: [1],
    songKeys: {},
    updatedAt: '2026-11-10T10:00:00.000Z',
    ...fields,
  }) as PlaylistRecord;

describe('the catalog loading from the device', () => {
  it('keeps a playlist put before the device’s copy was in, and that copy too', async () => {
    // The device already has the viewer's own playlist.
    await storeAll('playlists', [playlist(1)]);
    // A link opened on a new phone: the page's own load answers before the device does.
    putPlaylist(2, playlist(2, { visibility: 'unlisted', role: null }));

    const { result } = renderHook(() => useCatalog());
    await waitFor(() => expect(result.current.loaded).toBe(true));
    expect([...result.current.playlists.keys()].sort()).toEqual([1, 2]);
    // And on the device both stay: the put's write didn't replace the playlists with just itself.
    await waitFor(async () =>
      expect((await loadStored()).playlists.map((p) => p.id).sort()).toEqual([1, 2]),
    );
  });
});
