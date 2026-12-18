import { act, fireEvent, renderHook, screen, waitFor } from '@testing-library/react';
import { notifications } from '@mantine/notifications';
import { Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import { dropSong, putSong, useCatalog } from '../../data/catalog.ts';
import type { SongRecord } from '../../data/store.ts';
import { EditSongPage } from '../SongEditPage.tsx';

const song = {
  id: 41,
  title: 'Píseň',
  artist: null,
  status: 'verified',
  createdBy: 99,
  source: '{title: Píseň}\n{+notes.system: german}\n[C]la la [G7]la',
  updatedAt: '2026-12-18T12:00:00.000Z',
} as SongRecord;

/** Who's signed in, as the device last knew it: an editor. */
const editor = {
  id: 2,
  email: 'editor@zpevnak.test',
  displayName: 'Editor',
  role: 'editor',
  locale: 'cs',
  emailVerified: true,
};

async function openEdit() {
  renderApp(
    <Routes>
      <Route path="/song/:id/edit" element={<EditSongPage />} />
    </Routes>,
    { path: '/song/41/edit' },
  );
  const catalog = renderHook(() => useCatalog()).result;
  await vi.waitFor(() => expect(catalog.current.loaded).toBe(true));
  act(() => putSong(song));
  return screen.findByRole<HTMLTextAreaElement>('textbox', { name: 'ChordPro' });
}

describe('EditSongPage: a draft from before someone else’s save (D183)', () => {
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
    localStorage.setItem('zpevnak.me', JSON.stringify(editor));
    // This editor's draft, started on the version before the one saved now (the G7 fix).
    localStorage.setItem(
      'zpevnak.draft:edit:41',
      JSON.stringify({
        text: '{title: Píseň}\n{+notes.system: german}\n[C]la la [G]la lo',
        base: '2026-12-18T10:00:00.000Z',
      }),
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => {})),
    );
  });
  afterEach(() => {
    // Toasts outlive a test: the next one mustn't find this one's „Beru zpátky“.
    act(() => notifications.clean());
    act(() => dropSong(song.id));
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('says the song changed, and saves against the version the draft started from', async () => {
    await openEdit();
    expect(await screen.findByText(/jenže písničku mezitím někdo změnil/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Uložit' }));
    await vi.waitFor(() => {
      const call = vi
        .mocked(fetch)
        .mock.calls.find(([input]) => String(input).includes('songs.update'));
      // The server refuses a save from an older version (D106): nothing is written over.
      expect(JSON.parse(String(call?.[1]?.body))[0]).toMatchObject({
        id: 41,
        seenAt: '2026-12-18T10:00:00.000Z',
      });
    });
  });

  it('takes the current version when asked, the draft gone', async () => {
    const box = await openEdit();
    fireEvent.click(await screen.findByRole('button', { name: 'Vzít aktuální verzi' }));
    expect(box.value).toBe(song.source);
    expect(screen.queryByText(/jenže písničku mezitím někdo změnil/)).toBeNull();
  });

  it('tells an editor that saving an approved song shows to everyone at once (D184)', async () => {
    await openEdit();
    expect(
      screen.getByText('Písnička je schválená: změna se hned ukáže všem.'),
    ).toBeTruthy();
  });
});

describe('EditSongPage: throwing a draft away (D87)', () => {
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
    localStorage.setItem('zpevnak.me', JSON.stringify(editor));
    localStorage.setItem(
      'zpevnak.draft:edit:41',
      JSON.stringify({ text: '{title: Píseň}\n[C]lo lo', base: song.updatedAt }),
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => {})),
    );
  });
  afterEach(() => {
    // Toasts outlive a test: the next one mustn't find this one's „Beru zpátky“.
    act(() => notifications.clean());
    act(() => dropSong(song.id));
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('can be taken back from the toast', async () => {
    const box = await openEdit();
    await vi.waitFor(() => expect(box.value).toBe('{title: Píseň}\n[C]lo lo'));
    fireEvent.click(screen.getByRole('button', { name: 'Zahodit' }));
    expect(box.value).toBe(song.source);
    fireEvent.click(await screen.findByRole('button', { name: 'Beru zpátky' }));
    await waitFor(() =>
      expect(
        screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'ChordPro' }).value,
      ).toBe('{title: Píseň}\n[C]lo lo'),
    );
  });
});
