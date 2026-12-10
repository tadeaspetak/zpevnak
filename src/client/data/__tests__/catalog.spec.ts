import { describe, expect, it } from 'vitest';
import {
  keepByLink,
  mergeFetched,
  mergeSongs,
  playable,
  privateSongsNotSent,
  withWaiting,
  type Catalog,
} from '../catalog.ts';
import {
  fromDevice,
  noteFromDevice,
  type NoteRecord,
  type PlaylistRecord,
  type SongRecord,
} from '../store.ts';

const song = (id: number, title = `Song ${id}`) => ({ id, title }) as SongRecord;
const playlist = (
  id: number,
  songIds: number[],
  updatedAt = '2026-11-10T10:00:00.000Z',
) =>
  ({
    id,
    name: `List ${id}`,
    songIds,
    updatedAt,
    visibility: 'private',
    role: 'owner',
  }) as PlaylistRecord;
const songs = (...list: SongRecord[]) => new Map(list.map((s) => [s.id, s]));

describe('mergeSongs', () => {
  it('starts over for a new viewer, keeping what they put here meanwhile (a song joined)', () => {
    const merged = mergeSongs(
      songs(song(1), song(2)),
      { songs: [song(3)], removedIds: [] },
      true,
      new Set([2]),
    );
    expect([...merged.keys()].sort()).toEqual([2, 3]);
  });

  it('applies what changed and drops what was deleted', () => {
    const merged = mergeSongs(
      songs(song(1), song(2)),
      { songs: [song(2, 'Changed'), song(3)], removedIds: [1] },
      false,
    );
    expect([...merged.values()].map((s) => [s.id, s.title])).toEqual([
      [2, 'Changed'],
      [3, 'Song 3'],
    ]);
  });

  it('starts over for a new viewer: nothing of the last one stays', () => {
    const merged = mergeSongs(
      songs(song(1), song(2)),
      { songs: [song(3)], removedIds: [] },
      true,
    );
    expect([...merged.keys()]).toEqual([3]);
  });
});

describe('privateSongsNotSent (D127)', () => {
  const at = (id: number, status: SongRecord['status']) => ({ id, status }) as SongRecord;

  it('finds private songs the sync no longer sends: no longer shared, or deleted', () => {
    const here = songs(
      at(1, 'private'),
      at(2, 'private'),
      // Public songs come only when they change: one not sent is just unchanged.
      at(3, 'verified'),
    );
    expect(privateSongsNotSent(here, [at(2, 'private')], new Set())).toEqual([1]);
  });

  it('keeps one put here while the sync ran: made, or joined by an invite, meanwhile', () => {
    // Joined: the song itself is old, so its date says nothing about the answer.
    expect(privateSongsNotSent(songs(at(1, 'private')), [], new Set([1]))).toEqual([]);
  });
});

describe('mergeFetched', () => {
  it('keeps a playlist joined while the fetch ran, and one left stays gone', () => {
    // Signing up from an invite: the sync starts, the join lands first, the answer predates it.
    const local = new Map([[5, playlist(5, [])]]);
    expect([...mergeFetched(local, [], new Set([5])).keys()]).toEqual([5]);
    // Left meanwhile: the answer still has it, the device doesn't.
    expect([...mergeFetched(new Map(), [playlist(6, [])], new Set([6])).keys()]).toEqual(
      [],
    );
  });

  it('takes the fetched playlists, and drops ones that are gone', () => {
    const local = new Map([
      [1, playlist(1, [1])],
      [2, playlist(2, [2])],
    ]);
    const merged = mergeFetched(local, [playlist(1, [1, 2], '2026-11-10T11:00:00.000Z')]);
    expect([...merged.values()].map((p) => p.songIds)).toEqual([[1, 2]]);
  });

  it("keeps this device's newer copy over an answer that was already on its way", () => {
    const edited = playlist(1, [1, 2, 3], '2026-11-10T12:00:00.000Z');
    const merged = mergeFetched(new Map([[1, edited]]), [playlist(1, [1, 2])]);
    expect(merged.get(1)).toBe(edited);
  });
});

