# Notes for everyone, and comments back in the source

**State:** ongoing. Agreed with Tadeáš on 2026-12-04 (his picks, all four); built as one slice
(D161), waiting for his go to deploy.

## Why

Tadeáš wanted a remark on the last line of the last chorus ("fade out here"). A comment written
into the song from the song view (D145) can't do it: in a chorus repeated with `{chorus}`, it
went above the whole chorus (`before` was the `{chorus}` line, so as not to copy it into every
repeat), and one in the written chorus showed in every repeat. ChordPro has no way to point at
one line inside a repeat. A note can: it is anchored to the line as shown (its place and words,
D135), a repeat's line included.

So the two things a song has for everyone part ways:

- **A comment** is the song's own text, what ChordPro means by it: a heading or an instruction
  that belongs to the song ("Předehra", "2x"). It is written in the source, in the editor.
- **A note "Pro všechny"** is a remark at a line, for everyone who reads the song: "this line 3x,
  fading out". It is a note, not text.

## Decided

1. The line's menu (long-press, right-click, the hover button, ⋯ → "Přidat k řádku…") has
   **Poznámka**, **TODO**, **Nahlásit chybu**, and copying the line. Poznámka's dialog has a
   switch for whom it's for: **Jen pro mě | Playlist | Pro všechny**, only the choices the reader
   has (Playlist while playing from one they may edit, Pro všechny when they may change the
   song), and no switch at all when there's one.
2. **"Komentář do písničky" goes from the menu, and "Upravit komentář" with it**: comments are
   written and changed in the source. Those already written stay in the text, untouched (pick
   4A).
3. **Who writes a note "Pro všechny":** whoever may change the song (`canChangeSong`: an editor,
   its author while it's theirs to change, a private song's people who edit it) (pick 1A).
4. **Who changes or deletes one:** its author, and anyone who may change the song, as a
   playlist's notes go with whoever may edit the playlist (pick 2A).
5. **Who sees it:** everyone who can read the song, signed in or not. It looks like any note
   (the text's colour on the neutral tint, D139), marked as for everyone, and the setting that
   hides notes hides it too.
6. The editor doesn't list notes beside the source, as the review screen doesn't (pick 3A).

## The model

- `song_notes.kind` gets a fourth value, `song`: no playlist, never a TODO, never resolved (the
  existing constraints hold as they are). A migration widens the check.
- Server (`src/server/notes/record.ts`): `NOTE_SELECT` shows a `song` note to anyone who reads
  the song; `assertCanChangeNote` lets its author or anyone who may change the song change it.
  `notes.create` takes `song` from whoever may change the song.
- Client: `canChangeNote` (`src/client/data/notes.ts`) decides the same, given the song. The
  dialog's new-note kinds become `note | todo | report`, and a note's audience is chosen in it.
  The comment form, its target and the comment-writing code (`chordpro/comments.ts`) go: nothing
  writes into a song from the song view any more.

## As built

- `NotePlace.before` became `sourceLine`: no comment is written from the song view any more,
  and the edit page still shows a report's line by it (D148). `chordpro/comments.ts` went with
  the comment form.
- The dialog's switch is a segmented control under the line it's at; its hint below says who
  will see the note, as before (D149).

## Tests that matter most

- A note "Pro všechny" at a line of a repeated chorus stays at that line of that repeat.
- Who may write it, and the false reject: an author whose song is theirs to change writes one.
- Who sees it: a signed-out reader of the song does; nobody who can't read a private song does.
- Who changes it: its author, an editor; not another reader.
- The menu offers no comment items; the dialog's switch shows only the reader's choices.

## Open questions

None.
