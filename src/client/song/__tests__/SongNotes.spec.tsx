import type { PlaylistVisibility } from '#shared/playlistVisibility.ts';
import { act, cleanup, fireEvent, renderHook, screen } from '@testing-library/react';
import { notifications } from '@mantine/notifications';
import { useMemo, useState } from 'react';
import { onlineManager, useQueryClient } from '@tanstack/react-query';
import { Providers } from '#client/Providers.tsx';
import { useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseSong } from '#shared/chordpro/parse.ts';
import { renderApp } from '#tests/client/render.tsx';
import { putNote, putPlaylist, settleNote, useCatalog } from '../../data/catalog.ts';
import { usePrefs } from '../../data/prefs.ts';
import type { NoteRecord, PlaylistRecord, SongRecord } from '../../data/store.ts';
import { useKeys } from '../../hooks/useKeys.ts';
import { SongSheet } from '../SongSheet.tsx';
import { useSongNotes } from '../SongNotes.tsx';

const SOURCE = `{title: Píseň}
{start_of_verse}
la la [D]la
lu lu [A]lu
{end_of_verse}
{start_of_outro: Dohra}
[A] [D]
{end_of_outro}
`;
const SONG_ID = 7;
const ME = 3;

const note = (id: number, fields: Partial<NoteRecord>): NoteRecord => ({
  id,
  songId: SONG_ID,
  playlistId: null,
  authorId: ME,
  authorName: 'Já',
  text: `poznámka ${id}`,
  todo: false,
  doneAt: null,
  line: { index: 1, text: 'lu lu lu' },
  resolvedAt: null,
  createdAt: `2026-11-25T10:00:0${id}.000Z`,
  updatedAt: `2026-11-25T10:00:0${id}.000Z`,
  answers: [],
  unseen: false,
  ...fields,
  // A playlist's note when it names one, unless the test says what it is.
  kind: fields.kind ?? (fields.playlistId ? 'playlist' : 'own'),
});

/** The song as SongPage plays it, with its notes. */
/** An approved song someone else wrote: the reader can't fix it, an editor can. */
const APPROVED = {
  id: 7,
  title: 'Píseň',
  artist: null,
  source: SOURCE,
  status: 'verified',
  createdBy: 99,
  role: null,
  updatedAt: '2026-11-25T09:00:00.000Z',
} as SongRecord;

function Played({
  playlist,
  showChords = true,
  source = SOURCE,
}: {
  playlist: Pick<PlaylistRecord, 'id' | 'name' | 'role' | 'visibility'> | null;
  source?: string;
  showChords?: boolean;
}) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const { loaded } = useCatalog();
  // As the catalog does when the song is saved elsewhere meanwhile.
  const [record, setRecord] = useState<SongRecord>({ ...APPROVED, source });
  const song = useMemo(() => parseSong(record.source), [record.source]);
  const notes = useSongNotes({
    songId: SONG_ID,
    song,
    record,
    playlist,
    container,
  });
  const location = useLocation();
  // The page's own keys: Escape leaves the song.
  useKeys({ Escape: leftTheSong });
  return (
    <>
      <button type="button" onClick={notes.startPicking}>
        začít vybírat
      </button>
      {notes.report && 'onClick' in notes.report && (
        <button type="button" onClick={notes.report.onClick}>
          nahlásit celou
        </button>
      )}
      <button
        type="button"
        onClick={() =>
          setRecord({
            ...record,
            source: `{title: Píseň}\nnový první řádek\n${record.source.split('\n').slice(1).join('\n')}`,
            updatedAt: '2026-11-26T12:00:00.000Z',
          })
        }
      >
        změnit jinde
      </button>
      <output aria-label="kde">{`${location.pathname}${location.search}`}</output>
      {/* As on the page: the sheet comes once the song is there, after a loader. */}
      {loaded ? (
        <div ref={setContainer} data-loaded>
          <SongSheet
            instrument="guitar"
            song={song}
            fontScale={1}
            showDiagrams={false}
            showChords={showChords}
            {...notes.sheet}
          />
          {notes.hoverButton}
        </div>
      ) : (
        <p>načítám</p>
      )}
      {notes.overlay}
    </>
  );
}

const leftTheSong = vi.fn();

async function play(
  playlist: Parameters<typeof Played>[0]['playlist'],
  notes: NoteRecord[],
  state?: unknown,
  showChords = true,
  source = SOURCE,
) {
  const { container } = renderApp(
    <Played playlist={playlist} showChords={showChords} source={source} />,
    { state },
  );
  // The device's copy (none here) is read first; the notes come after, as from a sync.
  await vi.waitFor(() => expect(container.querySelector('[data-loaded]')).toBeTruthy());
  act(() => notes.forEach((n) => putNote(n.id, n)));
  return container;
}

const vrsek = (
  role: PlaylistRecord['role'],
  name = 'Vršek',
  visibility: PlaylistVisibility = 'private',
) => ({
  id: 1,
  name,
  role,
  visibility,
});

