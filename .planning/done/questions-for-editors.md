# Otázka pro editory

**State:** done (D166): all three phases shipped together on 2026-12-04. Asked for by Tadeáš on 2026-12-04, who took the recommended pick on every
proposal and open question the same day ("your picks for all, build it").

## Why

Tadeáš wants a fellow editor's opinion on a song ("is this chord right?", "which version do we
keep?"), and none of the notes fit:

- **Nahlásit chybu** (D143) reaches the editors, but it says "there's a mistake" and ends at
  "Vyřešeno": no way to answer, and no mistake to fix.
- **Pro všechny** (D161) is read by every player. **Jen pro mě** and **TODO** are one's own.
- **A playlist's note** works between two people who share a playlist ("K probrání"), but
  nothing says something new is there, and an answer is a second note that doesn't belong to
  the first.

What's missing: a note addressed to the editors that asks, can be answered, and closes when
it's talked through.

## Decided

1. **"Otázka pro editory"**, written at a line or on the whole song, as a report is (D143,
   D149): the same dialog, the same places on the song, its own wording.
2. **No email**, ever (2026-12-04): the editors find questions on the song and in the queue, as
   they find reports (D143, D144).
3. **Everything under "Proposed" below, as proposed**, and the open questions' A picks: the
   song's author who isn't an editor doesn't see questions; only editors ask; what's new is
   kept per editor on the server (2026-12-04).

## Proposed, settle while building

- **Who asks:** editors (and admins) only. A player who isn't one has "Nahlásit chybu"; a
  question needs someone who can act on the answer. Not on a private song: it has no editors
  (D143).
- **Who sees it:** the editors, on any song they can read. Not the song's author, unless an
  editor: what editors talk over isn't a review of them (an open question, below). Never players.
- **In the line's menu:** "Otázka pro editory" after "Nahlásit chybu", for editors only. ⋯ →
  "Přidat k řádku…" and "K celé písničce" reach it too (D149).
- **Its dialog:** title "Otázka pro editory", "Uvidí jen editoři." under it, field "Otázka",
  button "Zeptat se". Opened again, it shows the question, who asked and when, the answers in
  order, a field "Odpověď" with "Odpovědět", and "Probráno".
- **Answers:** any editor answers; an answer is text, its author and its time, nothing more. Its
  author changes or deletes it, in place (D139); an answer isn't a note of its own (no line, no
  TODO, not in Moje poznámky as an entry).
- **The question itself:** its asker changes it while it's open, or deletes it with every
  answer (at once, "Beru zpátky", D87). Others answer, they don't rewrite.
- **"Probráno":** any editor closes it, the asker too. Closed, it leaves the song and the queue,
  as a resolved report does (D143); its asker keeps it in Moje poznámky, struck through, with
  its answers, until they delete it. Undone from the toast (D146).
- **On the song:** an open question under its line with its own mark (a question mark, not the
  report's flag nor a note's icon), and the number of answers. Hidden with the other notes.
- **In the queue:** a tab "Otázky" beside "Hlášení" (D144), grouped by song as reports are
  (D146), each with the question, where, who, and its last answer's author and time. A tap
  leads to the song at the question.
- **Something new, without email:** the count on the queue icon adds open questions the viewer
  hasn't seen since their last change (asked, or a new answer), not their own. "Seen" is
  per editor, on the server (`song_note_reads`), so it follows them from phone to laptop;
  opening the question marks it seen. In the tab, an unseen one is bold.
- **Offline:** questions and their answers come in `notes.visible` (an editor's device has every
  open one, as with reports). Asking and answering offline wait, as every note does (D133,
  D138); marking seen waits quietly, nothing to say.

## The model

