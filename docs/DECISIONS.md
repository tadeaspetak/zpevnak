# Decisions

What has been settled, and why, so nobody (human or agent) re-litigates it without new evidence.
Each entry has a number; cite it (`D7`) when a change touches it. To overturn one, add a new
entry that says which it replaces and what changed.

## Product

- **D1. Only verified songs are trusted, but everyone sees every song.** New songs start
  _pending_ and anyone can see and play them, marked "unverified". Editors verify them or reject
  them with a reason. (2026-11-09)
- **D2. Rejected songs leave the catalog** (search, offline copy, playlists) for everyone except
  their author, who sees the reason and can fix and resubmit (back to pending). Editors find
  them in the queue's Rejected tab. (2026-11-09)
- **D3. Who edits what.** Editors and admins edit any song; an editor's edit keeps the song's
  status. An author edits their own song only while it is pending or rejected. Regular users
  never edit verified songs. (2026-11-09)
- **D4. Editing is ChordPro.** The editor and the review screen edit the ChordPro source beside
  a live preview. No WYSIWYG editor for now. (2026-11-09)
- **D5. No version history.** A save overwrites the song. (2026-11-09) _Replaced by D86._
- **D6. Tags stay in the songs and do nothing** for now: no filters, no tag UI. (2026-11-09)
  _Replaced by D118._
- **D7. Playlists are public or private**, no other sharing. Anyone, signed in or not, can open
  a public playlist. Only the owner changes it, editors included. (2026-11-09)
- **D8. Roles:** user < editor (+ verify, reject, edit any song) < admin (+ assign roles). An
  admin can't change their own role. (2026-11-09)
- **D9. Songs and playlists need a confirmed email**; browsing never needs an account.
  (2026-11-09)
- **D10. Czech and English.** Czech is the source language. Lyrics are never translated.
  (2026-11-09)
- **D11. Start small.** The old songbook is not imported; songs are added (and so verified) one
  by one. The two seed songs are Tadeáš's own verified sheets. (2026-11-09)

## The song view

- **D20. As little as possible around the song.** One toolbar, which slides away while
  scrolling down into the song and returns on scrolling up. The song gets the screen.
  (2026-11-09)
- **D21. Toolbar order:** back, then the song's controls (transpose `− key +`, text size, full
  screen, ⋯), then a divider, then search. Song controls to the left of the divider, the whole
  app to its right. (2026-11-09)
- **D22. The key shows in the chord colour inside an outlined `− A +` pill**, so it can't be
  mistaken for the text-size control. Text size is one typography icon opening a `− 100% +`
  popover, not two A−/A+ buttons, which looked like keys. (2026-11-09)
- **D23. Chord diagrams** show the song's own `{define}`d voicings above the song, names on one
  line. They hide while transposed (the voicings no longer match). The ⋯ menu item is "Chord
  diagrams" ("Diagramy akordů"). (2026-11-09)
- **D24. Transposition keeps the song's note system** (H/B in Czech songs) and is remembered per
  song, per device. (2026-11-09)
- **D25. Two columns only where they fit** (≥ 62em) and only when the song asks (`{columns}`).
  (2026-11-09) _Narrowed by D88; the song's say replaced by D108._
- **D26. The screen stays awake** on a song (Wake Lock). (2026-11-09) _Kept when the browser lets go: D153._

## Navigation

- **D30. Search is the last icon at top right on every page**, song view included. It opens the
  overview with the search box focused. Moving it between pages was tried and rejected: a global
  control must stay in one place. (2026-11-09) _Settings sit beside search, on every page: D113._
- **D31. Back says where it goes**, in its tooltip and accessible name ("Back to Vršek 2026",
  "Back to search results", "Back home"; Czech "Zpět: …", because the preposition would change
  with the noun). Back from a song returns to the page it was opened from; search results keep
  their query. (2026-11-09)
- **D32. Leaving a playlist doesn't end it.** While a playlist is being played, a pill at the
  bottom of other pages leads back to the current song, until closed. (2026-11-09)
- **D33. Playlists sort by when they were last played** on this device. (2026-11-09) _Playlists made or joined count as recent: D111._
- **D34. In a playlist, previous/next** are a bar at the bottom, swipe, arrow keys, and Page
  Up/Down (a page-turner pedal: scroll, and at the end of the song, turn the page). (2026-11-09)
- **D35. The overview focuses the search box only with a fine pointer.** On a phone, focusing
  would throw the keyboard over the playlists the player may have come for. The search icon
  (D30) focuses it everywhere: there, searching was asked for. (2026-11-09)

## Revisions (2026-11-09, second round)

- **D50. The search icon opens a search overlay** over the current page, finding songs and
  playlists (playlists first). Closing it leaves you exactly where you were; a result's back
  arrow returns there. Replaces D30's "opens the overview": the icon's place (last at top right,
  past a divider) stands. `/` opens it anywhere but the overview, whose own box takes it.
- **D51. A "Display" popover** (sliders icon) holds text size, two columns and chord diagrams:
  everything a reader tunes, in one place. Replaces D22's text-size popover and moves D23's
  diagrams switch out of the ⋯ menu. The two-columns switch ("Dva sloupce na širokém displeji")
  shows only on screens wide enough for columns, per device, on by default (D25).
- **D52. The key control is compact and carries a treble clef** (`− 𝄞 A +`), so it reads as
  the key at a glance. _The key itself is no longer a reset button: D89._
- **D53. Settings (language, theme) live behind a cogwheel** on the overview, in a dialog. Not on
  the account page, not at the foot of the overview.
- **D54. Every page header: page actions, a divider, search.** No ⋯ menu on the playlist page:
  pencil (edit) and trash directly.
- **D55. Playlists are reordered by drag and drop**, by a grip handle (touch and keyboard).
- **D56. One page column (48rem) for every page but the song view.** The overview's sections have
  bold headings on a rule, with more space between sections.
- **D57. Back returns to the page that linked in** wherever a page is reachable from several
  places (the queue from the overview or the account; a song from anywhere), and says so.
- **D58. Full screen: a toolbar button on wide screens, a ⋯ menu item on phones.** Never both.

- **D59. No key line under the artist.** The toolbar shows the key and changes it; the line
  repeated it. A capo, which the toolbar doesn't show, keeps its line.

- **D60. The back arrow goes one level up, to a fixed parent; the browser's back is history.**
  Replaces D57 and D31's "back returns to the page it was opened from", which made the arrow a
  second browser-back whose destination you couldn't predict (song → search → song → ← went to
  the first song). Parents: a song in a playlist being played → the playlist; any other song →
  the overview, keeping the search it was found by; playlist → playlists; playlists, account,
  queue, new song → overview; review → queue; users → account; edit song → the song. Context
  survives where it's built for it: the playlist pill (D32), the overview's query, the search
  overlay (D50). The queue has one entry, the overview's checklist icon. The tooltip still says
  where the arrow goes. (2026-11-09)

- **D61. One orange.** Filled orange is the primary action (the only one on a page is
  primary too); secondary actions are the neutral outline; destructive secondaries the red
  outline. No light (tinted) orange anywhere: in dark mode it turns rust brown, reads as an
  error and clashes with the filled orange. Alerts take the colour of their meaning (green
  success, yellow warning, red error) and default to neutral grey; badges are neutral unless
  they mean something. (2026-11-09) _Its shade: D103._

- **D62. Editors approve: "Schválit" / "Approve"**, not "Ověřit", which reads like sending a
  song off to be verified. (Superseded in part by D83: the badge says "Neschváleno" too.)
  The review's actions sit together bottom right, primary last (Zamítnout · Uložit · Schválit),
  in a bar that stays on screen. (2026-11-09)
- **D63. The queue icon shows how many songs wait**, counted from the device's catalog (no
  request; right offline). (2026-11-09)

- **D64. Picking songs for a playlist is a checklist.** Each result is in the playlist or not
  (✓ or +). ↑ ↓ move the highlight (the first result is highlighted as you type), Enter
  toggles: adding and removing are symmetric, and a second Enter undoes the first. Removing
  takes out the song's last appearance. Space stays a space in the search box (searches have
  several words); on the list, reached by Tab, Space toggles. After a toggle the search text is
  selected, so typing starts the next search and the arrows carry on: the same whatever the
  number of results. (2026-11-09)
- **D65 (replaced by D70).** ~~Playlists page: "Moje" and "Od ostatních"~~ when signed in (your public playlists are
  yours, marked with a globe, not repeated under the public ones); "Veřejné playlisty" signed
  out. (2026-11-09)
- **D66. Outline buttons use their colour's text shade** (scheme-aware): Mantine's dark-mode
  outline is the palest shade, so a red outline read as white. (2026-11-09)

- **D67. Addresses say what they are, id first:** `/song/2-lajla-tov-…`, `/playlist/1-vrsek`,
  `/playlist/1-vrsek/2`. The id is what the app looks up; the slug is for people reading a
  shared link. Slugs aren't unique and don't need to be: two playlists called "Vánoce" are
  `/playlist/4-vanoce` and `/playlist/9-vanoce`, not `vanoce-2`. A renamed playlist's old links
  keep working, and a bare or stale address is corrected in place. Pure unique slugs were
  considered and rejected: they need site-wide uniqueness and break, or need remembering, on
  every rename. (2026-11-09)

- **D68. Playlists are collaborative.** The owner shares an invite link; whoever opens it
  signed in joins as a collaborator (no user search: it would reveal who has an account). The
  owner sees who joined, removes people, and can replace the link (the old one stops; joined
  people stay). Collaborators add, remove, reorder and rename; only the owner deletes, changes
  visibility and manages people. Collaborators can leave. Joining needs an account, editing a
  confirmed email. The invite token never syncs to collaborators' devices. (2026-11-09)
- **D69. Edits are operations, not whole lists** (add / remove / move, naming their song), applied
  by the server to the playlist as it is now, under a row lock: two people editing at once both
  keep their change. The device shows each change at once with the same code. Updates from
  others arrive as D72 says. The player stays on the song being played
  when the list changes under it; a song taken out stays on screen, flagged, and next is the
  song that followed it. (2026-11-09)
- **D70. Playlists page: one list, most recently played first,** as a table (playlist · role ·
  visibility, "sdíleno (n)") where it fits and rows with the same facts on a phone. Role is
  Vlastník / Spolupracovník, or "od {name}" for someone else's public playlist. (2026-11-09)
- **D71. `next` survives signing up:** an invite link sends a signed-out visitor to log in or
  sign up with `next`; sign-up returns there at once, and the confirmation email's link carries
  `next` too. Only paths inside the app are followed. (2026-11-09)