describe('playable', () => {
  it("leaves out of each playlist the songs this device doesn't have (a deleted one)", () => {
    const raw = {
      songs: songs(song(1), song(3)),
      playlists: new Map([[7, playlist(7, [1, 2, 3])]]),
    } as Catalog;
    expect(playable(raw).playlists.get(7)?.songIds).toEqual([1, 3]);
  });
});

describe('keepByLink', () => {
  // Someone else's unlisted playlist: in no list of this viewer's.
  const byLink: PlaylistRecord = {
    ...playlist(2, [2]),
    visibility: 'unlisted',
    role: null,
  };

  it('keeps an unlisted playlist that came by its link, though the sync never sends it (D156)', () => {
    // Opened in a private tab: the page's own load put it here before the sync started.
    const local = new Map([
      [1, playlist(1, [1])],
      [2, byLink],
    ]);
    const merged = keepByLink(mergeFetched(local, [playlist(1, [1])]), local);
    expect([...merged.keys()].sort()).toEqual([1, 2]);
  });

  it('lets a listed one the sync didn’t send go, and takes the sync’s copy when sent', () => {
    const local = new Map([
      [1, playlist(1, [1])],
      [2, byLink],
    ]);
    expect([...keepByLink(mergeFetched(local, []), local).keys()]).toEqual([2]);
    const fresh = { ...byLink, songIds: [2, 3], updatedAt: '2026-11-11T10:00:00.000Z' };
    expect(keepByLink(mergeFetched(local, [fresh]), local).get(2)).toBe(fresh);
  });
});

describe('fromDevice', () => {
  it('gives a playlist kept by an older version the fields it lacks (D131), not a crash', () => {
    const old = { id: 1, name: 'Vršek', songIds: [1] } as unknown as PlaylistRecord;
    expect(fromDevice(old).songKeys).toEqual({});
    const current = { ...old, songKeys: { 1: { semitones: 2, from: 0 } } };
    expect(fromDevice(current).songKeys).toEqual({ 1: { semitones: 2, from: 0 } });
  });

  it('reads who a playlist kept as public or not is for, public staying listed (D156)', () => {
    const kept = (isPublic: boolean) =>
      ({ id: 1, name: 'Vršek', songIds: [1], isPublic }) as unknown as PlaylistRecord;
    expect(fromDevice(kept(true))).toMatchObject({ visibility: 'public' });
    expect(fromDevice(kept(false))).toMatchObject({ visibility: 'private' });
    expect(fromDevice(kept(true))).not.toHaveProperty('isPublic');
  });
});

describe('noteFromDevice', () => {
  it('reads a note kept from before reports by its playlist, never resolved (D143)', () => {
    const old = { id: 1, playlistId: null } as unknown as NoteRecord;
    expect(noteFromDevice(old)).toMatchObject({ kind: 'own', resolvedAt: null });
    expect(noteFromDevice({ ...old, playlistId: 4 })).toMatchObject({ kind: 'playlist' });
    const report = {
      ...old,
      kind: 'report',
      resolvedAt: '2026-11-26T10:00:00.000Z',
    } as const;
    expect(noteFromDevice(report)).toMatchObject(report);
  });

  it('reads a note kept from before questions as one with no answers and nothing new (D166)', () => {
    const old = { id: 1, playlistId: null, kind: 'own' } as unknown as NoteRecord;
    expect(noteFromDevice(old)).toMatchObject({ answers: [], unseen: false });
  });
});

describe('withWaiting (D135)', () => {
  const note = (id: number, text: string) => ({ id, text }) as NoteRecord;
  const notes = new Map([
    [1, note(1, 'jedna')],
    [2, note(2, 'dvě')],
  ]);

  it('shows changes made offline on top, marked, and the notes as they were underneath', () => {
    const shown = withWaiting(
      notes,
      new Map([
        [-5, note(-5, 'nová')],
        [1, note(1, 'jedna, opravená')],
        [2, null],
      ]),
    );
    expect([...shown.values()].map((n) => [n.text, n.waiting ?? false])).toEqual([
      ['jedna, opravená', true],
      ['nová', true],
    ]);
    expect(notes.get(1)?.text).toBe('jedna');
  });

  it('is the notes themselves when nothing waits', () => {
    expect(withWaiting(notes, new Map())).toBe(notes);
  });
});
