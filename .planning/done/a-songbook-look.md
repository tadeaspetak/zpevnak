# A songbook's look

**State:** done. Shipped as D171, D172 and D173. Direction A chosen by Tadeáš on 2026-12-18, with B's key in a pick and Literata (mockups in
`.ux-walk/mocks/design.html`, not kept in git).

## Why

The app works and reads cleanly, but it looks neutral: grey rules, white, the system font. The
pick from the icon is nowhere inside it. Tadeáš wants it more appealing, still simple, still
built around playing.

## Decided

1. Direction A, "Zpěvník": warm paper instead of white, a serif for the app's name, headings
   and song titles, orange kept for chords and the main call to action (D61 stays).
2. The pick is the logo beside „Zpěvňák“ in the header, and a quiet watermark on home's card.
3. Every song in a list shows its key inside a small pick, in the reader's notation (D132,
   D169): the one place the icon comes back into the app.
4. Simple, around its purpose: the same layout, the same controls; only the look changes.
5. The serif is Literata (Tadeáš, 2026-12-18).

## Proposed, settle while building

- **Paper:** body `#fbf6ee`, cards `#fffdf9`, rules `#eadccb`, ink `#2b211a`, dimmed text a warm
  grey that passes AA (the theme's spec checks it). Dark mode stays dark, warmed a little to
  match (a brown-black rather than Mantine's blue-grey), checked for AA the same way.
- **The serif:** self-hosted, so it works offline and looks the same on Android and Windows:
  Literata (decided) as one variable woff2, about 50 kB,
  precached by the service worker like the rest. Titles and headings only; body text, lists'
  second lines and the song's lyrics stay in the system sans, which is faster to read small.
- **Song view:** the title in the serif; the chorus on a soft tint panel instead of the orange
  rule (a note keeps its own neutral tint, D139); chords as they are.
- **Key in a pick:** song rows on home, a tag's page, search results and a playlist; a song
  without `{key}` shows no pick (never a placeholder). Unapproved songs keep their badge.
- **Playlist:** its songs on one card, numbers in the serif in orange.

## Phases

1. **Paper and type** (shipped, D171) (`theme.ts`, the font, `PageHeader`, the logo in home's
   header): every page at once, nothing moves.

   **As built:** the greys themselves are warmed (Mantine's `gray` and `dark` tuples), not only
   the page, so rules and borders match without touching a component. Names in lists are in
   the serif too (`.name` in `SongRow.module.css`), as the mockup had them. `yarn ux:probe`
   gained `--scheme dark`.

2. **Key in a pick** (shipped, D172) (`SongRow` or wherever rows are drawn; the key from
   `songText`).

   **As built:** an outline pick, not a filled one: a column of filled orange read as a row of
   buttons and outshouted the playlist's „Hrát“ (D61). On `SongRow` only, not in `SongLabel`:
   the editing list and the song picker need the room for the title. Coming from the paper,
   red text (`RED_TEXT`) went a shade darker for AA.

3. **Cards and the chorus** (shipped, D173): home's card watermark, the playlist's card, the
   chorus panel.

   **As built:** the chorus's tint is a pale peach (`#fdeee0`), the most colour it can carry
   with the chords still at AA on it. The watermark is on every `HintCard`, the install card's
   too: both are home's.

Each phase: `yarn ux:probe` at 390 and 1280, light and dark, Czech and English.

## Tests that matter most

- The theme spec's contrast checks pass for the new paper, dimmed text and the brand text on
  it, light and dark.
- A song row shows its key in the reader's notation (a german song's `B` shows as `B` in Czech,
  `Bb` in English) and no pick without a key.

## Open questions

- None yet.