- **D72. No polling.** A playlist page loads its playlist fresh once, when it opens; nothing
  refreshes on a timer or on returning to the app. Polling every 30 s was ~1,000 requests in a
  two-hour session on four tablets, for nothing most of the time, and still too slow for
  editing together. Bring live updates back only if a real need shows, and then as something
  fast (push), not a faster timer. The catalog sync is D74. Replaces D69's 30 s refresh. (2026-11-09)
- **D73. A table row is one target.** The whole row opens the playlist; the title stays the one
  link, for keyboards. (2026-11-09)

- **D74. The catalog syncs when the app starts and when someone signs in or out**, nothing
  else: no timer, no sync on returning to the app. To see what others changed, there's a refresh
  button (↻, "Načíst novinky") at top right on the overview and on every playlist page, for
  anyone who can see it; on a playlist it fetches that playlist and the catalog. It works the
  same in an app installed to the home screen, which has no reload (no ⌘R, no pull-to-refresh),
  and keeps the reader where they are. Offline, it is greyed out. (2026-11-09)

- **D75. New app versions:** a device checks when the app starts and reloads itself onto a new
  version once installed. The refresh button (D74) asks too, so a tablet left open for days
  updates when someone taps ↻, and the reload comes when it was asked for. Verified on a local
  production build: ↻ moved an open page from one version to the next. (2026-11-09)

- **D76 (replaced by D77).** ~~A rejected song is hidden, not deleted~~, in playlists too: to everyone but its author
  it isn't in the list, the count or the player (numbers close up: 1 → 2 → 3, no gaps). It stays
  in the playlist's data, in its place, and comes back there once fixed and approved. Its author
  sees it, marked rejected. The server leaves hidden songs out of the playlist it sends, and
  applies a person's edits to the list as they see it, keeping hidden songs after the song they
  followed. The device's catalog hands out playlists of playable songs only, so the count, list
  and player always agree. No "a song is hidden" note for others (the owner's call). Removing a
  rejected song from every playlist was rejected: it would rewrite others' setlists for good.
  (2026-11-09)

- **D77. Rejected means "out of search, marked everywhere else".** A rejected song can't be
  found (search, the song lists, adding to a playlist) except by its author, who has to fix it.
  It stays in every playlist, in its place, counted and playable, marked "Zamítnuto" in the list
  and in the song view; anyone can open it by its link. The reason is for the author and
  editors; others see that it waits to be fixed. Nobody's playlist changes. Replaces D2's
  "leaves the catalog" and D76. (2026-11-09)
- **D78. Deleting a song is real and final:** the row, its place in every playlist, and every
  device's copy (through `song_deletions` on the next sync). Editors delete any song; an author
  their own until it is approved. The one change to others' playlists that isn't theirs, so the
  confirmation says how many playlists lose the song. In the song's ⋯ menu and on the review
  screen. (2026-11-09)

- **D79. Playlist details by who's looking.** Search results and the overview show a playlist
  briefly: its songs and whose it is ("3 písničky · od Tadeáš"), or the viewer's own role. The
  playlists page adds visibility, and for the playlist's own people how many souputníci it has;
  the server sends that count to nobody else. Replaces D70's "shared (n)". (2026-11-09) _"od {name}" became "Vlastník: {name}": D111._ _Playlists are grouped by whose, and someone else's names the owner alone: D112._
- **D80. Collaborators are souputníci** (listmates in English, made up on purpose: "bandmate"
  would claim band membership): a songbook with attitude, not an
  office. The role is Souputník / Listmate, the people dialog is Souputníci / Listmates, and an invite reads
  "{owner} tě zve, ať se přidáš k playlistu". (2026-11-09) _The dialog is "Sdílení" now, with "Souputníci" a section in it: D111._

- **D81. Changing a rejected song sends it back for review**, whoever changes it, an editor or
  admin too (their own song included): the rejection was of the old text. Edits keep a pending
  or verified song's status. (2026-11-09) _An editor sends an approved song back for review
  from its ⋯ menu: D165._
- **D82. A song's state sits at the top of the song, in two strengths:** not yet approved is a
  quiet one-line grey banner; rejected is a red banner (the reason for its author and editors,
  "waiting to be fixed" for others). It used to be a line at the foot of the song. (2026-11-09)
- **D83. One verb: schválit / approve.** The banner says "Tuhle písničku zatím nikdo neschválil",
  the badge "Neschváleno" / "Not approved", the opposite "Schváleno" / "Approved", matching the
  editor's "Schválit" (D62). Subtle buttons hover neutral, never in tinted orange (D61): the
  overview's Log in button is the neutral outline, like the icons around it. (2026-11-09)

- **D84. Display: chords on, diagrams off by default.** A Chords switch (Akordy) hides the
  chords to sing along: chord rows go, and sections with nothing to sing (an intro) go whole.
  Diagrams are off by default, for the few who need an unusual voicing, and can't be on while
  chords are hidden or transposed. (2026-11-09)
- **D85. Small consistencies:** a song's status banner is as wide as the song; a dialog's title
  is a real heading (set once in the theme); "Nahlásit chybu" shows only to people who can't
  edit the song themselves; delete asks "Opravdu chceš smazat …? Nejde to vzít zpátky."
  (2026-11-09) _"Nahlásit chybu" writes a report in the app now, not an email: D143._

- **D86. Every song keeps its versions** (replaces D5), recorded quietly before anyone uses the
  app, so credits, suggested changes and rollback can be built on them later
  (`.planning/ongoing/song-history-credits-suggestions.md`). A version is the text as stored,
  with its title, artist, who saved it and when, and a kind: `create`, `edit` (a save that
  changes the text; one that doesn't records nothing, so opening and saving earns no credit) or
  `approve` (every approval, edited or not: it pins the approved text and who approved it).
  Rejecting changes no text and records none. Versions go with a deleted song (D78) and stay
  when their author's account goes. Songs from before had one `create` version backfilled from
  their current text, dated and credited as when they were added; the seed's songs have no
  author, so neither do their versions. All are kept: a song is a few kB. (2026-11-10)
  _Rejecting records a version since D102 (`reject`); an approval taken back is `unapprove`:
  D165._
- **D87. Taking someone out of a playlist is one tap, undone by one tap.** The owner's × removes
  the listmate at once; a toast at the bottom (at the top it would cover the dialog) says
  "{name} už v playlistu není" with "Beru zpátky" for 8 seconds. Undo puts them back as they
  were (their join date too). The server keeps every removal (`playlist_collaborator_removals`)
  and restores only someone this playlist's owner removed in the last 10 minutes, so undo can't
  add anyone else. No confirmation dialog: an undo costs the rare mistake a tap instead of every
  removal. (2026-11-10) _Deleting a note the same way: D139._ _Every toast at the bottom: D147._

From the first UX walk of the song view and a playlist session (2026-11-10): _In the dialog the removed row offers the undo; the toast after it closes: D111._

- **D88. Two columns only when the song can be read whole in them** (narrows D25). On a wide
  screen a song is laid out in columns only if, with the song's top at the top of
  the screen, no text runs past the bottom or under a bar fixed there (the playlist bar, or the
  pill: a line may end beside the pill). The title, artist and toolbar don't count: they scroll
  and slide away. Otherwise columns would send the reader back up mid-song for the second one.
  It's measured on the text of a hidden copy in columns, so smaller text, a taller window, full
  screen, hidden chords or closing the pill can bring the columns on, and larger text takes
  them off. The switch says so: "Jen pokud se celá písnička vejde na obrazovku. Pokud je to o fous, zkus
  zmenšit písmo!"
  If this keeps surprising people, the fallback is a plain switch. (2026-11-10)
- **D89. The key shows whether the song is transposed, and is the way back.** In the song's
  own key, the key between − and + is a plain label: a tap does nothing (it used to reset
  silently). Transposed, a remembered transposition too (D24), it is a filled orange button,
  the one filled thing in the toolbar: a tap goes back to the song's key, and its tooltip names
  it ("Zpět na A"). Tried and dropped the same day: an offset beside the key ("Bm −3", busy and
  wider), an orange edge on the pill (too easy to miss), reset only in the ⋯ menu (nobody finds
  it there). The control is squared off (a small radius, not a pill) with room around the key,
  so the filled key reads as a key, not a blob. Hidden chords show as a dot on the Display icon; a disabled diagrams switch says
  why ("Jen se zapnutými akordy" / "Jen v původní tónině"). (2026-11-10)
- **D90. Keys belong to what's open.** Esc and the arrows act on the song only when no menu,
  popover or dialog has them: Esc in the ⋯ menu closes the menu and stays on the song.
  (2026-11-10)
- **D91. A wrapped lyric line hangs indented,** so on a phone its leftover words don't read as
  the song's next line. (2026-11-10)
- **D92. The playlist page shows where the player is:** the current song has an orange edge and
  number, and Hrát reads "Pokračovat" when it carries on mid-playlist. The pill's close button is
  full size. (2026-11-10)
- **D93. A tap on the song hides the toolbar, or brings it back,** for when things get tight,
  like an e-book reader. Scrolling still hides and shows it as before, and takes over again
  after a tap. No button for it: the phone toolbar has no room. A tap on a link or button, the
  end of a text selection, or a swipe to the next song doesn't count. (2026-11-10) _The playlist bar goes with it: D109._ _No longer a tap: the bars follow scrolling alone, D158._
- **D94. Chords above the lyrics are converted, on offer.** Text pasted from chord sites puts
  chords on a line of their own; the editor spots such lines and offers "Převést do ChordPro?".
  Converting puts each chord inside the line below at its column, turns `[Verse 1]`, `Refrén:`,
  `R:`, `2.` into sections, `Capo 2` into `{capo: 2}`, and a heading of one or two lines into
  title and artist. It is typed in like a paste, so undo takes it back; "Nechat" keeps the text
  as it is. In the shared editor, so new, edit and review all have it (D4 stands: still
  ChordPro). (2026-11-10) _A song in the old songbook's way, offered this one's way: D151._
- **D95. Unsaved ChordPro is a draft on the device,** one per page and song, kept as it is
  typed: the back arrow, search, a reload or a flat battery don't lose it, and the page says
  "Neuložené úpravy z minula" with a way to throw them away. Saved, approved or rejected, the
  draft is gone. No "leave the page?" prompt: the draft covers more. Rejecting warns that the
  editor's own unsaved edits go with it. (2026-11-10)
- **D96. The review queue goes forward.** After approving, rejecting or skipping (⏭ beside
  "2 / 4"), the song that followed opens, wrapping round at the end; a skipped song comes back
  only after the rest. Toasts name the song ("Schváleno: Koleda"). The review screen says who
  added the song and when. (2026-11-10)
- **D97. A rejected song shows how to fix it:** an "Opravit" button in its red banner for whoever
  may fix it, the banner again above the editor, and the button there says "Uložit a poslat ke
  kontrole" (D81). For "jiný důvod" the editor's note is the reason. (2026-11-10)
- **D98. The editor around the text.** Parser warnings are codes the editor translates
  ("Řádek 9: {foo} tu neumíme…"), and each leads to its line. A missing title stops the save
  and puts the caret in `{title: }`, rather than a server error; the untouched template isn't
  warned about. The buttons sit in a bar that stays on screen. The cheat sheet is four examples,
  each with what it does. A search that finds nothing offers "Přidat „…“ jako novou písničku",
  started with that title; from a playlist's song picker the new song goes into the playlist
  too. `/new` waits to know who is signed in before sending anyone to log in. (2026-11-10) _A new song starts empty, the example its placeholder: D186._
- **D99. Side by side, the editor's panes are as tall as the window** and scroll on their own;
  the preview shows the section the caret is in, moving only when it is out of sight. On a
  phone, unchanged: one at a time, and the page scrolls. (2026-11-10)
- **D100. An author hears about a rejection by email,** once, in their language: why (for
  "jiný důvod", the note), and a link to fix it. Nothing on approval. Not to an editor
  rejecting their own song. A mail that fails is logged; the rejection stands. (2026-11-10)
- **D101. No rejection reason is preselected,** and "jiný důvod" needs a note, checked on the
  server too: a reason nobody chose, or "other" with nothing said, tells the author nothing.
  No "not ChordPro" reason: the converter (D94) covers that. (2026-11-10)
- **D102. A rejection is a version** (kind `reject`, with its reason and note; extends D86). The
  song forgets it once fixed (D81); its history doesn't. So the queue says "opraveno po
  zamítnutí" and the review screen shows what was asked last time. Queue rows and the review
  screen also name the playlists a song is in, from the editor's catalog. (2026-11-10)
- **D103. The brand orange passes AA** (D61 stands; this is its shade). One palette in `theme.ts`, built
  round #C2410C: buttons are filled with it in both schemes (white on it 5.2:1; Mantine's
  orange was 3.6:1 light, 2.2:1 dark). As text it is `--brand-text`, a lighter shade on dark;
  chords use it too. In one place so it can change, or become a setting: in the owner's
  words, "I'm in no way attached to the colours at this point". The app icons keep their old
  orange until they are redrawn. On `/join`, sign-up is the primary button: someone opening
  an invite is most likely new. (2026-11-10)
- **D104. One rule for who may change a song, shared** (`canChangeSong` in `src/shared/songs.ts`):
  the server's update and delete and the client's edit and delete buttons ask the same function.
  Saves lock the song's row and decide on it inside their transaction, so two saves take turns.
  (2026-11-10)
- **D105. Theme first, then one small component.** Defaults that hold everywhere live in the
  theme (`ActionIcon` subtle and grey, `Badge` neutral, `Alert` grey and light); what a theme
  can't do gets one shared component (`IconButton`: an icon with its tooltip and name;
  `ConfirmModal`; `SongLabel`; `PageLoader`), never a copy per page. Breakpoints are the
  theme's (`useWide`, `usePhone`, `$mantine-breakpoint-*`). (2026-11-10)
