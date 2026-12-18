import { act, cleanup, fireEvent, renderHook, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import { renderApp } from '#tests/client/render.tsx';
import { describe, expect, it } from 'vitest';
import { putSong } from '../../data/catalog.ts';
import { usePrefs } from '../../data/prefs.ts';
import type { SongRecord } from '../../data/store.ts';
import { cs } from '../../i18n/cs.ts';
import { ChordProEditor, type ChordProEditorHandle } from '../ChordProEditor.tsx';

function Editor({ initial, template }: { initial: string; template?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <ChordProEditor
      value={value}
      onChange={setValue}
      template={template}
      ref={handle}
      actions={null}
    />
  );
}
const handle = createRef<ChordProEditorHandle>();

const SONG = {
  title: 'Jiná',
  status: 'verified',
  createdBy: null,
  source: '{title: Jiná}\nla la',
  updatedAt: '2026-11-27T10:00:00.000Z',
} as unknown as SongRecord;

/** On a phone, the song's details fold under the text (D187): unfolded to reach the fields. */
function openDetails() {
  fireEvent.click(screen.getByRole('button', { name: /Údaje o písničce/ }));
}

function open(initial: string, template?: string) {
  localStorage.setItem('zpevnak.locale', 'cs');
  renderApp(<Editor initial={initial} template={template} />);
  return screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'ChordPro' });
}

