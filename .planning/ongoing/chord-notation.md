# Chord notation: every song says which it uses

**State:** ongoing. Agreed with Tadeáš on 2026-12-18 (option 1 of three). Phase 1 shipped
(D169). Narrows D132's "each song's text keeps its own".

## Why

Prachovské skály is written the Czech way (B for B♭) but has no H in it, so the app read its
`B7` as B natural and showed Czech players `H7`; transposing it went wrong the same way. The
rule was: a song is in Czech notation only if it has an H somewhere, unless it says
`{+notes.system: german}`, which nobody writing a song knows about. And one H added later
flips the meaning of every B already in the song, without anyone seeing it.

## Decided

1. Every song states its notation in its text, `{+notes.system: german}` (H and B) or
   `{+notes.system: common}` (B and Bb). A save writes it; from then on the reading changes only
   when someone changes it.
2. The editor shows it as a field beside Interpret and Štítky, and the field and the text
   follow each other.
3. A text that doesn't say it yet (a new song, a paste) gets a better first guess, which the
   writer sees in the field and can change: an H means Czech; `Bb` means English; otherwise B
   is read both ways and the one that fits one key wins.
4. Existing songs get the line once, through the app's own procedures, written as they read
   today, so nothing changes on a sheet. The songs where the new guess disagrees are listed
   for the owner to go through (Prachovské skály is one).

## Proposed, settle while building

- The line sits at the end of the header, after the tags. Tidying doesn't announce it ("Při
  uložení se zápis uklidí…"): the field already says it.
- A song with neither B nor H reads the same either way; the guess calls it Czech.
- The field: „Značení akordů“, „H a B (české)“ / „B a Bb (anglické)“.

## Phases

### 1. The line on every save, and the field (shipped, D169)

`src/shared/chordpro/notation.ts` (`setNotation`), `tidySource` writes the line with the
reading the text has, the editor's field. The detection stays as it is, so a save changes
nothing on a sheet. The seed songs get the line.

**As built:** an unknown value (`{+notes.system: solfege}`) or another app's name for a system
(`scandinavian`, `dutch`) is rewritten to the reading it gets. The field is a radio pair, not a
segmented control: it has a label and a description like the fields beside it. The server
tests' `SONG` fixture carries the line, as a save writes it.

### 2. Existing songs in production

A one-off script as the owner: `songs.update` with `seenAt` for each song without the line
(the save's tidy writes it). Read, dry-run, apply. It prints the songs where phase 3's guess
would read B the other way.

### 3. The better guess

`detectNoteSystem` (`parse.ts`): H → german, `Bb` → common, otherwise whichever reading of B
fits one key better, a tie (or no B at all) german. Only texts without the line see it.

## Tests that matter most

- A save never changes what a sheet shows: tidy writes the reading the text already has.
- The field writes the line and reads it back; a second line goes.
- Prachovské's chords guess Czech; an English song in E (E, A, B7, C#m) guesses English.

## Open questions

- None yet.