- **`song_notes.kind`** gains `'question'` (the check constraint, as D161 added `'song'`): no
  playlist, never a TODO; closed in the existing `resolved_at`, `resolved_by`. Visibility in
  `NOTE_SELECT` (`src/server/notes/record.ts`): open questions to editors on readable songs,
  closed ones to their asker only. `assertCanChangeNote` and `canChangeNote`
  (`src/client/data/notes.ts`) learn it together.
- **`song_note_answers`**: `id`, `note_id` (→ `song_notes`, cascade), `author_id` (→ users),
  `text`, `created_at`, `updated_at`. Sent inside the question's record (`answers: […]`, built
  field by field in `toNoteRecord`), so the device keeps a question whole.
- **`song_note_reads`**: `note_id`, `user_id`, `seen_at`; "unseen" is the question's last change
  (its own `updated_at` or its newest answer) after `seen_at`. Sent as `seenAt` on the record,
  the viewer's own.
- **Procedures:** `notes.create` takes `kind: 'question'` (editors only); `notes.resolve` closes
  a question too (any editor), renamed in the wording only; new `notes.answer`,
  `notes.updateAnswer`, `notes.deleteAnswer`, `notes.seen`. A private song refuses a question
  (`NOTE_QUESTION_PRIVATE`), and going private is refused while one is open, as with a report
  (`SONG_REPORTED_BY_OTHERS`'s rule, D146).
- **Client:** `openQuestions` beside `openReports`; the queue's tab and count read the device, as
  D144's do.

## Phases

1. **Asking and closing (shipped, D166).** The kind, visibility, the menu item and dialog, the mark on the song,
   "Probráno" with undo, Moje poznámky. Useful alone: a question at a line that editors see,
   talked over elsewhere.
2. **Answers (shipped, D166).** The table, the thread in the dialog, change and delete in place.
3. **In the queue, and what's new (shipped, D166).** The "Otázky" tab, the reads table, the count and the bold
   unseen ones.

## Tests that matter most

- **Leaks:** a player, the song's author who isn't an editor, a signed-out reader never get a
  question or its answers, from `notes.visible` or any procedure (NOT_FOUND, as a hidden
  note). A closed question reaches only its asker.
- **False rejects:** an editor asks on a pending, an approved and a rejected song; another
  editor answers and closes; the asker closes their own; each built as the client builds it.
- **The count:** one's own question and one's own answer never count as new; another's answer
  does, on every device of the viewer, until the question is opened.
- **Deleting** a question takes its answers and reads with it. An account deleted takes its
  notes (`ON DELETE CASCADE`), so its questions go with their answers, and its answers leave
  the others' threads.
- **Offline:** an answer written offline waits and shows marked waiting (D138), then lands.

## Open questions

1. **The song's author** (not an editor): (A) doesn't see questions (proposed), (B) sees and
   answers them, as they see reports on their song.
2. **Who asks:** (A) editors only (proposed), (B) anyone signed in, a question being a gentler
   report.
3. **Phase 3's "new" mark:** (A) per editor on the server (proposed), (B) per device, simpler,
   but a question read on the laptop is still new on the phone.

## As built

- **All three phases in one change**, not one by one: small enough together, and phase 1 alone
  would have shipped a question nobody could answer in the app.
- **A closed question** says so in its own words: `QUESTION_CLOSED` ("Tahle otázka už je
  probraná."), not a report's "Tahle chyba už je vyřešená."
- **Answers live inside the question's record** (`answers`, with `unseen`), so the device keeps a
  question whole; an answer's change touches the question's `updated_at`. An answer written
  offline shows below the rest, "čeká na připojení", until it lands.
- **The asker's question opens in the thread too**, not the note form: changed (pencil) or
  deleted (bin) beside "Ptá se: …", where the other editors see the same thread.
- **At 390 px the queue's four tabs wrap**, "Otázky" on a second row. Left as it is for now.

## Open questions, answered

1. The song's author who isn't an editor doesn't see questions (A, 2026-12-04).
2. Only editors ask (A).
3. What's new is kept per editor on the server (A), `song_note_reads`.
