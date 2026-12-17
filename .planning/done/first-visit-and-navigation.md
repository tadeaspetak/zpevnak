# First visit and navigation

**State:** done. Agreed with the owner 2026-12-17, from the UX walk of 2026-12-16 (every
recommended pick taken). Shipped 2026-12-17 as D167 and D168.

## Why

The owner wants to start spreading the app. A stranger opening zpevnak.cz is told nothing about
what it is: on a phone the only card on home says "install me". The header icons are obvious to
the owner, not to everyone: their names are hover tooltips only, so a phone and a keyboard never
see them. A new account isn't told why it can't make a playlist yet, and "Neschváleno" reads as a
verdict nobody explains.

## Decided

1. An explanation is justified: what Zpěvňák is, that anyone can add songs and playlists, that
   each song is here once and checked by editors.
2. Becoming an editor: "write to me for now" (the owl link). No application flow.
3. Labels beside header icons from 768 px up; on phones words go in the page (the intro card, a
   "Veřejné playlisty" section), the header keeps icons; the song view keeps bare icons. No
   bottom tab bar.
4. Share is `IconShare`, duplicate `IconCopyPlus`.
5. "Neschváleno" stays (D83); the banner explains it and links to About.
6. The new playlist's private option reads "Jen ty a parťáci, které pozveš".
7. The walk's do-now fixes (F4, F7, F9 to F13) as it proposed them.

## Proposed, settle while building

- The intro card shows to signed-out visitors on home only, in the install card's slot: one card
  at a time, the intro first. Hidden per device, like the install card. Never on a playlist or a
  song (the gig/QR path stays free of explanation).
- Home without recent playlists shows up to 3 public ones as "Veřejné playlisty".
- About is one page, `/about`, linked from the intro, the footer and the login/sign-up line.

## Phases

1. **Small fixes** (shipped): tooltips on focus (theme), settings' tooltip, the verify-email alert on
   /playlists, the stray divider, "Playlisty" title on a phone's page, search named "Hledat",
   one playlist glyph, the share and duplicate glyphs, the private option's words.
2. **Explaining** (shipped, D167): the About page, the intro card (`HintCard` shared with the install card),
   "Veřejné playlisty" on home, the footer link, the unapproved banner, login and sign-up lines.
3. **Labels** (shipped, D168): header labels from 768 px up.

   **As built:** settings is named on home only, where it sits above the search box and was
   read as a filter; on other pages it stays an icon beside search, so a long title keeps its
   room. A playlist's pencil says „Upravit“ (its full name stays „Upravit playlist“ for a screen
   reader). With the names beside them, a long playlist title was cut to a few words at 768 px:
   from there up, a page title takes a second line instead. The queue's count moves to the
   named button's corner, clear of its text.

## Tests that matter most

- The intro card: signed out sees it, signed in doesn't, hidden stays hidden; never with the
  install card at once.
- The verify-email alert shows for an unconfirmed account only.
- No divider when a playlist header has no actions.

## Open questions

None left: becoming an editor is "write to me for now" (D167).
