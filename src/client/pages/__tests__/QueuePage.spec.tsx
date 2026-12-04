import { act, fireEvent, screen } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '#tests/client/render.tsx';
import { putNote, putSong } from '../../data/catalog.ts';
import type { NoteRecord, SongRecord } from '../../data/store.ts';
import { QueuePage } from '../QueuePage.tsx';

const song = {
  id: 7,
  title: 'Píseň',
  artist: null,
  status: 'verified',
  source: '{title: Píseň}\nla la [A]la',
  updatedAt: '2026-11-22T10:00:00.000Z',
} as SongRecord;

const report = (id: number, fields: Partial<NoteRecord> = {}): NoteRecord => ({
  id,
  songId: song.id,
  kind: 'report',
  playlistId: null,
  authorId: 9,
  authorName: 'Bára',
  text: `chyba ${id}`,
  todo: false,
  doneAt: null,
  line: { index: 0, text: 'la la la' },
  resolvedAt: null,
  createdAt: `2026-11-26T10:00:0${id}.000Z`,
  updatedAt: `2026-11-26T10:00:0${id}.000Z`,
  answers: [],
  unseen: false,
  ...fields,
});

/** Where a link from the page went, and what it carried. */
function Arrived() {
  const location = useLocation();
  return <p>{`${location.pathname} ${JSON.stringify(location.state)}`}</p>;
}

async function open(notes: NoteRecord[], tab: 'reports' | 'questions' = 'reports') {
  renderApp(
    <Routes>
      <Route path="/queue" element={<QueuePage />} />
      <Route path="*" element={<Arrived />} />
    </Routes>,
    { path: `/queue?status=${tab}` },
  );
  await screen.findByRole('tab', {
    name: tab === 'reports' ? /Hlášení/ : /Otázky/,
    selected: true,
  });
  act(() => {
    putSong(song);
    putSong({ ...song, id: 8, title: 'Jiná' });
    notes.forEach((n) => putNote(n.id, n));
  });
}

describe('QueuePage: reports (D143)', () => {
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
    localStorage.setItem(
      'zpevnak.me',
      JSON.stringify({
        id: 3,
        email: 'editor@example.com',
        displayName: 'Editor',
        role: 'editor',
        locale: 'cs',
        emailVerified: true,
      }),
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => {})),
    );
    // Offline, as at a gig: the device's last answer says who this is, and its reports.
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  });
  afterEach(() => {
    act(() => [1, 2, 3, 4].forEach((id) => putNote(id, null)));
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('lists the open reports, the oldest first, counted on their tab; not a fixed one', async () => {
    await open([
      report(2),
      report(1),
      report(3, { resolvedAt: '2026-11-26T11:00:00.000Z' }),
    ]);
    expect(screen.queryAllByText(/^chyba \d$/).map((el) => el.textContent)).toEqual([
      'chyba 1',
      'chyba 2',
    ]);
    expect(screen.getByRole('tab', { name: /Hlášení/ }).textContent).toContain('2');
    expect(screen.getAllByText('U řádku „la la la“')).toHaveLength(2);
    expect(screen.getAllByText(/^Nahlásil\(a\): Bára · /)).toHaveLength(2);
  });

  it('groups the reports by song, the song with the oldest one first', async () => {
    await open([report(2, { songId: 8 }), report(1), report(3)]);
    const titles = screen.getAllByText(/^(Píseň|Jiná)$/).map((el) => el.textContent);
    expect(titles).toEqual(['Píseň', 'Jiná']);
    expect(screen.queryAllByText(/^chyba \d$/).map((el) => el.textContent)).toEqual([
      'chyba 1',
      'chyba 3',
      'chyba 2',
    ]);
  });

  it('leads to the report in its song, and back to the reports', async () => {
    await open([report(1)]);
    fireEvent.click(screen.getByText('chyba 1'));
    const arrived = await screen.findByText(/^\/song\//);
    expect(JSON.parse(arrived.textContent?.split(' ').slice(1).join(' ') ?? '')).toEqual({
      backTo: '/queue?status=reports',
      backName: 'Ke kontrole',
      note: 1,
    });
  });

  it('says when nothing is reported', async () => {
    await open([]);
    expect(screen.getByText('Žádné nahlášené chyby.')).toBeTruthy();
  });
});

describe('QueuePage: questions for the editors (D166)', () => {
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
    localStorage.setItem(
      'zpevnak.me',
      JSON.stringify({
        id: 3,
        email: 'editor@example.com',
        displayName: 'Editor',
        role: 'editor',
        locale: 'cs',
        emailVerified: true,
      }),
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => {})),
    );
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  });
  afterEach(() => {
    act(() => [1, 2, 3, 4].forEach((id) => putNote(id, null)));
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const question = (id: number, fields: Partial<NoteRecord> = {}) =>
    report(id, { kind: 'question', text: `otázka ${id}`, ...fields });
  const answer = {
    id: 9,
    authorId: 5,
    authorName: 'Jana',
    text: 'Spíš D.',
    createdAt: '2026-11-27T10:00:00.000Z',
    updatedAt: '2026-11-27T10:00:00.000Z',
  };

  it('lists the open questions with who answered last, counting only what’s new', async () => {
    await open(
      [
        question(1, { unseen: true }),
        question(2, { answers: [answer] }),
        question(3, { resolvedAt: '2026-11-26T11:00:00.000Z' }),
      ],
      'questions',
    );
    expect(screen.queryAllByText(/^otázka \d$/).map((el) => el.textContent)).toEqual([
      'otázka 1',
      'otázka 2',
    ]);
    expect(screen.getByRole('tab', { name: /Otázky/ }).textContent).toContain('1');
    expect(screen.getAllByText(/^Ptá se: Bára · /)).toHaveLength(2);
    expect(screen.getByText(/Zatím bez odpovědi\. · nové/)).toBeTruthy();
    expect(screen.getByText(/^Naposledy odpověděl\(a\): Jana · /)).toBeTruthy();
  });

  it('leads to the question in its song, and back to the questions', async () => {
    await open([question(1)], 'questions');
    fireEvent.click(screen.getByText('otázka 1'));
    const arrived = await screen.findByText(/^\/song\//);
    expect(JSON.parse(arrived.textContent?.split(' ').slice(1).join(' ') ?? '')).toEqual({
      backTo: '/queue?status=questions',
      backName: 'Ke kontrole',
      note: 1,
    });
  });

  it('says when nobody asks anything', async () => {
    await open([], 'questions');
    expect(screen.getByText('Žádné otázky.')).toBeTruthy();
  });
});