describe('ChordProEditor', () => {
  it('offers to convert chords above the lyrics, and converts them', () => {
    const source = open('{title: Píseň}\nC     G\nla la la lo\n');
    fireEvent.click(screen.getByRole('button', { name: 'Převést' }));
    // Tidied in the same step (D150): the notation line a save would write anyway.
    expect(source.value).toBe(
      '{title: Píseň}\n{+notes.system: german}\n[C]la la [G]la lo\n',
    );
    expect(screen.queryByRole('button', { name: 'Převést' })).toBeNull();
  });

  it('converts a paste with section labels the songbook’s way, in one step (D150)', () => {
    const source = open('{title: Píseň}\n[Verse 1]\nC     G\nla la la lo\n');
    fireEvent.click(screen.getByRole('button', { name: 'Převést' }));
    expect(source.value).not.toContain('Verse');
    expect(screen.queryByText(/Při uložení se zápis uklidí/)).toBeNull();
  });

  it('asks for a title only once the paste isn’t on offer for converting', () => {
    open('C     G\nla la la lo\n');
    expect(screen.getByRole('button', { name: 'Převést' })).toBeTruthy();
    expect(screen.queryByText(/Doplň název/)).toBeNull();
  });

  it('offers the next step in the bar with the page’s buttons, which step back meanwhile (D185)', () => {
    localStorage.setItem('zpevnak.locale', 'cs');
    function WithButton() {
      const [value, setValue] = useState('{title: Píseň}\nC     G\nla la la lo\n');
      return (
        <ChordProEditor
          value={value}
          onChange={setValue}
          actions={({ offerOpen }) => (
            <button type="button" data-offer={offerOpen}>
              Odeslat
            </button>
          )}
        />
      );
    }
    renderApp(<WithButton />);
    const bar = screen
      .getByRole('button', { name: 'Odeslat' })
      .closest('div[class*="actions"]');
    expect(bar?.contains(screen.getByRole('button', { name: 'Převést' }))).toBe(true);
    expect(screen.getByRole('button', { name: 'Odeslat' }).dataset.offer).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Převést' }));
    expect(screen.getByRole('button', { name: 'Odeslat' }).dataset.offer).toBe('false');
  });

  it('leaves the text alone when told to', () => {
    const source = open('{title: Píseň}\nC     G\nla la la lo\n');
    fireEvent.click(screen.getByRole('button', { name: 'Nechat' }));
    expect(source.value).toBe('{title: Píseň}\nC     G\nla la la lo\n');
    expect(screen.queryByRole('button', { name: 'Převést' })).toBeNull();
  });

  it('offers nothing for ChordPro', () => {
    open('{title: Píseň}\n[C]la la [G]la lo\n');
    expect(screen.queryByRole('button', { name: 'Převést' })).toBeNull();
  });

  it('says what a save will tidy, and tidies it there and then when asked (D150)', () => {
    const source = open('{t: Píseň}\n{columns: 2}\n{tag:Koledy}\n[C]la la\n');
    expect(
      screen.getByText(
        'Při uložení se zápis uklidí: rozvržení pro tisk pryč, zkratky vypsané celé, mezery a malá písmena v direktivách.',
      ),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Uklidit hned' }));
    expect(source.value).toBe(
      '{title: Píseň}\n{tag: Koledy}\n{+notes.system: german}\n[C]la la\n',
    );
    expect(screen.queryByRole('button', { name: 'Uklidit hned' })).toBeNull();
  });

  it('offers to write a song from the old songbook this songbook’s way, tidied (D151)', () => {
    const source = open('{t: Píseň}\n\n[Ami]la la\n\n{c:REF}\nlo [C]lo\n');
    expect(
      screen.getByText(
        'Zápis jde sjednotit s ostatními písničkami: sloky, refrény a předehry jako sekce, Ami jako Am, úklid zápisu?',
      ),
    ).toBeTruthy();
    // One notice at a time: the tidy waits.
    expect(screen.queryByRole('button', { name: 'Uklidit hned' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Sjednotit' }));
    expect(source.value).toBe(
      '{title: Píseň}\n{+notes.system: german}\n\n{start_of_verse}\n[Am]la la\n{end_of_verse}\n\n{start_of_chorus}\nlo [C]lo\n{end_of_chorus}\n',
    );
    expect(screen.queryByRole('button', { name: 'Sjednotit' })).toBeNull();
  });

  it('keeps the old way when told to, and offers the tidy instead', () => {
    const source = open('{t: Píseň}\n\nla la\n');
    fireEvent.click(screen.getByRole('button', { name: 'Nechat' }));
    expect(source.value).toBe('{t: Píseň}\n\nla la\n');
    expect(screen.queryByRole('button', { name: 'Sjednotit' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Uklidit hned' })).toBeTruthy();
  });

  it('says nothing about tidying a tidy song, nor an empty new one', () => {
    open('{title: Píseň}\n[C]la la [G]la lo\n');
    expect(screen.queryByRole('button', { name: 'Uklidit hned' })).toBeNull();
    cleanup();
    open('', '');
    expect(screen.queryByRole('button', { name: 'Uklidit hned' })).toBeNull();
  });

  it('says what is wrong in the reader’s language, by line', () => {
    open('{title: Píseň}\n{capo: druhý}\n');
    expect(
      screen.getByRole('button', { name: /Řádek 2: Capo „druhý“ není číslo pražce/i }),
    ).toBeTruthy();
  });

  it('warns nothing about a new song not yet written into, until a save asks for the title', () => {
    open('', '');
    expect(screen.queryByText(/Doplň název/)).toBeNull();
    act(() => {
      handle.current?.checkTitle();
    });
    expect(screen.getByText(/Doplň název/)).toBeTruthy();
  });

  it('stops a song without a title, and lets one with a title through', () => {
    open('{title: }\nla la\n');
    expect(handle.current?.checkTitle()).toBe(false);
    fireEvent.change(screen.getByRole('textbox', { name: 'ChordPro' }), {
      target: { value: '{title: Píseň}\nla la\n' },
    });
    expect(handle.current?.checkTitle()).toBe(true);
  });

  it('starts a new song empty, the example as its placeholder, and says a song can be pasted (D186)', () => {
    const source = open('', '');
    expect(source.placeholder).toBe(cs['editor.template'].replace('{songTitle}', ''));
    expect(screen.getByText(/Vlož sem písničku s akordy/)).toBeTruthy();
    fireEvent.change(source, { target: { value: '{title: Píseň}\nla la' } });
    expect(screen.queryByText(/Vlož sem písničku s akordy/)).toBeNull();
  });

  it('starts a song from a search with its title, nothing else to clear', () => {
    const source = open('{title: Kočky}\n\n', '{title: Kočky}\n\n');
    expect(screen.getByText(/Vlož sem písničku s akordy/)).toBeTruthy();
    expect(screen.queryByText(/Doplň název/)).toBeNull();
    expect(source.value).toBe('{title: Kočky}\n\n');
  });
});

describe('ChordProEditor: tags (D118)', () => {
  it('writes the artist typed into its field into the text, as typed (D152)', () => {
    const source = open('{title: Píseň}\n{key: D}\n\nla la');
    openDetails();
    const artist = screen.getByRole('combobox', { name: 'Interpret' });
    act(() => artist.focus());
    fireEvent.change(artist, { target: { value: 'Janek ' } });
    // The space stays in the field, though the text keeps none at a name's end.
    expect(artist).toHaveProperty('value', 'Janek ');
    fireEvent.change(artist, { target: { value: 'Janek Ledecký' } });
    expect(source.value).toBe(
      '{title: Píseň}\n{artist: Janek Ledecký}\n{key: D}\n\nla la',
    );
  });

  it('suggests the catalog’s artists, and writes a known one its way', () => {
    act(() => {
      putSong({ ...SONG, id: 1, artist: 'Janek Ledecký' });
      putSong({ ...SONG, id: 2, artist: 'Janek Ledecký' });
    });
    const source = open('{title: Píseň}\n{artist: }\n\nla la');
    openDetails();
    const artist = screen.getByRole('combobox', { name: 'Interpret' });
    act(() => artist.focus());
    fireEvent.change(artist, { target: { value: 'Ledecký' } });
    expect(screen.getByRole('option', { name: 'Janek Ledecký' })).toBeTruthy();
    fireEvent.change(artist, { target: { value: 'janek ledecky' } });
    act(() => artist.blur());
    expect(source.value).toBe('{title: Píseň}\n{artist: Janek Ledecký}\n\nla la');
  });

  it('says how the song’s B is read, and writes the choice into the text (D169)', () => {
    // E, B7, C#m: a B natural fits the key, so the first guess is English.
    const source = open('{title: Píseň}\n{key: E}\n\n[E]la [B7]la [C#m]la');
    openDetails();
    expect(screen.getByRole('radio', { name: 'B a Bb (anglické)' })).toHaveProperty(
      'checked',
      true,
    );
    fireEvent.click(screen.getByRole('radio', { name: 'H a B (české)' }));
    expect(source.value).toBe(
      '{title: Píseň}\n{key: E}\n{+notes.system: german}\n\n[E]la [B7]la [C#m]la',
    );
    expect(screen.getByRole('radio', { name: 'H a B (české)' })).toHaveProperty(
      'checked',
      true,
    );
    // And back, by the text: the field follows what's typed.
    fireEvent.change(source, {
      target: { value: source.value.replace('german', 'common') },
    });
    expect(screen.getByRole('radio', { name: 'B a Bb (anglické)' })).toHaveProperty(
      'checked',
      true,
    );
  });

  it('writes a tag typed into the tags field into the text, after the header', () => {
    const source = open('{title: Píseň}\n{key: D}\n\nla la [D]la');
    openDetails();
    const tags = screen.getByRole('combobox', { name: 'Štítky' });
    // Focused first, as by a person: Mantine ignores a change to an input without focus.
    act(() => tags.focus());
    fireEvent.change(tags, { target: { value: 'Vánoční' } });
    fireEvent.keyDown(tags, { key: 'Enter' });
    expect(source.value).toBe('{title: Píseň}\n{key: D}\n{tag: Vánoční}\n\nla la [D]la');
  });

  it('shows the text’s tags in the field, and takes a removed one out of the text', () => {
    const source = open('{title: Píseň}\n{tag: Vánoční}\n{tag: Lidová}\nla la');
    openDetails();
    expect(screen.getByText('Vánoční')).toBeTruthy();
    // The pill's × is hidden from the keyboard (Backspace removes a tag there); a tap uses it.
    const remove = screen
      .getByText('Lidová')
      .closest('.mantine-Pill-root')
      ?.querySelector('button');
    fireEvent.click(remove as HTMLButtonElement);
    expect(source.value).toBe('{title: Píseň}\n{tag: Vánoční}\nla la');
  });
});

describe('ChordProEditor: the preview’s diagrams (D132)', () => {
  const source =
    '{title: Píseň}\n{define: Aaddb9 base-fret 1 frets x 0 2 3 2 0}\nla [Aaddb9]la';
  // On a phone, as in jsdom, the preview is one tap away from the source.
  const caption = () => {
    fireEvent.click(screen.getByText('Náhled'));
    return screen.getByLabelText('Diagramy akordů').textContent ?? '';
  };

  it('draws them on the instrument the song view draws them for', () => {
    // On guitar the song's own shape; a ukulele has no such shape (the song defines a guitar's).
    open(source);
    openDetails();
    expect(caption()).not.toContain('bez diagramu');
    cleanup();
    const prefs = renderHook(() => usePrefs()).result;
    act(() => prefs.current.setInstrument('ukulele'));
    open(source);
    openDetails();
    expect(caption()).toContain('bez diagramu');
    act(() => prefs.current.setInstrument('guitar'));
  });
});

describe('ChordProEditor: the song’s details (D187)', () => {
  it('writes the title and the key typed into their fields into the text', () => {
    const source = open('{artist: Nerez}\n\n[Am]la la');
    openDetails();
    const title = screen.getByRole('textbox', { name: /Název/ });
    act(() => title.focus());
    fireEvent.change(title, { target: { value: 'Kočky' } });
    const key = screen.getByRole('textbox', { name: 'Tónina' });
    act(() => key.focus());
    fireEvent.change(key, { target: { value: 'Am' } });
    expect(source.value).toBe('{title: Kočky}\n{artist: Nerez}\n{key: Am}\n\n[Am]la la');
  });

  it('says what is set while folded, and takes a save without a title to the Název field', () => {
    open('{title: Kočky}\n{key: Am}\n\nla');
    expect(
      screen.getByRole('button', { name: /Údaje o písničce/ }).textContent,
    ).toContain('Kočky · Am');
    cleanup();
    open('la la\n');
    act(() => {
      handle.current?.checkTitle();
    });
    expect(screen.getByRole('textbox', { name: /Název/ })).toBeTruthy();
  });
});