- **D108. Columns are the reader's, for any song** (replaces D25's "when the song asks").
  How many columns is presentation: it depends on the screen and the reader, not the song, and
  the fit check (D88) already decides better than a line in the source. Every song on a wide
  screen goes into two columns when it fits and the reader has them on (the switch is always in
  Display). `{columns: n}` is accepted and ignored; `{column_break}` stays, as the author's word
  on where a song splits well. (2026-11-10) _`{column_break}` goes too, with the rest of a printed page: D150._
- **D109. The playlist bar goes away with the toolbar,** on the same tap or scroll (D93), for
  just the song: swipes and the arrow keys still go to the previous and next song. Out of the
  way it no longer counts against two columns (D88): the check runs again once a bar has slid,
  so a song that fits without the bar goes into columns, and back to one when the bar returns.
  The page keeps its bottom padding, so hiding never shortens it mid-scroll. (2026-11-11)
- **D110. Playlists and sharing, from the third walk.** Any member, a confirmed email or not,
  opens Souputníci to see who's in and to leave (with D68); the unconfirmed are told why they
  can't edit, with a resend button right there (`VerifyEmailAlert`). Someone taken out of a
  playlist leaves its editor. A new invite link asks first and then says the old one is dead.
  The way back to the playlist being played floats on the playlists page and other playlists'
  pages too (D32). Rename saves on Enter; an emptied name comes back. Joining and leaving say so.
  Deleting says what goes (listmates lose it) and what stays. Every dialog's and toast's close
  button is named, and moving a song is announced, in the reader's language. (2026-11-11)
- **D111. Sharing in one place, and one tap back for songs too** (the owner's picks from the
  third walk). The dialog is **Sdílení**: the owner first sets **Kdo ho vidí** (the public
  switch, moved out of the editor, and when public a link just to look), then **Souputníci**
  (the invite link, the people). Links go out through the phone's share sheet where there is
  one, else a copy. A public playlist's invite page also offers "Jen se podívat". A listmate
  removed while the dialog is open stays as a greyed row with "Beru zpátky" (the keyboard can
  reach it there); closing the dialog hands the undo to a toast. Removing a song shows "… je z
  playlistu pryč · Beru zpátky" and undoing puts it back in its place (`add` takes `at`).
  "Přidat písničky" is under the list whenever the viewer may add. On a phone a playlist's name
  is the page's first line, not squeezed into the header. A playlist made or joined on this
  device is among the recent ones on the overview. The owner is "Vlastník: {name}".
  (2026-11-11)
- **D112. Playlists are listed by whose they are,** not in a table: **Moje**, **Sdílené se
  mnou**, **Veřejné** (empty ones left out), the most recent first in each. Under the name: the
  songs; for someone else's, the owner's name alone (as an artist under a song); for one's own,
  the listmates when there are any. Public is a small globe; private, the normal case, is
  unmarked. The same line wherever a playlist shows (`playlistFacts`). (2026-11-11) _An
  unlisted playlist is marked with a link, and someone else's is in no list: D156._
- **D113. One settings panel, everywhere; sharing in boxes; the account in tabs.** The sliders
  icon beside search on every page opens every setting on this device: how songs are shown
  (size, chords, columns, diagrams), full screen as a switch (so it says whether it's on; the
  separate icon left the song toolbar), and language and look. The sharing dialog sets who sees
  the playlist with Soukromý | Veřejný, then gives each link a box saying what it gives: an eye
  for "Odkaz na prohlížení", a pencil for "Pozvánka pro souputníky", under the listmates; the
  link shows small, so a new one visibly replaces the old. The account page puts log out beside
  the name; admins get tabs, "Moje písničky" and "Uživatelé" (the old users page; its address
  redirects there). (2026-11-11) _Everyone gets tabs, notes among them: D139._
- **D114. The sharing dialog, plainer** (refines D111, D113). Titled with the playlist
  ("Sdílení playlistu „…“"). Each link is a read-only field named by what it gives (an eye:
  "Odkaz na prohlížení"; a pencil: "Odkaz pro souputníky"), with a copy button inside it; no
  share sheet. "Souputníci" is a heading with a sentence under it, then the people, then what
  the invite does and its field, where a second icon makes a new link. That asks first, in a
  small popover on the button, rather than offering an undo: the old link is dead for everyone
  it was sent to, and taking it back would need the server to keep it. (2026-11-11)
- **D115. The sharing dialog, settled; listmates are "parťáci" in Czech** (refines D114, D80).
  "Viditelnost" first: Soukromý | Veřejný, each saying what it means inside the switch ("Vidí
  ho jen parťáci" / "Vidí ho kdokoliv i bez přihlášení"); a listmate sees it too, read-only.
  Under it, always, "Odkaz na playlist" (private, it still takes parťáci straight in). Then
  "Parťáci" with its sentence, the people in one box on one line each (only the owner marked),
  and "Odkaz pro parťáky" with what it does between its name and the field. "Souputník" read
  stiff; English keeps "listmate". Every dialog's header is tinted and ruled, in the theme.
  Elsewhere: full screen is an app setting, not a song one; a new song's untouched example
  says a song can just be pasted (and clears it); roles use the device's own picker; home shows
  3 recent songs and 3 recent playlists. Czech copy says "kdokoliv". (2026-11-12) _A playlist
  made Veřejný is unlisted unless listed: D156._ _Before any playlist was played, 3 public ones:
  D167._
- **D116. "Načíst novinky" is in the settings, on every page** (refines D74). A full button at
  the bottom of the popover, which also gets the playlist being played; the song view in an
  installed app has no reload otherwise. The icon stays only on a playlist's page, where a
  bandmate's change matters most and one tap beats two; home loses it. (2026-11-12)
- **D117. "Načíst novinky" only in the settings; users listed by rank** (refines D116, D113). The
  icon on a playlist's page goes too: one place for it, and the toolbar stays for the playlist's
  own actions. The settings fetch the playlist on the page as well as the one being played. The
  admin's list of users: the viewer first, then admins, editors, users, each by name (the id
  breaks ties, so the order never shuffles). Changing a role moves the row, on purpose: the list
  shows who holds which rank. (2026-11-12)
- **D118. Tags find songs** (replaces D6; for the Christmas carols). A tag is a `{tag: …}` line
  in the song's text, the only truth (D4), so whoever may edit a song tags it (D3) and the
  device reads tags from the source it already has: no column, no API, offline. One tag is every
  spelling with the same slug ("Vánoční", "vanocni"), shown as most songs spell it; the editor's
  tags field suggests the catalog's tags and writes a known one its way, so the list doesn't
  split. Tags are free, not a list someone manages, and never translated (like lyrics, D10).
  Search matches them (a row per matching tag, and the tag a song was found by); a tag's page
  (`/tag/vanocni`) lists its songs A–Z, and a song opened there goes back to it, as one opened
  from search results does (D60). Tags show as chips on home and in the song's ⋯ menu, never on
  the sheet (D20). (2026-11-22) _Kept in the text after a look at every directive, and what a tag is for: D150._
- **D119. A transposed key can become the song's own.** Whoever may edit the song (D78) finds
  "Uložit v tónině {key}" in the ⋯ menu while it's transposed: the text is rewritten in that key
  (chords and `{key}`, in the song's notation; tabs as written; `{define}` diagrams dropped, the
  dialog says so) and saved as an ordinary edit, a version (D86) checked against `seenAt` (D106).
  A transposition kept on a device remembers the pitch the song started from (its key, or its
  first chord), so after such a save every device still plays it where its player put it. Not
  a key per playlist: a third layer of keys, for a need not yet seen. (2026-11-23)