describe('notes on the song view (D135)', () => {
  beforeEach(() => {
    localStorage.setItem('zpevnak.locale', 'cs');
    localStorage.setItem(
      'zpevnak.me',
      JSON.stringify({
        id: ME,
        email: 'ja@example.com',
        displayName: 'Já',
        role: 'user',
        locale: 'cs',
        emailVerified: true,
      }),
    );
    // The server never answers: what the device knows is all there is.
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => {})),
    );
  });
  afterEach(() => {
    act(() =>
      [1, 2, 3, 4].forEach((id) => {
        putNote(id, null);
        // A delete that never got its answer here mustn't hide a note in the next test.
        settleNote(id);
      }),
    );
    notifications.clean();
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('shows one’s own notes under their line, and a playlist’s only playing from it', async () => {
    const notes = [note(1, {}), note(2, { playlistId: 1, text: 'refrén třikrát' })];
    const sheet = await play(null, notes);
    const line = sheet.querySelector('[data-place="1"]');
    expect(line?.nextElementSibling?.textContent).toBe('poznámka 1');
    expect(screen.queryByText('refrén třikrát')).toBeNull();
  });

  it('shows the band’s note to a reader of the playlist, without letting them change it', async () => {
    await play(vrsek('viewer'), [
      note(2, { playlistId: 1, authorId: 9, text: 'refrén třikrát' }),
    ]);
    const shown = screen.getByText('refrén třikrát');
    expect(shown.closest('button')).toBeNull();
  });

  it('opens the band’s note for whoever edits the playlist', async () => {
    await play(vrsek('collaborator'), [
      note(2, { playlistId: 1, authorId: 9, authorName: 'Bára', text: 'refrén třikrát' }),
    ]);
    fireEvent.click(screen.getByRole('button', { name: /refrén třikrát/ }));
    expect(await screen.findByText(/Autor: Bára/)).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Text' })).toHaveProperty(
      'value',
      'refrén třikrát',
    );
  });

  it('keeps a note whose line is gone, at the top, saying which line it was', async () => {
    await play(null, [note(1, { line: { index: 1, text: 'slova, co už tu nejsou' } })]);
    expect(
      screen.getByText('Řádek „slova, co už tu nejsou“ se změnil:', { exact: false }),
    ).toBeTruthy();
    expect(screen.getByRole('banner').textContent).toContain('poznámka 1');
  });

  it('hides them all with the switch off, and shows them again', async () => {
    await play(null, [note(1, {})]);
    const prefs = renderHook(() => usePrefs()).result;
    act(() => prefs.current.setShowNotes(false));
    expect(screen.queryByText('poznámka 1')).toBeNull();
    act(() => prefs.current.setShowNotes(true));
    expect(screen.getByText('poznámka 1')).toBeTruthy();
  });

  it('scrolls to the note it was sent to, from one’s notes', async () => {
    const scrolled = vi.fn();
    Element.prototype.scrollIntoView = scrolled;
    await play(null, [note(1, {}), note(2, { line: null })], {
      backTo: '/notes',
      note: 1,
    });
    expect(scrolled.mock.contexts).toEqual([
      screen.getByText('poznámka 1').closest('button'),
    ]);
  });

  it('opens a line’s menu on a right-click, the sheet having come after a loader', async () => {
    const sheet = await play(null, []);
    fireEvent.contextMenu(sheet.querySelector('[data-place="1"]') as HTMLElement);
    // Read the open menu at once: in jsdom it doesn't stay open for long.
    const items = await screen.findAllByRole('menuitem');
    // One item per kind (D149): a reader who can't fix this approved song may report a
    // mistake at the line (D143), not write into it.
    expect(items.map((item) => item.textContent)).toEqual([
      'Poznámka',
      'TODO',
      'Nahlásit chybu',
      'Kopírovat řádek',
    ]);
  });

  it('keeps a note on an intro in sight with chords off', async () => {
    await play(null, [note(1, { line: { index: 2, text: 'A D' } })], undefined, false);
    expect(screen.getByText('poznámka 1')).toBeTruthy();
    expect(screen.queryByText('Dohra')).toBeNull();
  });

  it('gives up picking on Escape, wherever the focus is, without leaving the song', async () => {
    leftTheSong.mockClear();
    await play(null, []);
    const start = screen.getByRole('button', { name: 'začít vybírat' });
    start.focus();
    fireEvent.click(start);
    expect(
      screen.getByRole('dialog', { name: 'Vybrat řádek pro poznámku' }),
    ).toBeTruthy();
    fireEvent.keyDown(start, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: 'Vybrat řádek pro poznámku' }),
    ).toBeNull();
    expect(leftTheSong).not.toHaveBeenCalled();
  });

  it('puts a saved note on the sheet even when its dialog closed before the answer', async () => {
    let answer: ((response: Response) => void) | null = null;
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) =>
        String(input).includes('notes.create')
          ? new Promise<Response>((resolve) => {
              answer = resolve;
            })
          : new Promise<Response>(() => {}),
      ),
    );
    const sheet = await play(null, []);
    fireEvent.contextMenu(sheet.querySelector('[data-place="1"]') as HTMLElement);
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Poznámka' }));
    fireEvent.change(await screen.findByRole('textbox', { name: 'Text' }), {
      target: { value: 'zpomalit' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Uložit' }));
    // Closed meanwhile, as offline it closes by itself (D133).
    fireEvent.click(screen.getByRole('button', { name: 'Zrušit' }));
    // The request goes out on a later tick: answered once it has.
    await vi.waitFor(() => expect(answer).not.toBeNull());
    await act(async () => {
      answer?.(
        new Response(
          JSON.stringify([{ result: { data: note(4, { text: 'zpomalit' }) } }]),
          {
            headers: { 'content-type': 'application/json' },
          },
        ),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(await screen.findByText('zpomalit')).toBeTruthy();
  });

  it('picks a line from the ⋯ menu’s way in, and asks for the note there', async () => {
    const sheet = await play(vrsek('collaborator'), []);
    fireEvent.click(screen.getByRole('button', { name: 'začít vybírat' }));
    expect(screen.getByText(/Klikni na řádek/)).toBeTruthy();
    // Each line is a button now, for a keyboard too.
    const line = sheet.querySelector('[data-place="1"]') as HTMLElement;
    expect([line.getAttribute('role'), line.tabIndex]).toEqual(['button', 0]);
    fireEvent.click(line);
    // The line's menu opens, as a long-press does (D149); playing from a playlist they edit,
    // its note among whom a note may be for (D161).
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Poznámka' }));
    expect(await screen.findByText('U řádku „lu lu lu“')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Nová poznámka' })).toBeTruthy();
    expect(screen.getByText('Playlist')).toBeTruthy();
  });

  it('says who will read a band note, a public playlist’s anyone, and names it whole', async () => {
    const long = 'Vánoční koncert na náměstí Míru 2026 sbor';
    const sheet = await play(vrsek('owner', long, 'public'), []);
    fireEvent.contextMenu(sheet.querySelector('[data-place="1"]') as HTMLElement);
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Poznámka' }));
    fireEvent.click(await screen.findByText('Playlist'));
    // Said before it's written (D149): the whole name, and who will see it.
    expect(
      await screen.findByText(
        `Pro playlist „${long}“. Playlist je veřejný: uvidí ji každý, kdo ho otevře.`,
      ),
    ).toBeTruthy();
  });

  it('says whose a band note is when it’s opened to change', async () => {
    act(() =>
      putPlaylist(1, {
        id: 1,
        name: 'Vršek',
        role: 'collaborator',
        songIds: [SONG_ID],
        songKeys: {},
        updatedAt: '2026-11-25T00:00:00.000Z',
      } as unknown as PlaylistRecord),
    );
    await play(vrsek('collaborator'), [
      note(2, { playlistId: 1, authorId: 9, authorName: 'Bára', text: 'refrén třikrát' }),
    ]);
    fireEvent.click(screen.getByRole('button', { name: /refrén třikrát/ }));
    expect(await screen.findByText('Pro playlist „Vršek“ · Autor: Bára')).toBeTruthy();
    act(() => putPlaylist(1, null));
  });

  it('takes a TODO done off the song: it’s in Moje poznámky, under Hotové', async () => {
    await play(null, [
      note(1, { todo: true }),
      note(2, { todo: true, doneAt: '2026-11-25T11:00:00.000Z' }),
    ]);
    expect(screen.getByText('poznámka 1')).toBeTruthy();
    expect(screen.queryByText('poznámka 2')).toBeNull();
  });

  it('deletes a note from its dialog at once, an undo in the toast, sent when it goes (D139)', async () => {
    await play(null, [note(1, {})]);
    const deleteIt = async () => {
      fireEvent.click(screen.getByRole('button', { name: /poznámka 1/ }));
      fireEvent.click(await screen.findByRole('button', { name: 'Smazat' }));
    };
    const sent = () =>
      vi
        .mocked(fetch)
        .mock.calls.filter(([input]) => String(input).includes('notes.delete'));
    await deleteIt();
    // No question first, and the dialog is gone with the note.
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.queryByText('poznámka 1')).toBeNull();
    fireEvent.click(await screen.findByRole('button', { name: 'Beru zpátky' }));
    await vi.waitFor(() => expect(screen.getByText('poznámka 1')).toBeTruthy());
    expect(sent()).toEqual([]);

    await deleteIt();
    await screen.findByText('Poznámka je smazaná.');
    act(() => notifications.hide('note-deleted-1'));
    await vi.waitFor(() => expect(sent()).toHaveLength(1));
  });

  it('shows a note written offline at once, waiting, not to be opened until it’s saved', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    try {
      const sheet = await play(null, []);
      fireEvent.contextMenu(sheet.querySelector('[data-place="1"]') as HTMLElement);
      fireEvent.click(await screen.findByRole('menuitem', { name: 'Poznámka' }));
      fireEvent.change(await screen.findByRole('textbox', { name: 'Text' }), {
        target: { value: 'kapodastr' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Uložit' }));
      const waiting = await screen.findByText('kapodastr');
      expect(waiting.closest('[data-notes]')?.textContent).toContain('čeká na připojení');
      expect(waiting.closest('button')).toBeNull();
    } finally {
      online.mockRestore();
    }
  });

  it('lets one write note after note offline, none waiting on the one before (D148)', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    onlineManager.setOnline(false);
    try {
      const sheet = await play(null, []);
      fireEvent.click(screen.getByRole('button', { name: 'začít vybírat' }));
      await screen.findByText(/na řádek/);
      fireEvent.click(sheet.querySelector('[data-place="1"]') as HTMLElement);
      fireEvent.click(await screen.findByRole('menuitem', { name: 'Poznámka' }));
      fireEvent.change(await screen.findByRole('textbox', { name: 'Text' }), {
        target: { value: 'první' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Uložit' }));
      await screen.findByText('první');
      // The next, while the first waits: a report on the whole song (⋯'s "Nahlásit chybu"),
      // through the same request, now paused.
      fireEvent.click(screen.getByRole('button', { name: 'nahlásit celou' }));
      fireEvent.change(await screen.findByRole('textbox', { name: 'Text' }), {
        target: { value: 'druhá' },
      });
      const send = screen.getByRole('button', { name: 'Nahlásit' });
      expect(send).toHaveProperty('disabled', false);
      fireEvent.click(send);
      await screen.findByText('druhá');
    } finally {
      // The notes still waiting go, rather than reach the next test once back online.
      renderHook(() => useQueryClient(), { wrapper: Providers })
        .result.current.getMutationCache()
        .clear();
      // And the notes shown waiting, kept in memory, with them.
      const catalog = renderHook(() => useCatalog()).result.current;
      act(() => [...catalog.notes.keys()].filter((id) => id < 0).forEach(settleNote));
      onlineManager.setOnline(true);
      online.mockRestore();
    }
  });

  describe('reports of a mistake (D143)', () => {
    const asEditor = () =>
      localStorage.setItem(
        'zpevnak.me',
        JSON.stringify({
          id: ME,
          email: 'ja@example.com',
          displayName: 'Já',
          role: 'editor',
          locale: 'cs',
          emailVerified: true,
        }),
      );
    const sent = (procedure: string) =>
      vi
        .mocked(fetch)
        .mock.calls.filter(([input]) => String(input).includes(procedure))
        .map(([, init]) => JSON.parse(String(init?.body))[0]);

    it('reports a mistake at a line from its menu, as a report for the editors', async () => {
      const sheet = await play(null, []);
      fireEvent.contextMenu(sheet.querySelector('[data-place="1"]') as HTMLElement);
      fireEvent.click(await screen.findByRole('menuitem', { name: 'Nahlásit chybu' }));
      expect(await screen.findByRole('heading', { name: 'Nahlásit chybu' })).toBeTruthy();
      fireEvent.change(screen.getByRole('textbox', { name: 'Text' }), {
        target: { value: 'má tu být Hm' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Nahlásit' }));
      await vi.waitFor(() =>
        expect(sent('notes.create')).toEqual([
          {
            songId: SONG_ID,
            kind: 'report',
            playlistId: null,
            text: 'má tu být Hm',
            todo: false,
            line: { index: 1, text: 'lu lu lu' },
          },
        ]),
      );
    });

    it('lets its reporter change it, flagged, and an editor resolve it without rewriting it', async () => {
      const report = note(1, { kind: 'report', text: 'má tu být Hm' });
      await play(null, [report]);
      expect(screen.getByRole('img', { name: 'Hlášení chyby' })).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /má tu být Hm/ }));
      expect(await screen.findByRole('textbox', { name: 'Text' })).toBeTruthy();
      cleanup();

      asEditor();
      await play(null, [{ ...report, authorId: 9, authorName: 'Bára' }]);
      fireEvent.click(screen.getByRole('button', { name: /má tu být Hm/ }));
      expect(await screen.findByText('Nahlásil(a): Bára')).toBeTruthy();
      expect(screen.queryByRole('textbox')).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Vyřešeno' }));
      // At once off the song, sent when the toast goes without an undo (D139).
      await vi.waitFor(() => expect(screen.queryByText('má tu být Hm')).toBeNull());
      expect(sent('notes.resolve')).toEqual([]);
      act(() => notifications.hide('note-resolved-1'));
      await vi.waitFor(() => expect(sent('notes.resolve')).toEqual([{ id: 1 }]));
    });

    it('keeps a fixed report off the song', async () => {
      await play(null, [
        note(1, { kind: 'report', resolvedAt: '2026-11-26T10:00:00.000Z' }),
      ]);
      expect(screen.queryByText('poznámka 1')).toBeNull();
    });

    it('lets an editor report a mistake too, and close their own report once fixed', async () => {
      asEditor();
      const sheet = await play(null, [note(1, { kind: 'report', text: 'má tu být Hm' })]);
      fireEvent.contextMenu(sheet.querySelector('[data-place="1"]') as HTMLElement);
      const items = await screen.findAllByRole('menuitem');
      expect(items.map((item) => item.textContent)).toContain('Nahlásit chybu');
      fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
      // Their own: open to change, and resolved from there.
      fireEvent.click(screen.getByRole('button', { name: /má tu být Hm/ }));
      expect(await screen.findByRole('textbox', { name: 'Text' })).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Vyřešeno' }));
      // At once off the song, sent when the toast goes without an undo (D139).
      await vi.waitFor(() => expect(screen.queryByText('má tu být Hm')).toBeNull());
      expect(sent('notes.resolve')).toEqual([]);
      act(() => notifications.hide('note-resolved-1'));
      await vi.waitFor(() => expect(sent('notes.resolve')).toEqual([{ id: 1 }]));
    });
  });

  describe('notes for everyone (D161)', () => {
    const asEditor = () =>
      localStorage.setItem(
        'zpevnak.me',
        JSON.stringify({
          id: ME,
          email: 'ja@example.com',
          displayName: 'Já',
          role: 'editor',
          locale: 'cs',
          emailVerified: true,
        }),
      );
    const created = () =>
      vi
        .mocked(fetch)
        .mock.calls.filter(([input]) => String(input).includes('notes.create'))
        .map(([, init]) => JSON.parse(String(init?.body))[0]);
    const CHORUS = `{title: Píseň}
{start_of_chorus}
lo [D]lo lo
li [A]li li
{end_of_chorus}
{start_of_verse}
la la [D]la
{end_of_verse}
{chorus}
`;

    it('lets whoever may change the song write one, at a line, chosen in the note’s dialog', async () => {
      asEditor();
      const sheet = await play(null, []);
      fireEvent.contextMenu(sheet.querySelector('[data-place="0"]') as HTMLElement);
      fireEvent.click(await screen.findByRole('menuitem', { name: 'Poznámka' }));
      fireEvent.click(await screen.findByText('Pro všechny'));
      expect(
        screen.getByText('Uvidí ji každý, kdo písničku otevře, i bez účtu.'),
      ).toBeTruthy();
      fireEvent.change(screen.getByRole('textbox', { name: 'Text' }), {
        target: { value: 'tiše' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Uložit' }));
      await vi.waitFor(() =>
        expect(created()).toEqual([
          {
            songId: SONG_ID,
            kind: 'song',
            playlistId: null,
            text: 'tiše',
            todo: false,
            line: { index: 0, text: 'la la la' },
          },
        ]),
      );
    });

    it('gives a reader who may write only for themselves no choice to make', async () => {
      const sheet = await play(null, []);
      fireEvent.contextMenu(sheet.querySelector('[data-place="0"]') as HTMLElement);
      fireEvent.click(await screen.findByRole('menuitem', { name: 'Poznámka' }));
      expect(await screen.findByText('Jen pro tebe.')).toBeTruthy();
      expect(screen.queryByText('Pro všechny')).toBeNull();
    });

    it('shows one at its line of a repeated chorus, not in the chorus as written', async () => {
      // Places: the written chorus 0–1, the verse 2, the repeat 3–4.
      const sheet = await play(
        null,
        [
          note(1, {
            kind: 'song',
            authorId: 9,
            authorName: 'Bára',
            text: 'zeslabit do ztracena',
            line: { index: 4, text: 'li li li' },
          }),
        ],
        undefined,
        true,
        CHORUS,
      );
      const shown = await screen.findByText('zeslabit do ztracena');
      const lines = [...sheet.querySelectorAll('[data-place]')].filter(
        (el) => !el.closest('[inert]'),
      );
      // Right after the repeat's last line, and nowhere else.
      const after = (place: string) =>
        lines.find((el) => el.getAttribute('data-place') === place);
      expect(after('4')?.nextElementSibling?.contains(shown)).toBe(true);
      expect(screen.getAllByText('zeslabit do ztracena')).toHaveLength(1);
      expect(screen.getByRole('img', { name: 'Poznámka pro všechny' })).toBeTruthy();
    });

    it('opens one for whoever may change the song, and lets another reader only read it', async () => {
      const notes = [
        note(1, { kind: 'song', authorId: 9, authorName: 'Bára', text: 'hej' }),
      ];
      await play(null, notes);
      expect(screen.queryByRole('button', { name: /hej/ })).toBeNull();
      cleanup();
      asEditor();
      await play(null, notes);
      fireEvent.click(await screen.findByRole('button', { name: /hej/ }));
      expect(await screen.findByText('Pro všechny · Autor: Bára')).toBeTruthy();
    });
  });

  describe('reports, after the review and the walk (D143–D145)', () => {
    const asEditor = () =>
      localStorage.setItem(
        'zpevnak.me',
        JSON.stringify({
          id: ME,
          email: 'ja@example.com',
          displayName: 'Já',
          role: 'editor',
          locale: 'cs',
          emailVerified: true,
        }),
      );
    const calls = (procedure: string) =>
      vi
        .mocked(fetch)
        .mock.calls.filter(([input]) => String(input).includes(procedure))
        .map(([, init]) => JSON.parse(String(init?.body))[0]);
    /** The server answering `procedure`, the rest left waiting. */
    const answer = <T,>(procedure: string, body: (input: T) => unknown, status = 200) =>
      vi.mocked(fetch).mockImplementation(((url: string, init?: RequestInit) =>
        String(url).includes(procedure)
          ? Promise.resolve(
              new Response(JSON.stringify([body(JSON.parse(String(init?.body))[0])]), {
                status,
                headers: { 'content-type': 'application/json' },
              }),
            )
          : new Promise<Response>(() => {})) as typeof fetch);
    it('offers each kind in the line’s menu, each opening its own dialog (D149)', async () => {
      asEditor();
      const sheet = await play(null, []);
      // One item per kind, each only where this reader may write it (D149).
      fireEvent.contextMenu(sheet.querySelector('[data-place="0"]') as HTMLElement);
      const items = await screen.findAllByRole('menuitem');
      // No comment into the song: comments are written in the source (D161).
      expect(items.map((item) => item.textContent)).toEqual([
        'Poznámka',
        'TODO',
        'Nahlásit chybu',
        'Otázka pro editory',
        'Kopírovat řádek',
      ]);
      // Each opens its own dialog: its title, who sees it, and a button saying what happens.
      fireEvent.click(items[2] as HTMLElement);
      expect(await screen.findByRole('heading', { name: 'Nahlásit chybu' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Nahlásit' })).toBeTruthy();
    });

    it('takes "Vyřešeno" back with one tap, sending nothing', async () => {
      asEditor();
      await play(null, [note(1, { kind: 'report', authorId: 9, text: 'má tu být Hm' })]);
      fireEvent.click(screen.getByRole('button', { name: /má tu být Hm/ }));
      fireEvent.click(await screen.findByRole('button', { name: 'Vyřešeno' }));
      fireEvent.click(await screen.findByRole('button', { name: 'Beru zpátky' }));
      await vi.waitFor(() => expect(screen.getByText('má tu být Hm')).toBeTruthy());
      expect(calls('notes.resolve')).toEqual([]);
    });

    it('lets a report another editor resolved meanwhile go, saying so, not as an error', async () => {
      asEditor();
      answer(
        'notes.resolve',
        () => ({
          error: {
            message: 'NOT_FOUND',
            code: -32004,
            data: { code: 'NOT_FOUND', httpStatus: 404 },
          },
        }),
        404,
      );
      await play(null, [note(1, { kind: 'report', authorId: 9, text: 'má tu být Hm' })]);
      fireEvent.click(screen.getByRole('button', { name: /má tu být Hm/ }));
      fireEvent.click(await screen.findByRole('button', { name: 'Vyřešeno' }));
      act(() => notifications.hide('note-resolved-1'));
      expect(await screen.findByText('Tohle hlášení už někdo vyřešil.')).toBeTruthy();
      const { result } = renderHook(() => useCatalog());
      expect(result.current.notes.has(1)).toBe(false);
    });

    it('keeps one’s own report, resolved, as the server returns it', async () => {
      asEditor();
      const own = note(1, { kind: 'report', text: 'opravím' });
      answer('notes.resolve', () => ({
        result: { data: { note: { ...own, resolvedAt: '2026-11-26T12:00:00.000Z' } } },
      }));
      await play(null, [own]);
      fireEvent.click(screen.getByRole('button', { name: /opravím/ }));
      fireEvent.click(await screen.findByRole('button', { name: 'Vyřešeno' }));
      act(() => notifications.hide('note-resolved-1'));
      const { result } = renderHook(() => useCatalog());
      await vi.waitFor(() =>
        expect(result.current.notes.get(1)?.resolvedAt).toBe('2026-11-26T12:00:00.000Z'),
      );
    });

    it('offers reporting at a line to one signed out, through signing in', async () => {
      localStorage.removeItem('zpevnak.me');
      const sheet = await play(null, []);
      fireEvent.contextMenu(sheet.querySelector('[data-place="1"]') as HTMLElement);
      const items = await screen.findAllByRole('menuitem');
      expect(items.map((item) => item.textContent)).toEqual([
        'Nahlásit chybu',
        'Kopírovat řádek',
      ]);
      fireEvent.click(items[0] as HTMLElement);
      expect(screen.getByRole('status', { name: 'kde' }).textContent).toBe(
        `/login?next=${encodeURIComponent('/?report=1')}`,
      );
    });

    it('goes to the line of a report fixed since, the report no longer on the song', async () => {
      const scrolled = vi.fn();
      Element.prototype.scrollIntoView = scrolled;
      const sheet = await play(
        null,
        [note(1, { kind: 'report', resolvedAt: '2026-11-26T10:00:00.000Z' })],
        { backTo: '/account?tab=notes', note: 1 },
      );
      await vi.waitFor(() =>
        expect(scrolled.mock.contexts).toEqual([sheet.querySelector('[data-place="1"]')]),
      );
    });
  });

  describe('the song’s own comment, not a line to take notes on (D146)', () => {
    const commented = SOURCE.replace('lu lu [A]lu\n', 'lu lu [A]lu\n{c: pomalu}\n');
    const hover = (sheet: HTMLElement, place: number) =>
      fireEvent.pointerMove(
        sheet.querySelector(`[data-place="${place}"]`) as HTMLElement,
        {
          pointerType: 'mouse',
        },
      );
    const asEditor = () =>
      localStorage.setItem(
        'zpevnak.me',
        JSON.stringify({
          id: ME,
          email: 'ja@example.com',
          displayName: 'Já',
          role: 'editor',
          locale: 'cs',
          emailVerified: true,
        }),
      );

    it('offers an editor nothing to change there either: a comment is the source’s (D161)', async () => {
      asEditor();
      const sheet = await play(null, [], undefined, true, commented);
      hover(sheet, 2);
      expect(screen.queryByRole('button', { name: 'Přidat k řádku…' })).toBeNull();
      fireEvent.contextMenu(sheet.querySelector('[data-place="2"]') as HTMLElement);
      const items = await screen.findAllByRole('menuitem');
      expect(items.map((item) => item.textContent)).toEqual([
        'Nahlásit chybu',
        'Kopírovat řádek',
      ]);
    });

    it('offers a player nothing on hover there, and a note on a sung line as before', async () => {
      const sheet = await play(null, [], undefined, true, commented);
      hover(sheet, 2);
      expect(screen.queryByRole('button', { name: 'Přidat k řádku…' })).toBeNull();
      hover(sheet, 1);
      expect(await screen.findByRole('button', { name: 'Přidat k řádku…' })).toBeTruthy();
    });

    it('leaves a note out of the comment’s line menu', async () => {
      const sheet = await play(null, [], undefined, true, commented);
      fireEvent.contextMenu(sheet.querySelector('[data-place="2"]') as HTMLElement);
      const items = await screen.findAllByRole('menuitem');
      expect(items.map((item) => item.textContent)).toEqual([
        'Nahlásit chybu',
        'Kopírovat řádek',
      ]);
    });
  });

  it('opens a note to change as a note: whose it is, no checkboxes (D163)', async () => {
    await play(null, [note(1, { text: 'tiše' })]);
    fireEvent.click(screen.getByRole('button', { name: /tiše/ }));
    expect(await screen.findByRole('heading', { name: 'Poznámka' })).toBeTruthy();
    expect(screen.getByText('Jen pro tebe.')).toBeTruthy();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('opens a TODO to change as a TODO, done its only box, and keeps it one (D163)', async () => {
    await play(null, [note(1, { text: 'naučit se', todo: true })]);
    fireEvent.click(screen.getByRole('button', { name: /naučit se/ }));
    expect(await screen.findByRole('heading', { name: 'TODO' })).toBeTruthy();
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Hotovo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Uložit' }));
    await vi.waitFor(() =>
      expect(
        vi
          .mocked(fetch)
          .mock.calls.filter(([input]) => String(input).includes('notes.update'))
          .map(([, init]) => JSON.parse(String(init?.body))[0]),
      ).toEqual([{ id: 1, text: 'naučit se', todo: true, done: true }]),
    );
  });

  it('writes a TODO as its own kind, not a checkbox on a note (D147, D149)', async () => {
    const sheet = await play(null, []);
    fireEvent.contextMenu(sheet.querySelector('[data-place="1"]') as HTMLElement);
    fireEvent.click(await screen.findByRole('menuitem', { name: 'TODO' }));
    expect(await screen.findByRole('heading', { name: 'Nové TODO' })).toBeTruthy();
    expect(screen.queryByRole('checkbox', { name: 'TODO' })).toBeNull();
    fireEvent.change(screen.getByRole('textbox', { name: 'Text' }), {
      target: { value: 'nacvičit' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Uložit' }));
    await vi.waitFor(() => {
      const sent = vi
        .mocked(fetch)
        .mock.calls.filter(([input]) => String(input).includes('notes.create'))
        .map(([, init]) => JSON.parse(String(init?.body))[0]);
      expect(sent).toEqual([
        {
          songId: SONG_ID,
          kind: 'own',
          playlistId: null,
          text: 'nacvičit',
          todo: true,
          line: { index: 1, text: 'lu lu lu' },
        },
      ]);
    });
  });

  describe('after the walk of the corners (D148)', () => {
    const as = (id: number, role: string) =>
      localStorage.setItem(
        'zpevnak.me',
        JSON.stringify({
          id,
          email: 'ja@example.com',
          displayName: 'Já',
          role,
          locale: 'cs',
          emailVerified: true,
        }),
      );

    it('lets the author of an approved song read a report on it, an editor to fix it', async () => {
      // The song's author (APPROVED.createdBy), who can't change it now it's approved.
      as(99, 'user');
      await play(null, [
        note(1, {
          kind: 'report',
          authorId: 9,
          authorName: 'Bára',
          text: 'má tu být Hm',
        }),
      ]);
      fireEvent.click(screen.getByRole('button', { name: /má tu být Hm/ }));
      expect(await screen.findByText('Nahlásil(a): Bára')).toBeTruthy();
      expect(screen.getByText('Opraví ji editor.')).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Vyřešeno' })).toBeNull();
    });
  });

  describe('questions for the editors (D166)', () => {
    const asEditor = () =>
      localStorage.setItem(
        'zpevnak.me',
        JSON.stringify({
          id: ME,
          email: 'ja@example.com',
          displayName: 'Já',
          role: 'editor',
          locale: 'cs',
          emailVerified: true,
        }),
      );
    const calls = (procedure: string) =>
      vi
        .mocked(fetch)
        .mock.calls.filter(([input]) => String(input).includes(procedure))
        .map(([, init]) => JSON.parse(String(init?.body))[0]);
    const lineMenu = async (sheet: HTMLElement) => {
      fireEvent.contextMenu(sheet.querySelector('[data-place="0"]') as HTMLElement);
      return screen.findAllByRole('menuitem');
    };
    const asked = (fields: Partial<NoteRecord> = {}) =>
      note(1, {
        kind: 'question',
        authorId: 9,
        authorName: 'Pepa',
        text: 'Je tu Hm, nebo D?',
        ...fields,
      });

    it('isn’t offered to a player, who reports a mistake instead', async () => {
      const sheet = await play(null, []);
      expect((await lineMenu(sheet)).map((i) => i.textContent)).not.toContain(
        'Otázka pro editory',
      );
    });

    it('is asked from a line’s menu, saying who will see it, as the server takes it', async () => {
      asEditor();
      const sheet = await play(null, []);
      const item = (await lineMenu(sheet)).find(
        (i) => i.textContent === 'Otázka pro editory',
      );
      fireEvent.click(item as HTMLElement);
      expect(
        await screen.findByRole('heading', { name: 'Otázka pro editory' }),
      ).toBeTruthy();
      expect(screen.getByText(/Uvidí jen editoři/)).toBeTruthy();
      fireEvent.change(screen.getByRole('textbox', { name: 'Otázka' }), {
        target: { value: 'Je tu Hm?' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Zeptat se' }));
      await vi.waitFor(() => expect(calls('notes.create')).toHaveLength(1));
      expect(calls('notes.create')[0]).toEqual({
        songId: SONG_ID,
        kind: 'question',
        playlistId: null,
        text: 'Je tu Hm?',
        todo: false,
        line: { index: 0, text: 'la la la' },
      });
    });

    it('shows on the song with its answers and what’s new; opened, it’s read', async () => {
      asEditor();
      const answers = [
        {
          id: 5,
          authorId: 8,
          authorName: 'Jana',
          text: 'Spíš D.',
          createdAt: '2026-11-25T11:00:00.000Z',
          updatedAt: '2026-11-25T11:00:00.000Z',
        },
      ];
      await play(null, [asked({ answers, unseen: true })]);
      const mark = screen.getByRole('button', { name: /Je tu Hm, nebo D\?/ });
      expect(mark.textContent).toContain('1\u00a0odpověď');
      expect(mark.textContent).toContain('nové');
      fireEvent.click(mark);
      expect(await screen.findByText('Spíš D.')).toBeTruthy();
      expect(screen.getByText(/Ptá se: Pepa/)).toBeTruthy();
      await vi.waitFor(() => expect(calls('notes.seen')).toEqual([{ id: 1 }]));
    });

    it('is answered from its dialog, as the server takes it', async () => {
      asEditor();
      await play(null, [asked()]);
      fireEvent.click(screen.getByRole('button', { name: /Je tu Hm, nebo D\?/ }));
      fireEvent.change(await screen.findByLabelText('Odpověď'), {
        target: { value: 'Hm, určitě.' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Odpovědět' }));
      await vi.waitFor(() =>
        expect(calls('notes.answer')).toEqual([{ noteId: 1, text: 'Hm, určitě.' }]),
      );
      // Nothing new in it: no read sent.
      expect(calls('notes.seen')).toEqual([]);
    });

    it('takes "Probráno" back with one tap, sending nothing', async () => {
      asEditor();
      await play(null, [asked()]);
      fireEvent.click(screen.getByRole('button', { name: /Je tu Hm, nebo D\?/ }));
      fireEvent.click(await screen.findByRole('button', { name: 'Probráno' }));
      expect(
        await screen.findByText('Probráno. Otázka zmizela z písničky.'),
      ).toBeTruthy();
      expect(screen.queryByText('Je tu Hm, nebo D?')).toBeNull();
      fireEvent.click(await screen.findByRole('button', { name: 'Beru zpátky' }));
      await vi.waitFor(() => expect(screen.getByText(/Je tu Hm, nebo D\?/)).toBeTruthy());
      expect(calls('notes.resolve')).toEqual([]);
    });

    it('lets its asker change or delete it there; another editor only answers', async () => {
      asEditor();
      await play(null, [asked({ authorId: ME, authorName: 'Já' })]);
      fireEvent.click(screen.getByRole('button', { name: /Je tu Hm, nebo D\?/ }));
      expect(await screen.findByRole('button', { name: 'Upravit otázku' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Smazat' })).toBeTruthy();
    });
  });
});
