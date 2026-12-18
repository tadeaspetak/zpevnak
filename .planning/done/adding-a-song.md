# Adding and editing a song: safe, clear, one step at a time

**State:** done. Agreed with Tadeáš on 2026-12-18 ("1, 1, 1") after the UX walk of the same
day (`.ux-walk/report-editor-2026-12-18.html`, handover beside it). All four phases built (D183–D187);
phase 1 went live first.

## Why

The editor (/new, /song/:id/edit, and the review screen, which shares it) is the one screen that
doesn't yet feel safe. Tadeáš: "this screen really needs to make people feel safe and confident,
and it's gotta be clear what's happening… keep all the options… it must not be overwhelming".
The walk confirmed his complaint: after a paste the page scrolls down to the text, so the offer
to convert, the warnings and the tidy line all sit off screen above it. It also found that
saving after a conflict quietly overwrote someone else's edit, and that pasting into the example
mixed the song into it.

## Decided

1. **The next step shows in the bar at the bottom** (A1): one strip in the sticky button bar,
   one thing at a time (convert, then the old songbook's way, then warnings, then the tidy), its
   button the one orange one while it is open. Not a toast: toasts time out and would compete
   with the undo toasts (D147).
2. **One page, reordered** (B1): at 1280 the song's details in one compact row (Název, Interpret,
   Tónina, Štítky, Značení akordů), each field writing its line in the text; on a phone the text
   first and the details folded under it; the "V textu písničky jako…" notes behind a small „?“.
   No step-by-step wizard.
3. **A new song starts empty** (C1): the box is empty, the example is its placeholder; from a
   search, just the title line. Replaces D98's template.
4. The walk's smaller fixes go in with them: a stale draft can't overwrite a newer song; „Převést“
   tidies in the same step; no „Doplň název“ before converting; /new with an unconfirmed email
   offers to send the confirmation again; „Zahodit“ a draft has an undo; clearer Czech; an
   editor saving an approved song is told it shows to everyone at once.

## Proposed, settle while building

- A draft remembers the version of the song it started from. Opened on a song that has changed
  since, the editor says so and offers „Vzít aktuální verzi“ (the draft goes) or „Nechat moje
  úpravy“ (the draft is kept, knowingly over the newer song). A save of a stale draft is refused
  as any stale save is (D106). No line-by-line diff for now.
- Warnings in the strip: their count („2 věci k opravě“) opening the list, each still leading to
  its line.

## Phases

1. **Safety and small fixes** (shipped, D183, D184): the draft's base version (F3), „Převést“ tidies (F6), no title
   warning before converting and `{title: }` added when missing (F5), the confirmation link
   (F7), „Zahodit“ with undo (F9), copy (F10), the approved/pending line (F11).

   **As built:** adding `{title: }` when a save finds no title line moves to phase 4, where the
   Název field takes the caret instead. The textarea's placeholder comes with phase 3.

2. **The next step in the bar** (built, D185) (F1): the strip, one notice at a time.

   **As built:** the draft notices (from before, and from before someone else's save) moved into
   the strip too, so nothing waits at the top. `actions` may be a function that hears
   `offerOpen`. The preview dims while a paste waits to be converted.

3. **Starting empty** (built, D186) (C1): the empty box with the example as placeholder; a paste
   fills it.
4. **The details, reordered** (built, D187) (F4/B1): Název and Tónina fields, one row at 1280,
   folded under the text on a phone, the notes behind „?“.

   **As built:** the notes went into „Jak na ChordPro“ rather than behind a „?“ per field: one
   place, already where people look for how the text works. The phone's fold opens without an
   animation. Between 768 and 1200 px the row becomes two. Adding `{title: }` on a save without a
   title (from phase 1) became focusing the Název field.

## Tests that matter most

- A draft started from an older version is refused on save, and taking the current version
  discards it; keeping it saves knowingly (false reject: a fresh draft still saves).
- A paste followed straight away by the convert: the offer is on screen (in the bar).
- An empty /new: a paste fills the box; the title from a search stays.

## Open questions

- None.