- **D120. Tags stand beside the artist** (refines D118). Under a song's title, in every list and
  on the sheet: "Lucie Bílá | Pohádky", or the tags alone for a song with no artist. A category
  is a tag, never an artist: "Koledy" and "Písničky z pohádek" became tags and left the artist
  field. Search results no longer name the tag that found a song; the line under it does.
  (2026-11-23)
- **D121. From an unchecked song straight to its review.** An editor sees "Zkontrolovat" in the
  quiet "nobody has approved this song yet" line (D82) and lands on the song's review screen, not
  the queue to find it in. Everyone else sees the line alone. (2026-11-23)
- **D122. Every chorus is labelled "Refrén"**, the first as much as a repeat (`{chorus}`), unless
  the song names it itself. Only repeats used to say so, and the first chorus had the bar alone,
  which doesn't explain itself. (2026-11-23)
- **D123. A review opened from the song returns to the song** (refines D121, D60). Approving or
  rejecting goes back to it, not on to the next song in the queue, and the back arrow says
  "Zpět: {title}". There is no skip: that walks the queue. From the queue, nothing changes.
  (2026-11-23)
- **D124. Adding to a playlist is a checkbox per playlist.** Ticked: the song is in it; a tap
  switches it in (at the end) or out (its last appearance, as the playlist's own picker does,
  `toggleOp`), and the dialog stays open. A new playlist with the song still closes it, with a
  toast. Before, tapping a playlist that had the song added it a second time. (2026-11-23)
- **D125. A shared link says what it leads to.** Link previews (WhatsApp, Messenger) don't run
  the app, so the server writes the page into the shell's `og:title` and `og:description`
  (`pages.ts`): an invite ("Pozvánka do playlistu „Vánoce“", who invites), a song (title ·
  artist), a playlist (name, owner, how many songs), a song in a playlist (its title, its place).
  A previewer is signed out, so pages load as nobody through the app's own rules: a private
  playlist, or a song inside one, keeps the app's own preview. An invite is the permission
  itself, so it shows what the join page shows. Czech, the shell's language: a previewer brings
  no reader to choose another. Names never follow a preposition (Czech would decline them). The
  tab title stays the app's. Development serves pages the same way (Vite in `custom` mode).
  (2026-11-23) _A QR code's page previews as what it opens: D155; an unlisted playlist as a
  public one: D156._
- **D126. Someone in a playlist edits it or only reads it.** Three roles: the owner, **Může
  upravovat** (collaborator: the songs and the name, as before) and **Jen čte** (viewer: sees
  it, private too, sees who else is in it, may leave). Phrases, not nouns, so nobody needs the
  app's lingo; "parťáci" are everyone in it. Two invite links, **Odkaz pro úpravy** (the old
  link, so links already sent do what they did) and **Odkaz pro čtení**, each replaced on its
  own; the join page says which. A link never takes editing away; a link to edit makes a reader
  a collaborator. The owner changes anyone's role in Sdílení (the device's own picker), and an
  undone removal puts the person back in their role. In code `collaborator`/`viewer`, not
  "editor", which is a role in the whole songbook. First phase of
  `.planning/done/private-songs-and-roles.md`. (2026-11-23)
- **D127. A song can be private.** Public stays the default; on a new song, "Soukromá, jen pro
  mě" keeps it the author's own. A private song is outside the songbook: never reviewed (its
  status is `private`, so it can't also be approved), and it doesn't exist (NOT_FOUND) for
  anyone it isn't shared with, the songbook's editors and admins included. It is shared as a
  playlist is (D126): two invite links, Může upravovat / Jen čte, the same dialog (`sharing`
  router, `SharePeople`); its owner alone deletes it and manages its people. Making it public
  is publishing, asked first: it goes to the editors as pending. Back to private only while
  nobody else has a stake in it: every version its owner's (no one else edited, approved or
  rejected it) and in no one else's playlist; otherwise the dialog says why. Devices get every
  readable private song on every sync and drop one no longer sent; a song gone private leaves
  other devices (`song_withdrawals`); a private song's id never goes out in `song_deletions`.
  Until a playlist shares its songs (phase 3), a private song goes only into a private playlist
  whose people can all read it already. Lists mark it with a lock. Phase 2 of
  `.planning/done/private-songs-and-roles.md`. (2026-11-23) _Its link as a QR code, in the
  sharing dialog: D155._
- **D128. A playlist shares its private songs with its people.** Everyone in a playlist, a
  reader too, reads every private song in it, for as long as they are in it and the song is;
  worked out from the memberships as they are, never copied. Reading only: it gives no role in
  the song (no edits, no say in its people). Only the song's owner puts it where it reaches
  someone new; anyone else who reads it may add it only where everyone in the playlist already
  can. Outside a playlist (a public one's visitors), a private song in it isn't shown at all,
  not as a placeholder: the playlist's songs are only those the viewer may read, so nobody
  learns one is there (the plan's placeholder, dropped). Replaces D127's stopgap (only into a
  private playlist whose people all read it). Who may read a private song is written once
  (`READABLE_PRIVATE_SONG_IDS`), from the viewer's side: their own, those shared with them,
  those in their playlists. The sync reads changed public songs by `updated_at` and the
  viewer's private songs from that set, two indexed reads rather than one pass over every
  song. Phase 3 of `.planning/done/private-songs-and-roles.md`. (2026-11-23) _Narrowed the same day, after review: a playlist shares a private song only while the
  song's owner is in it, so someone who merely reads it can't pass it on through a playlist of
  their own; an owner who leaves takes their songs with them. Before a private song goes in,
  its owner is told who else will read it ("Uvidí ji i 2 parťáci"); on a public playlist its
  people see "Návštěvníci ji nevidí" under it. Each link in Sdílení says what it does: the
  link to read finds the playlist among one's own with its private songs, the plain link
  doesn't (D126)._ _Explained 2026-11-24: the song's Sdílení lists the playlists it is in, with
  who is in each, under the rule in one sentence (read, not change; later joiners too; while
  the song and its owner are in it); the line under a playlist names later joiners, so it
  shows even in a playlist with nobody else in it yet._
- **D129. Columns are decided by the text, not the screen** (replaces D25's "≥ 62em"). Two
  columns whenever no line has to wrap in its column at the current text size and the whole
  song fits on screen (D88), measured on the hidden copy; on any screen, so a tablet held upright
  gets them for a song that fits, a phone almost never does, and bigger text turns them off by
  itself. From the first rehearsal (`.planning/ongoing/after-the-first-rehearsal.md`).
  (2026-11-24) _The bars count where they're shown, slid away or not: D136._
- **D130. A pinch changes the text size** on the song, live, along the same steps as the size
  buttons (snapping), and keeps it. The page itself doesn't zoom there (`touch-action: pan-x
pan-y`, and Safari's own gesture stopped): the text reflows instead of spilling sideways. One
  finger still scrolls and swipes between songs. (2026-11-24) _And the reader keeps their place: through a pinch the line under the fingers,
  through the size buttons the line at the top, stays where it was, columns coming or going
  included; that scroll doesn't hide the toolbar._ _A laptop's touchpad too, and down to 60%: D137._
- **D131. A playlist can play a song in its own key.** The playlist's key is everyone's
  starting point there (its people's and a public one's visitors'); a player's own
  transposition shifts from it, on their device only, the same shift in and out of playlists.
  Kept per playlist and song (`playlist_song_keys`), not per place, as semitones from the
  pitch the song started from, so a key later saved for everyone (D119) keeps the playlist
  sounding the same; it leaves with the song. Whoever may edit the playlist sets it, from the
  song, in the ⋯ menu under a heading naming the key ("Tónina G"): "Hrát takhle v tomhle
  playlistu", or back with "V playlistu hrát v tónině písničky"; "Uložit pro všechny" (D119)
  says for whom. The way back on the
  key goes to the playlist's key. Setting the playlist's key from a song takes up the
  player's own transposition of it, which is one per song on a device, in the playlist and out
  of it (open for the owner: a separate own shift per playlist). The playlist's list says
  "Hraje se v tónině G". No per-user key
  across devices: per device is enough for now. (2026-11-24)
- **D132. Chord diagrams for every chord, on guitar or ukulele; chords in the reader's
  notation.** Diagrams come from a chord library (chords-db, MIT, boiled down by
  `scripts/chord-shapes.ts` into `chordShapes.ts`, one shape per chord), so every chord a song
  plays gets one, transposed too, on the instrument chosen in Display (Kytara / Ukulele). A
  song's own `{define}` still wins for guitar in its own key. A chord the library doesn't know
  says "bez diagramu" in its place rather than going missing or getting a wrong shape. Narrows
  D84: diagrams no longer need the original key. Chords are **shown** in the reader's
  notation, "Značení akordů" in Display: H and B (Czech, the default in Czech) or B and Bb
  (English, the default in English); each song's text keeps its own, and transposition,
  diagrams and the keys named everywhere follow the reader's. The owner's call was "go with H
  for Czech players"; showing rather than rewriting every song also gets a transposed song
  right (C up a tone is H). (2026-11-24) _Every song states its notation in its text: D169._
- **D133. A key the playlist plays in is marked, and a change made offline says it waits.** The
  owner's calls after the night's build (2026-11-25). In a playlist with its own key for a song,
  the key control shows the playlist's mark in place of the clef ("Tónina playlistu"). The key's
  actions sit in the ⋯ menu under one heading that names the key. Messages (toasts) appear below
  the header, never over it: one about the key mustn't cover the key. A change that waits for
  the connection (a playlist edit, its key; requests wait offline since the offline check) says
  so: "Jsi offline: uloží se, až budeš online" (`notifyIfQueued`, the way for every such change
  from now on). Notation stays as built (D132): songs written in English notation, shown in
  Czech where that's the reader's. Each playlist keeps its own key for a song, and setting it
  uses up the player's own transposition (D131), as is. (2026-11-25) _Offline changes wait in
  memory only, lost if the app closes: D148._
- **D134. Fewer settings: notation by language, columns always.** Chords are shown with H
  and B in Czech and with B and Bb in English, by the app's language alone (narrows D132: the
  "Značení akordů" setting goes; it comes back if someone needs it). Two columns are no longer
  a switch (replaces D108's "the reader has them on"): wherever they fit (D129), a song is in
  them, and where they don't, it isn't. (2026-11-25)
- **D135. Notes on songs, one's own or a playlist's.** A note is separate from the song's text,
  at a line (its place and words) or on the whole song. One's own note is its author's alone
  and may be a TODO (the same word in both languages), marked done and kept until deleted. A
  playlist's note is for everyone who sees the playlist (its people, and a public one's
  visitors), never a TODO, added, changed and deleted by whoever may edit the playlist. A note
  goes with its song; a playlist's notes go with the playlist, and hide while their song is out
  of it. Nobody sees a note on a song they can't read (a private song's, D126). (2026-11-25) _The UX walk's calls (by song, offline at once, done off the song, small edits): D138. Louder on the song, a tab, changed in the list: D139. Reports for the editors: D143._
- **D136. The bars count where they are shown, slid away or not** (narrows D129). Whether a song
  fits in columns is decided with the bars at the bottom in place (the playlist's bar, the
  pill), so the song doesn't rearrange itself as a scroll hides them (D109). Songs that would
  fit only with the bars away stay in one column: the owner's call, a layout that never moves
  on its own over a few more songs in columns. (2026-11-25)
- **D137. Text down to 60%, and a touchpad pinches like a finger** (extends D130). The text
  sizes start at 60% (two steps below 80%), for a long song whole or a tablet read from
  further away. On a laptop, a touchpad's pinch on the song (a wheel with Ctrl held in Chrome,
  Edge and Firefox; Safari's own gesture) changes the text size instead of zooming the page,
  keeping the line under the pointer; so does Ctrl and a mouse wheel there, a notch about a
  step. Keyboard zoom, and zoom anywhere off the song, stay the browser's. (2026-11-25)
- **D138. Notes after the UX walk** (the owner's calls on D135). Moje poznámky is grouped by
  song (the song with the latest note first), a TODO ticked done there in one tap. A note
  written, changed or deleted offline shows at once, marked "čeká na připojení", in memory only
  until the server has it (a new pattern beside D133's message; other offline changes may follow
  it). A TODO done leaves the song, kept under Hotové. A note stays on its line through a small
  edit of its words (80 % alike: a typo fixed, a comma added); a line rewritten sends it to the
  top as before. (2026-11-25) _Moje poznámky became the account's tab: D139._ _One waiting
  change doesn't hold up the next: D148._
- **D139. Notes are seen, and changed where they're listed** (the owner's calls; refines D113,
  D135, D138). On the song a note is there to be read from a stand: the text's own colour,
  upright, nearly the song's size, on a neutral tint with a rule (never the chords' orange). No
  "important" flag on a note: whoever doesn't want notes in sight switches them off (settings,
  "Poznámky"). Moje poznámky is a tab of the account, for everyone: Písničky | Poznámky |
  Uživatelé (the last for admins), short names so three and the open TODOs' count fit on a
  phone; `/notes` redirects there, its filter kept. In the list a note is changed in place (a
  tap on its text: Enter or leaving the field saves, Shift+Enter is a new line, Escape and an
  emptied field leave it as it was) and deleted with the bin at once, "Beru zpátky" in the
  toast (D87). The delete is sent only when the toast closes without an undo, so the app
  closed meanwhile keeps the note rather than losing it. The song's note dialog deletes the
  same way, without asking first. A confirm stays where a delete is rare, heavy and reaches
  others (a song, a playlist) or can't be undone (leaving a shared one). (2026-11-25) _In Moje poznámky each note's mark names its kind on hover or a tap: D166._
- **D106. Nobody changes a song they haven't seen as it is.** Saving, approving and rejecting
  send the song's `updatedAt` as the page loaded it (`seenAt`); if the song has changed since,
  the server refuses with "Mezitím ji někdo změnil" (`SONG_CHANGED`). Reloading keeps the typed
  edits (D95) and shows what changed. With the row lock (D104), an editor can't approve or
  reject a fix they never read, and an author can't overwrite an editor's correction.
  (2026-11-10) _Taking an approval back carries it too: D165._
- **D107. Paths and rejection reasons are written once, in `src/shared`:** `urls.ts` builds the
  client's links and the server's emailed ones; `rejectionReasons.ts` gives the app and the
  email the same words (they had already drifted). Requests that write are mutations, never
  GETs: the invite link is asked for when the share dialog opens. (2026-11-10)

## Engineering

- **D40. One developer; commit to `main`.** No branches, PRs or release process. (2026-11-09)
- **D41. Postgres on Neon, the app on Cloud Run**, both on personal accounts. The machine's
  default gcloud configuration is work and is never changed. (2026-11-09)
- **D42. Own auth in Express**, not a hosted auth service: users and roles live in our database
  and are testable there. (2026-11-09)
- **D140. The app lives at zpevnak.cz** (the owner's call, 2026-11-26, before the gig). One
  address: emails link there (`PRODUCTION_ORIGIN` in `urls.ts`, read into `APP_URL` by the
  deploy). `zpevnak.tadeaspetak.com` and `www.zpevnak.cz` send a page on to the same page there
  (301, the query and hash kept, `movedTo`); the API, files and service worker still answer at
  the old address, so an installed app updates onto a version that moves itself (`main.tsx`).
  A new address is a new origin: everyone signs in once more there, and the device's copy of
  the catalog is fetched again; an app added to a home screen is added again. Email stays
  from `noreply@zpevnak.tadeaspetak.com` (its Resend domain works; nobody sees it). _Wrong:
  everyone who gets one sees it; it comes from zpevnak.cz: D157._
- **D141. Zpěvňák offers itself for the home screen** (the owner's call, 2026-11-26). On a
  phone or tablet (a coarse pointer: never a laptop, a touchscreen one included), unless it is
  already open from the home screen: a card on the overview, "Zpěvňák jako aplikace", hidden
  for good on that device once closed, and "Přidat na plochu" in the settings for always.
  Android's browsers that offer it (`beforeinstallprompt`) open their own dialog on a tap; an
  iPhone or iPad, where a page can't, gets the steps through Share. Firefox on Android is left
  out on purpose: it offers no event, and its menu changes. (`useInstall`, `InstallApp.tsx`)
  _Firefox on Android after all: D142._ _To a stranger, only once the intro card is closed: D167._
- **D142. Firefox on Android gets the steps too** (the owner's call, 2026-11-26; refines
  D141, the owner plays from it). Like an iPhone it can't be asked to install, so the steps go
  through its menu: ⋮ (bottom or top right), „Nainstalovat“ or „Přidat na plochu“ (both named:
  its menu has said each in recent versions), confirm.
- **D143. A mistake in a song is reported in the app, as a note for the editors** (the owner's
  calls, 2026-11-26; replaces D85's email; `.planning/done/reports-and-song-comments.md`). A
  note is its author's own, a playlist's, or a **report**: written at a line or on the whole
  song by anyone with a confirmed account, an editor too (a mistake for whoever gets to it, not
  a TODO of one's own), never on a private song. It is seen by its reporter, the songbook's
  editors and the song's author, never by players; marked with a flag. Whoever may change the
  song resolves it ("Vyřešeno", in their own report's dialog too): it leaves the song, and stays
  with its reporter, struck through, to delete. Only its reporter rewrites it, while open. No
  email: the editors find it on the song and in the queue (D144). Signed out, "Nahlásit chybu"
  leads through signing in, back to the report. _After the review and walk: D146._ _An approved
  song's author reads a report: D148. Reported from the line's menu: D149._
- **D144. The editors' queue has a tab per kind of thing waiting** (the owner's call,
  2026-11-26; `.planning/done/reports-and-song-comments.md`): Čeká, Zamítnuté, and Hlášení,
  the open reports (D143) oldest first, each with the song, what, where, who and when, leading
  to its place in the song. The count on the overview's queue icon adds the open reports to the
  songs waiting. Suggested changes, when they come, are one more tab. _Grouped by song: D146._ _Otázky, the editors' questions: D166._
- **D145. Whoever may change a song writes comments into it from the song view** (the owner's
  call, 2026-11-26; `.planning/done/reports-and-song-comments.md`). The note dialog's "Pro koho"
  offers them "Do písničky (uvidí všichni)": a `{comment: …}` line after the chosen line (after
  the `{chorus}` line in a repeated chorus; at the head of the song for the whole song), saved
  as an edit of the song (`seenAt`, a version, D86, D104, D106), never a note, never in Moje
  poznámky. The song's own comment is changed or removed from its line's menu ("Upravit
  komentář"), only that line, the rest of the text as written; removing it is undone from the
  toast. The song's comments keep their look on the sheet, apart from the tinted notes (D139).
  _Above the line, not after it: D146._ _Online only: D148. Chosen in the line's menu: D149._
  _Replaced: comments are written in the source, a note "Pro všechny" is at its line: D161._
- **D146. Reports and song comments after the review and the walk** (the owner's calls,
  2026-11-26; refines D143–D145). The note dialog's title, field ("Text") and button follow whom
  the note is for: "Nahlásit chybu" / "Nahlásit", "Komentář do písničky" / "Zapsat do písničky";
  each choice says first who sees it ("Pro editory: chyba v písničce", "Pro všechny: zapsat do
  písničky", on a private song "Pro všechny, kdo ji vidí"). "Vyřešeno" is undone from the toast,
  as deleting is (D139); a report already resolved by another editor just goes. A report opens
  with "Upravit písničku", and the song's open reports wait above its text on the edit page,
  each resolved there. The queue's Hlášení are grouped by song, the song with the oldest first.
  "Nahlásit chybu" is in a line's menu for everyone, leading signed-out readers through signing
  in. A comment written into the song at a line goes above it ("Nad řádek „…“"; before the
  `{chorus}` line in a repeat), reading as about that line, not as the next one's heading. On
  the song's own comment no note is offered (a note on a comment makes no sense): whoever may
  change the song gets "Upravit komentář" there, on hover too, to change or remove it. A song
  with someone else's open report can't go private (`SONG_REPORTED_BY_OTHERS`). _The kinds as
  one list: D147; chosen in the line's menu: D149._ _"Upravit komentář" gone, comments are the
  source's; still no note on one: D161._
- **D147. Toasts at the bottom; a note's kind chosen as one list** (the owner's calls,
  2026-11-26; refines D87, D146). Every toast sits at the bottom centre, as the undo toast did
  (D87): in a thumb's reach, never over a dialog's title nor the song's toolbar, and above a
  playlist's bar or pill when there is one. A new note's "Co to je" is one choice, each saying
  who sees it: Poznámka (jen pro tebe), TODO (jen pro tebe, k odškrtnutí), Poznámka pro playlist
  „…“ (playing from one you may edit), Chyba v písničce (pro editory a autora písničky; once
  fixed it leaves the song, and its reporter keeps it, resolved), Komentář do písničky (pro
  všechny). The TODO checkbox stays only for changing one's own note, where it's ticked done.
  _The kind chosen in the line's menu, not in the dialog: D149._ _A TODO stays a TODO, its box "Hotovo" only: D163._
- **D148. The corners the walks hadn't reached** (the owner's calls, 2026-11-26, after a walk of
  offline, tablets, an approved song's author and long playlists). Changes made offline wait in
  memory only: closed before the connection returns, they're lost; the toast says so ("Do té
  doby aplikaci nezavírej."), and no device outbox is planned. Offline, one change waiting
  doesn't hold up the next (the dialog is busy only while a request goes out). Writing into the
  song is online only, as nothing would show it waiting. The author of an approved song opens a
  report on it to read it ("Opraví ji editor."). On the edit page a report's line is shown in
  the text ("Ukázat v textu"), the place telling repeated lines apart. Back from a song deep in
  a playlist, its row is in sight. A page-turner's PageDown brings the first line not wholly in
  sight to the top, not a cut line.
- **D149. What to write is chosen in the line's menu** (the owner's call, 2026-11-26; refines
  D147). A line's menu (long-press, right-click, the hover button, or ⋯ → "Přidat k řádku…" and
  a line picked; "K celé písničce" for the whole song) lists one item per kind, only those the
  reader may write: Poznámka, TODO, Poznámka pro playlist, Nahlásit chybu, Komentář do písničky
  ("jen online" offline), then Kopírovat řádek; on the song's own comment, Upravit komentář
  instead of the notes. Each opens its own dialog: its title, who will see it, the text, and a
  button saying what happens. No choice of kind inside the dialog: picking the wrong one is
  closing it and picking again. _The menu now Poznámka, TODO, Nahlásit chybu; whom a note is
  for chosen in its dialog: D161._
- **D150. What a song's ChordPro holds, and a save writes it one way** (the owner's calls,
  2026-11-27, after going through the whole ChordPro 6 spec against the songbook's 432 songs and
  production's 29; `.planning/ongoing/chordpro-directives.md`). The text keeps what describes
  the song: title, artist, key, capo, tempo, time, duration, tags, composer and the like,
  sections (verse, chorus, bridge, tab, grid, intro, interlude, outro), `{chorus}`, comments,
  `{define}`, `{+notes.system}`. A printed page's settings (columns, `{column_break}`, page
  breaks, fonts, `{+pdf…}`, `{+diagrams…}`, sort titles) and other apps' (`{zoom-iphone}`,
  SongBook's `{soh}`/`{eoh}`, `{x_…}`) are no part of it: the reader's screen decides columns
  and keeps a section whole (D108, D129), every chord gets a diagram (D132), a repeated chorus
  is shown whole (D122). An export, if one is ever built, adds them. Every save (new, edit,
  approve) writes the text one way (`tidySource`): those settings out, short forms written out
  (`{c}` as `{comment}`), every comment plain (italic and boxed ones look the same now), a
  subtitle that repeats the artist dropped and one standing for it made `{artist}`,
  `{meta: x …}` as `{x: …}`, `{genre}` as a tag, `{time: 3:05}` as `{duration}`, `{metronome}`
  as `{tempo}`, markup out of the lyrics, a verse's number and a chorus's "Ref" out, one space
  after the colon. Never the words, the chords, or what the sheet shows. The editor says before
  saving what will be tidied, in one line, with "Uklidit hned" to see it done in the text.
  Refused with a warning, as before: images, music notation (abc, LilyPond, svg, textblock,
  now left out of the sheet), `{new_song}`, selectors (`{define-ukulele}`), annotations
  `[*text]`, anything unknown. **Tags stay in the text** (D118): a tag says what the song is
  (Koledy, Pohádky, Folk); what someone does with a song (to finish, favourites, a band's set)
  is a playlist, never a tag, and an artist is never a tag either.
- **D151. A song written the old songbook's way is offered this songbook's way** (the owner's
  go, 2026-11-27; phase 3 of `.planning/ongoing/chordpro-directives.md`). The editor spots it
  and offers it, like chords above the lyrics (D94), never a save: "Písnička je zapsaná po
  staru. Upravit: …?" naming what would change, "Upravit" doing it and the tidy (D150) in one
  step the browser's undo takes back, "Nechat" keeping the text. Headings in comments
  (`{c: REF}`, `SLOKA`, `Intro`, `Mezihra`, `Outro`, `Bridge`) become their sections, the
  instrumental ones labelled in Czech; a bare paragraph with words becomes a verse, one of chords only a Předehra, Mezihra or Dohra by
  where it stands among the sung parts (not in a song of chords only); a lone REF
  once the song has a chorus is `{chorus}`, numbered choruses are "Refrén 1", "Refrén 2". `Ami`
  is `Am`, `{c: capo 3}` is `{capo: 3}`, a band's running order leaves the title (`08 Hush`),
  a directive left open is closed. Of tags, only the old songbook's own: a genre loses its
  dashes (`- Folk -` is Folk), a status goes (Zpěvník, Novinky, !Dodělat, PS oblíbené, Po
  anglicku), and so does one naming the song's artist. Bands stay until they become playlists.
  What it can't be sure of stays as written: "verse 3 = 2", an earlier chorus recalled. Never the words.
- **D152. The artist has a field, as tags do** (the owner's idea, 2026-11-27, after "Ledecký" and
  "Janek Ledecký" split one artist in two). Above Štítky in the editor, "Interpret" reads and
  writes the song's `{artist}` line (the text stays the only truth, D4): typed, the line follows
  as typed; it suggests the artists of the songs the viewer can find, matching anywhere in the
  name, so "Ledecký" offers "Janek Ledecký"; left, a name that differs from a known one only in
  capitals and accents is written the catalog's way. Anything may still be written. Several
  artist lines become one once the field is used; an emptied one stays `{artist: }`.
- **D153. The wake lock holds through a gig** (refines D26; the screen went dark at the first
  carol gig, 2026-11-29). Browsers let go of the lock on their own, on a phone even with the song
  in sight; it is now taken again each time, and a request refused before the page was touched
  (iOS home-screen apps) is tried again on the next touch, so a tap on the sheet is enough. A
  phone that refuses it outright (iOS before 18.4 as a home-screen app, Low Power Mode) still
  sleeps as set.
- **D154. The song holds still under a swipe** (the owner's find on an iPad, 2026-11-30). The
  song view has no rubber band past its top and bottom (`overscroll-behavior: none`, while a song
  is open): a song that fits the screen no longer moves with every touch. And once a finger's
  move reads as sideways, in a song that has somewhere to swipe to, the page holds still for the
  rest of it, so the bit of up or down every swipe has doesn't drag the song. A move that starts
  up or down is a scroll as before, and a wide tab that scrolls sideways keeps its own.
- **D155. A song or a playlist as a QR code** (the owner's idea, 2026-11-30, after the carol
  gig: others open what's being played without typing an address). The code holds the view link,
  the same as "Odkaz na prohlížení": no invite, no permission. In both sharing dialogs it is
  a QR button in that link's field, beside "copy" (the owner's call: the code itself in the
  dialog stood out too much), which opens it on a page of its own (`/song/…/qr`,
  `/playlist/…/qr`): the title (and a song's artist), the code large enough to scan from a few
  steps away, its address under it, "Vytisknout"; paper gets just those, and the screen stays on
  while it's shown. Only in the sharing dialogs (the owner's call: a "QR kód" row in every song's
  ⋯ menu was one too many), so a public song's code is its owner's and its people's to show.
  Dark squares on white in dark mode too, as scanners read best. A private playlist's or song's
  code opens only for its people, as its link does (D115), and says so above it. The owner's call:
  that's as it should be; a playlist meant for others to sing along without an account is public,
  and no invite goes into a code.
- **D156. A public playlist can be unlisted** (the owner's calls, 2026-11-30, for the gigs: the
  band opens the set without an account, but nobody else needs it in a list). A playlist is
  private, unlisted or public (`visibility`, `src/shared/playlistVisibility.ts`). Unlisted opens
  as a public one does, by its link or QR code (D155), signed in or not, and previews the same
  (D125); it is just in nobody's lists or search but its owner's and its people's, as
  `playlists.all` sends only what's listed. Nothing about access: a convenience, not a lock.
  The dialog keeps Soukromý | Veřejný; made Veřejný, a playlist is unlisted, and "Ukázat mezi
  veřejnými playlisty" under it lists it. A new playlist is made with the same field
  (`PlaylistVisibilityField`, the owner's call: all three chosen from the start). The
  playlists public before stay listed, as they were. In the lists a public playlist keeps its
  globe, an unlisted one has a link. A visitor's device keeps someone else's unlisted playlist
  that came by its link, in no list (`keepByLink`: the sync can't send it, so it never drops
  it; the page's own load does, once it's gone). Keeping only the one being played (as first
  built) lost it in a private tab before it showed (the owner's call, 2026-12-10).
- **D157. Email comes from the app's own domain** (the owner's call, 2026-12-02; refines D140).
  `noreply@zpevnak.cz`, not `@zpevnak.tadeaspetak.com`: a sign-in or reset email linking to one
  domain from another reads as spam to filters and to careful people. The deploy writes the
  sender from `PRODUCTION_ORIGIN`, so the two can't drift. zpevnak.cz is verified in Resend
  (DKIM, the `send` subdomain, DMARC `p=none` at Wedos); the first email from it arrived in the
  inbox on 2026-12-02, and the old domain was taken out of Resend the same day.
- **D158. The bars follow scrolling alone** (the owner's call, 2026-12-04, from adding notes on a
  tablet; replaces D93's tap). Scrolling down into a song slides the toolbar and the playlist
  bar away (D109), scrolling up a little brings them back, and at the top of the song they are
  always there. A tap on the song does nothing: it used to toggle them, so the text moved under
  a finger pressing a line for its menu (D135), and the menu came or didn't. A phone still reads
  a long song on the whole screen; one that fits keeps its bars, where the room isn't needed.
  Full screen in Display stays for every pixel.
- **D159. A playlist can be duplicated** (the owner's call, 2026-12-04). "Duplikovat" in its
  header, for anyone signed in with a confirmed email who can open it, a bandmate copying an
  unlisted set too. The icon asks first (the owner's call: a stray tap made a copy), in
  "Duplikovat playlist" with the name filled in as "… (kopie)" in the reader's language (the
  original's shortened to fit), to change or cancel. The copy is theirs and private, and opens
  once made: the songs in order and the keys it
  plays them in (D131), as far as the copier may put each in a playlist of their own. Someone
  else's rejected song stays behind (D77), and the toast says how many did. Not its people,
  invites or notes. Online only: the copy needs the server's id.
- **D160. A long-press's menu stays open on iOS** (the owner's find on an iPad, 2026-12-04;
  refines D135). The long-press is ours (`useLinePress`): Mantine has none for touch, and opens
  the menu it gives. On the finger lifting, Safari on iOS makes up mouse events though the lift
  was cancelled, and their `mousedown` outside the menu just opened closed it at once. For 400 ms
  after a long-press ends, those are swallowed before anything hears them; a real tap after
  that works as ever. Android Firefox never sent them. _Only within 20 px of the lifted finger
  (2026-12-04): swallowing every click ate a quick tap on a menu item, which only highlighted;
  the menu opens above the finger, so the reader's tap lands elsewhere._
- **D161. A note "Pro všechny", and comments back in the source** (the owner's calls,
  2026-12-04, from a remark wanted on the last line of the last chorus;
  `.planning/done/notes-for-everyone.md`; replaces D145). A comment written from the song
  view went above a repeated chorus's `{chorus}` line, so it read as about the whole chorus,
  and one in the written chorus showed in every repeat: ChordPro can't point at one line of a
  repeat. A note can. A line's menu is now Poznámka, TODO, Nahlásit chybu (and copying it);
  Poznámka's dialog chooses whom it's for, "Jen pro mě | Playlist | Pro všechny", only the
  choices the reader has, no switch with one. A note for everyone (`kind = 'song'`) is written
  by whoever may change the song, changed or deleted by its author or them, seen by everyone who
  reads the song, signed in or not, at its very line, a repeat's included; marked with a globe,
  hidden with the other notes. "Komentář do písničky" and "Upravit komentář" are gone: a comment
  is the song's own text (a heading, "2x"), written in the source; those already written stay.
  No note on a comment's line (D146). The editor lists no notes beside the source.
- **D162. A capo: the chords are the shapes played, and the sheet says how it sounds** (the
  owner's call, 2026-12-04, on Čert ví proč, C played as G-shapes with a capo on 5). The chords
  are written as they're fingered, `{key}` is their key, and `{capo}` the fret: `{key: G}`,
  `{capo: 5}`, G-shapes. `{key}` must match the chords, as the toolbar, transposing and a
  playlist's keys (D131) move it with them. Under the title the sheet says the fret and the key
  the song really sounds in, "Kapodastr 5 · zní v C" (`soundingKey`), in the reader's notation
  and following their transposition; with no `{key}`, the fret alone. Song 44 rewritten so,
  through `songs.update`. Found on the way and fixed: a chord in brackets, `(G)`, wasn't
  transposed, in the view or in a saved key (D119); it moves with the rest now.
- **D163. A note, a TODO and a report each open as themselves** (the owner's call, 2026-12-04;
  refines D147). Changed, each is what it was written as: a note, "Poznámka", says whose it is
  and has no checkboxes; a TODO, "TODO", has one box, "Hotovo"; a report, "Hlášení chyby", is
  for the editors as before. A note can't become a TODO or back (pick A): they're different
  things from the start; to switch, delete one and write the other.
- **D164. Fewer cold starts, and shorter ones, for nothing** (the owner's call, 2026-12-04, as
  on lafanka, its D17–D18). After a quiet spell the first visitor waited 3.5–4.5 s: the logs
  showed 3.1 s to a separate migrate process's "Already up to date", then 1.6 s more for the
  server's own start. The server now migrates in its own process before it listens: just as
  safe (no serving before the migrations, knex's lock between two instances), one Node start
  fewer. Nothing heavy waited to be deferred (the server's imports, ~0.6 s, are all needed on
  every request); a library a rare path needs is imported on first use from now on. A Cloud
  Scheduler job, `zpevnak-keep-warm`, calls `/health` every 5 minutes, so most visits find a
  warm instance; `/health` never touches the database, so Neon's free plan still sleeps after
  5 idle minutes (kept awake it would run out of its monthly compute). Not chosen: one minimum
  instance (~100 SEK a month, twice the budget, and the database would sleep anyway), Neon paid
  and awake (~$20–25), Cloud SQL (~$10–17), a droplet for both sites (~$7–8, and a server to
  run). _Live 2026-12-04 (`3a9700c`): the server listens 6 ms after "Already up to date"; the
  first visitor-made cold start since is still to be read from the logs (the slow requests,
  then the lines around one, `--order=asc`)._
- **D165. An editor can take an approval back** (the owner's call, 2026-12-04, wanting Čerešne
  unapproved). "Vrátit ke schválení" in an approved song's ⋯ menu, for editors only
  (`songs.unverify`): the song is pending again, in the queue and marked unverified wherever it
  shows, like a new song; its text, author and playlists stay, and nobody is emailed. At once,
  without a question: it's rare, but undone by approving it again. A version of kind
  `unapprove` records which text lost its approval and who took it (D86). Before this, the only
  way was rejecting it from `/queue/:id` and then editing it (D81).
- **D166. Otázka pro editory** (the owner's calls, 2026-12-04, wanting a fellow editor's opinion
  on a song; `.planning/ongoing/questions-for-editors.md`). A fourth kind in a line's menu, for
  editors only, never on a private song: a question at a line or on the whole song, seen by the
  editors and its asker, not by the song's author who isn't one, nor players. It shows on the
  song with a question mark, its number of answers and "nové" when something in it is new to the
  reader. Its dialog shows the question, who asked, the answers in order and a field to answer;
  "Probráno" closes it (any editor, undone from the toast), and it leaves the song and the
  queue, kept by its asker in Moje poznámky. Its asker changes or deletes the question there,
  an answer's author their answer, in place. The queue has a tab "Otázky", grouped by song,
  each with who answered last; it and the queue's count show the questions with something new
  to this editor (asked by someone else and never opened, or answered by someone else since),
  kept per editor on the server, so a question read on the laptop isn't new on the phone.
  Opening one marks it read; answering does too. **No email**, ever. A song with another
  editor's open question can't go private (`SONG_ASKED_BY_OTHERS`), as with a report (D146).
  In Moje poznámky each note's mark names its kind in a tooltip, on hover or a tap (Otázka pro
  editory, Hlášení chyby, Poznámka pro playlist…), so what a note is can be checked at a glance
  (the owner's ask, 2026-12-05).
- **D167. A stranger is told what Zpěvňák is, on home only** (the owner's calls, 2026-12-17,
  wanting to start spreading the app; `.planning/done/first-visit-and-navigation.md`, from the
  UX walk of 2026-12-16; refines D141 and D115). Signed out, home's first card says what it is:
  „Písničky s akordy pro společné hraní“, each song here once and checked by editors, anyone
  adds songs and builds playlists, on a phone and offline, and „Víc o Zpěvňáku“. Closed, it is
  gone on that device. Home shows one card at a time: the install card (D141) only once this
  one is closed, or to someone signed in. Never on a playlist or a song: a link or a QR code
  leads there to play (D155), and nothing stands in the way. **About** (`/about`) says the same
  at more length: each song once, what „Neschváleno“ means and how to report a mistake, adding a
  song, playlists for a band, offline and the home screen (only where the device can, D141),
  and becoming an editor: **write to the author for now** (the owl link), no application. It is
  linked from the card, the footer (every page but a song's), the login and sign-up pages, and
  the unapproved song's banner („Tuhle písničku zatím neschválil žádný editor, může v ní být
  chyba. Co to znamená?“; the badge stays „Neschváleno“, D83). Home without a playlist played
  on the device shows up to 3 public ones, „Veřejné playlisty“, where „Poslední playlisty“ will
  be (D115). Login says why when a guest's „Nahlásit chybu“ led there. (`HintCard`, `AboutPage`)
- **D168. Header icons say their names where there is room** (the owner's calls, 2026-12-17;
  `.planning/done/first-visit-and-navigation.md`; keeps D30, D60, D113). From 768 px up, home's
  ways somewhere carry their names beside the icons (Playlisty, Přidat písničku, Ke kontrole,
  Nastavení; the account stays an icon), and so do a playlist's actions (Upravit, Sdílení,
  Duplikovat; delete stays an icon). A page's own settings and search stay icons beside the
  divider. A long page title takes a second line there rather than losing its end. On a phone
  the headers keep bare icons and the words are in the page (D167); the song view keeps its
  icons (D20). No bottom tab bar: the bottom holds the playlist's bar, the pill and the toasts
  (D32, D34, D147). Every icon's tooltip shows on keyboard focus too, never on touch (theme);
  settings has its tooltip. One glyph per meaning: `IconPlaylist` for a playlist everywhere,
  `IconShare` for sharing (the playlist and the song's ⋯), `IconCopyPlus` for duplicating.
  Smaller fixes of the same walk: search is named „Hledat“ (it finds playlists too, D50); an
  unconfirmed account is told on /playlists why it can't make one, with the link again; a
  new playlist's private option reads „Jen ty a parťáci, které pozveš“.
  (`IconButton` `labelled`, `useHeaderLabels`)
- **D169. Every song says which chord names it uses** (the owner's call, 2026-12-18, after
  Prachovské skály showed `B7` as H7; `.planning/done/chord-notation.md`; narrows D132).
  A song's text states its notation: `{+notes.system: german}` (H is B natural, B is B♭) or
  `{+notes.system: common}` (B and Bb). Every save writes the line as the song reads at that
  moment (`tidySource`), so a save never changes a sheet, and a B means one thing until someone
  changes it on purpose: an H added later no longer flips every B. The editor shows it as
  „Značení akordů“, „H a B (české)“ / „B a Bb (anglické)“, beside Interpret and Štítky; the field
  and the text follow each other (`setNotation`). The tidy doesn't announce the line: the field
  says it. Only a text without the line is guessed (D170). _The guess: D170._
- **D170. A song that doesn't say its notation yet is guessed, Czech first** (the owner's call,
  2026-12-18; `.planning/done/chord-notation.md`; replaces D132's "german only with an H"). A
  text without `{+notes.system}` (a new song, a paste) is read: an H anywhere means german, a
  `Bb` means common; otherwise a bare B is read both ways, and the reading whose chords sit
  better in one major key (a major chord on I, IV or V, a minor one on ii, iii or vi) wins; a
  tie, or no B at all, is german. The editor's field shows the guess and the save writes it
  (D169). Production's songs all carry the line since 2026-12-18, written as each read before;
  those with neither B nor H say german (it reads the same), and Prachovské skály, the one song
  whose B7 the guess reads as B♭7, was left to the owner.
- **D171. A songbook's paper and type** (the owner's call on mockup A, 2026-12-18;
  `.planning/done/a-songbook-look.md`; keeps D61 and D103). The page is a warm off-white
  (`PAPER.page`), cards and inputs a lighter warm white (`PAPER.card`, `--card-bg`), and
  Mantine's greys are replaced by warm ones, so every rule, border and dimmed line belongs to
  the same paper; dark mode is a warm brown-black. Literata, self-hosted (upright, Latin sets
  only, about 95 kB, kept offline by the service worker), sets headings, the app's name, a
  song's title on its sheet and the names in lists (songs, playlists, tags); body text, second
  lines and lyrics stay in the system's sans. The pick from the icon stands beside „Zpěvňák“ on
  home. Orange stays the one colour (D61), and the contrast spec checks the new paper.
- **D172. A song's key in a pick** (the owner's call, 2026-12-18, taken from mockup B into A;
  `.planning/done/a-songbook-look.md`). Every row a song is opened from (home, a tag, search,
  one's notes and songs, a playlist) ends with the song's key inside the pick from the app's
  icon, in the reader's notation (D132, D169), and in a playlist the key the playlist plays it
  in (D131). Drawn in outline, the brand colour as text: a filled orange stays the one call to
  action on a screen (D61). Not in a list being reordered or picked from, where the room is the
  title's, and none for a song without `{key}`, never a placeholder. Named in full to a screen
  reader („Tónina Dm“). Red as text in light mode is a shade darker (`RED_TEXT`), so a rejected
  song's badge passes AA on the paper. (`KeyPick`, `keyIn`) _Dropped before it shipped: D174._
- **D173. The chorus on a tint, a set list on a card, the pick on home's card** (the owner's
  call on mockup A, 2026-12-18; `.planning/done/a-songbook-look.md`; refines D122). On the song,
  a chorus sits on a warm tint (`--chorus-bg`), indented as before, instead of an orange rule; a
  note keeps its neutral tint (D139), so the two never read alike, and the chords, words and
  „Refrén“ on it pass AA in both schemes (the theme's spec). A playlist's songs sit on one card
  (`Paper`), like a set list. Home's card (`HintCard`) carries the icon's pick, faint and tilted
  behind its text. _The chorus is back on its rule: D177._
- **D174. No key in the lists** (the owner's call, 2026-12-18, on seeing D172 built; replaces
  D172's pick, keeps its darker red). A list shows what a song is, not how to play it: the key
  only matters once someone plays, and the song view says it there (and a playlist's own key,
  D131, under the song in the playlist). The icon's pick stays beside the app's name and behind
  home's card (D171, D173).
- **D175. „O Zpěvňáku“ is an „i“ in the pick** (the owner's call, 2026-12-18; with D174). The
  footer's link to what the app is carries the icon's pick with an „i“ in it, drawn like the
  Tabler icons beside it: the one place inside the app where something sits in a pick, so the
  pick keeps meaning „this is Zpěvňák“. Not on rows, not for keys (D174). (`PickInfoIcon`)
- **D176. „O Zpěvňáku“ opens with what it is, and the header's names sit close** (the owner's
  calls, 2026-12-18, on the dev server; refines D167 and D168). The About page opens with its
  first sentence as a headline in Literata, no heading above it, the icon's pick faint behind it
  on the page itself (`PickCard bare`, home's card's pick without the card). Each part after it
  has an orange icon beside its heading (the approval tick, +, the playlist, offline), and
  „Chceš být editor?“ is a card at the end with the owl; the page is as wide as its header. In
  the headers, a named button's icon is 4 px from its name, so each pair reads as one; the
  queue's count sits on its icon's corner rather than the button's, where it fell between two
  buttons, and is read as it shows, „6 ke kontrole“. Header buttons don't clip what stands out
  of them.
- **D177. The chorus keeps its rule** (the owner's call, 2026-12-18, on the live song; replaces
  D173's tint, keeps D122). A chorus is set apart by the orange rule down its side and an
  indent, as before: a tint behind it was too much on the song, and notes on it sat on two
  tints. A playlist's card and the pick behind home's card stay (D173).
- **D178. „Více o Zpěvňáku“, one link everywhere** (the owner's call, 2026-12-18; refines
  D167). An unapproved song's banner no longer asks „Co to znamená?“: the link led to the whole
  „O Zpěvňáku“ page, which read as the wrong answer. It says „Více o Zpěvňáku“ and still lands on
  the part about approval; home's card and the login and sign-up pages say the same (it was
  „Víc o Zpěvňáku“ there). (`about.more`)
- **D179. A search waits for the typing to pause, and says when the songs are still coming**
  (the owner's call, 2026-12-18: typing had started to feel sluggish). Every search box (home's,
  the overlay from every page's search icon, adding songs to a playlist) shows each key at once
  and searches 150 ms after the last one (`useSettledQuery`), so a fast typist's keys don't each
  search, redraw the list and, on home, rewrite the address. Emptying a box doesn't wait, and
  Enter pressed before the results catch up opens (or, in the picker, adds) the first result for
  what's typed, not the last list. No spinner for the search itself: it runs on the device and
  answers in milliseconds, so one would only flicker. The one real wait is a first visit, before
  the songs have arrived: then a search that finds nothing says „Stahuju písničky…“ with a
  spinner, in the box and in place of „Nic jsme nenašli“ (`useCatalogArriving`, home's own
  rule for its loading state).
- **D180. In columns, a part may go on in the next one** (the owner's call, 2026-12-18; refines
  D129). A verse, chorus or bridge flows on into the next column as words do on a page, rather
  than move whole and leave the bottom of a column empty: a chorus may start at the foot of the
  left column and end in the right, its rule going on with it. Never mid-line (a chord and its
  words stay together), never a label alone at the foot of a column, and never one line alone
  on either side: the first two lines of a part go together, and so do the last two. A tab or a
  grid stays whole. More songs fit on screen in columns because of it (D129 measures the same
  layout).
- **D181. An unapproved song's notice carries the pick with the „i“** (the owner's call,
  2026-12-18; with D175 and D178). The quiet line over an unapproved song shows the footer's
  pick with the „i“ in place of the round info icon: it says something about how Zpěvňák works,
  and leads to „O Zpěvňáku“. The icon sits level with the first line of the words, the notice on
  one line or wrapped, and an editor's „Zkontrolovat“ wraps under the words, not under the icon.
- **D182. A page reached by a link starts at its top** (the owner's call, 2026-12-18: „O
  Zpěvňáku“ opened from far down a page opened as far down). The router keeps the window's
  scroll, so the app resets it on every new page (`useNewPageAtTop`), except on the browser's
  back and forward, which mean to return, and for a link to a part of a page (`#schvaleni`),
  which the page scrolls to itself. A song still starts at its title when the next one opens
  (`SongPage`).
- **D183. A draft is saved against the version it was started from** (found by the UX walk of
  2026-12-18, where an editor's fix was lost; `.planning/done/adding-a-song.md`; refines D95
  and D106). A draft on the device keeps the song's `updatedAt` from when it was started, and its
  save sends that as `seenAt`, so a draft from before someone else's save is refused like any
  stale save instead of quietly writing over it. Opened on a song that has changed since, the
  editor says „…jenže písničku mezitím někdo změnil. Když svoje úpravy uložíš, jeho změny
  přepíšeš.“ with „Nechat moje úpravy“ (the draft is then saved against the newer song,
  knowingly) and „Vzít aktuální verzi“. The conflict message no longer promises a view of the
  changes. A draft thrown away („Zahodit“, or taking the current version) has „Beru zpátky“ in
  the toast (D87). Drafts kept before this are read as plain text with no base. (`useDraft`,
  `draftNotices`)
- **D184. The editor, first fixes from its UX walk** (2026-12-18; `.planning/done/adding-a-song.md`). „Převést“ tidies in the same step, as the old songbook's offer does (D150,
  D151): no English „Verse 1“ labels a save would strip, one undo. No „Doplň název“ while a paste
  is still offered for converting, which finds the title itself. /new with an unconfirmed email
  offers to send the confirmation again (`VerifyEmailAlert`), not a dead end. The old songbook's
  offer reads „Zápis jde sjednotit s ostatními písničkami: …?“ with „Sjednotit“; the chord-names
  hint says what B means in each. Beside „Uložit“, an approved song says „Písnička je schválená:
  změna se hned ukáže všem.“, a pending one „Po uložení dál počká na kontrolu editorem.“
- **D185. The editor's next step is in the bar at the bottom** (the owner's call, 2026-12-18,
  from the UX walk; `.planning/done/adding-a-song.md`; refines D94, D98, D150, D151). After a
  paste the page scrolls down to the text, so what the editor offers or warns about sits in the
  sticky bar with the page's buttons, one thing at a time, most pressing first: a draft from
  before someone else's save (D183), „Převést“, the old songbook's way, what's left to fix (a
  count, „2 věci k opravě“, over the list, each leading to its line), a draft from before, the
  tidy, the paste hint. While it offers something to do, its button is the one orange one and
  the page's own buttons step back to the default look. Not a toast: a toast times out and would
  compete with the undo toasts (D147). A paste still offered for converting dims the preview,
  which says the song will show there once converted. The page's main button is `md`.
- **D186. A new song starts empty** (the owner's call, 2026-12-18, from the UX walk;
  `.planning/done/adding-a-song.md`; replaces D98's template). /new opens on an empty box,
  the example („{title: }, {artist: }, {key: }, a verse and a chorus“) only its faint
  placeholder: nothing to clear before a paste, and a paste can't land inside the example. From a
  search that found nothing it starts with the title line alone. The bar says „Vlož sem písničku
  s akordy, třeba z jiného webu, a převedeme ji. Nebo ji napiš podle vzoru.“ until something is
  written; a song not yet written into isn't warned about.
- **D187. The song's details, one row or folded under the text** (the owner's call, 2026-12-18,
  from the UX walk; `.planning/done/adding-a-song.md`; refines D152, D118, D169). The editor has a
  field for each line of the song's head: Název (required, marked), Interpret, Tónina, Štítky and
  Značení akordů, each writing its line in the text (`setHeaderLine` for the title and key, as
  `setArtist` for the artist): the text stays the only truth. Side by side they are one row
  above the text (two rows where one won't fit); on a phone the text comes first and the details
  fold under it, one line saying what's set („Lesní pěšina · Kapela Mech · Am“). The „V textu
  písničky jako…“ notes under each field are gone: one line in „Jak na ChordPro“ says the fields
  write the text, with what B means in each notation. A save without a title unfolds the details
  and puts the caret in Název; „Doplň název písničky“ in the bar leads there too. The preview and
  the chord diagrams are named regions, as the accessibility check asks.
