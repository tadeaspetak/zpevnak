import type { Knex } from 'knex';
import type { SessionUser } from '../auth/sessions.ts';
import { assertCanEdit, PLAYLIST_VISIBLE } from '../playlists/load.ts';
import { canChangeSong, isEditor } from '#shared/songs.ts';
import { loadSongRow } from '../songs/load.ts';
import { SONG_READABLE } from '../songs/record.ts';
import { fail } from '../trpc/trpc.ts';

/**
 * What a note is (D135, D143, D161, D166): its author's own, a playlist's, a report of a mistake
 * in the song, for the songbook's editors and the song's author, one for everyone who reads it,
 * or a question for the editors.
 */
type NoteKind = 'own' | 'playlist' | 'report' | 'song' | 'question';

/** An answer to a question (D166), as Postgres's JSON gives it. */
type AnswerRow = {
  id: number;
  authorId: number;
  authorName: string;
  text: string;
  createdAt: string;
  updatedAt: string;
};

type NoteRow = {
  id: number;
  song_id: number;
  kind: NoteKind;
  playlist_id: number | null;
  author_id: number;
  author_name: string;
  text: string;
  todo: boolean;
  done_at: Date | null;
  line_index: number | null;
  line_text: string | null;
  resolved_at: Date | null;
  created_at: Date;
  updated_at: Date;
  answers: AnswerRow[];
  unseen: boolean;
};

/**
 * Notes the viewer may see (D135), on songs they may read (a private song's notes go with it):
 * their own, and the notes of every playlist they may open (a public one's visitors too) on a
 * song still in it. A song taken out of a playlist keeps its notes there, out of sight, until
 * it comes back. A report (D143): its author's, always; open, the songbook's editors' and the
 * song's author's too, never a player's. One for everyone (D161): everyone's who reads the song,
 * signed in or not. A question (D166): its asker's, always; open, the editors', with its answers
 * in order and whether something in it is new to the viewer (asked by someone else and never
 * opened, or answered by someone else since they last saw it). Binds `:viewerId`.
 */
const NOTE_SELECT = /* sql */ `
  SELECT n.id, n.song_id, n.kind, n.playlist_id, n.author_id, a.display_name AS author_name,
         n.text, n.todo, n.done_at, n.line_index, n.line_text, n.resolved_at, n.created_at,
         n.updated_at,
         CASE WHEN n.kind = 'question' THEN (
           SELECT coalesce(json_agg(json_build_object(
             'id', x.id, 'authorId', x.author_id, 'authorName', u.display_name,
             'text', x.text, 'createdAt', x.created_at, 'updatedAt', x.updated_at
           ) ORDER BY x.created_at, x.id), '[]'::json)
           FROM song_note_answers x JOIN users u ON u.id = x.author_id
           WHERE x.note_id = n.id
         ) ELSE '[]'::json END AS answers,
         coalesce(n.kind = 'question' AND n.resolved_at IS NULL AND (
           (n.author_id <> :viewerId AND r.seen_at IS NULL)
           OR EXISTS (
             SELECT 1 FROM song_note_answers x
             WHERE x.note_id = n.id AND x.author_id <> :viewerId
               AND (r.seen_at IS NULL OR x.created_at > r.seen_at)
           )
         ), false) AS unseen
  FROM song_notes n
  JOIN users a ON a.id = n.author_id
  JOIN songs s ON s.id = n.song_id
  LEFT JOIN song_note_reads r ON r.note_id = n.id AND r.user_id = :viewerId
  WHERE ${SONG_READABLE} AND (
    (n.kind IN ('own', 'report', 'question') AND n.author_id = :viewerId)
    OR n.kind = 'song'
    OR (n.kind = 'playlist' AND EXISTS (
      SELECT 1 FROM playlists p
      JOIN playlist_songs ps ON ps.playlist_id = p.id AND ps.song_id = n.song_id
      WHERE p.id = n.playlist_id AND ${PLAYLIST_VISIBLE}
    ))
    OR (n.kind = 'report' AND n.resolved_at IS NULL AND (
      s.created_by = :viewerId
      OR EXISTS (
        SELECT 1 FROM users v WHERE v.id = :viewerId AND v.role IN ('editor', 'admin')
      )
    ))
    OR (n.kind = 'question' AND n.resolved_at IS NULL AND EXISTS (
      SELECT 1 FROM users v WHERE v.id = :viewerId AND v.role IN ('editor', 'admin')
    ))
  )
`;

/** A note as the client gets it. An allow-list: never spread a row here. */
function toNoteRecord(row: NoteRow) {
  return {
    id: Number(row.id),
    songId: Number(row.song_id),
    kind: row.kind,
    /** The playlist it's for, a playlist's note's; null for any other. */
    playlistId: row.playlist_id === null ? null : Number(row.playlist_id),
    authorId: Number(row.author_id),
    authorName: row.author_name,
    text: row.text,
    todo: row.todo,
    doneAt: row.done_at?.toISOString() ?? null,
    /** Where it is: the line's place among the song's lines and its words; null: the song. */
    line:
      row.line_index === null || row.line_text === null
        ? null
        : { index: row.line_index, text: row.line_text },
    /** A report fixed (D143), a question talked through (D166); null while open, and for any other note. */
    resolvedAt: row.resolved_at?.toISOString() ?? null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    /** A question's answers, oldest first (D166); none on any other note. */
    answers: row.answers.map((answer) => ({
      id: Number(answer.id),
      authorId: Number(answer.authorId),
      authorName: answer.authorName,
      text: answer.text,
      createdAt: new Date(answer.createdAt).toISOString(),
      updatedAt: new Date(answer.updatedAt).toISOString(),
    })),
    /** An open question with something the viewer hasn't seen (D166); false for any other note. */
    unseen: row.unseen,
  };
}
export type NoteRecord = ReturnType<typeof toNoteRecord>;

/** Every note the viewer may see, the newest first. */
export async function loadVisibleNotes(db: Knex, viewer: SessionUser | null) {
  const { rows } = await db.raw<{ rows: NoteRow[] }>(
    /* sql */ `${NOTE_SELECT} ORDER BY n.created_at DESC, n.id DESC`,
    { viewerId: viewer?.id ?? null },
  );
  return rows.map(toNoteRecord);
}

/** The note, if the viewer may see it; else null. */
export async function findNote(db: Knex, id: number, viewer: SessionUser | null) {
  const { rows } = await db.raw<{ rows: NoteRow[] }>(
    /* sql */ `${NOTE_SELECT} AND n.id = :id`,
    { id, viewerId: viewer?.id ?? null },
  );
  const row = rows[0];
  return row ? toNoteRecord(row) : null;
}

/** The note, if the viewer may see it; else NOT_FOUND, whatever it is (hide existence). */
export async function loadNote(db: Knex, id: number, viewer: SessionUser | null) {
  const note = await findNote(db, id, viewer);
  if (!note) {
    fail('NOT_FOUND', 'NOT_FOUND');
  }
  return note;
}

/** Whether the viewer may change the song (`canChangeSong`): who writes its notes for everyone. */
export async function assertCanChangeSong(db: Knex, songId: number, viewer: SessionUser) {
  const row = await loadSongRow(db, songId, viewer);
  const song = { status: row.status, createdBy: row.created_by, role: row.viewer_role };
  if (!canChangeSong(viewer, song)) {
    fail('FORBIDDEN', 'FORBIDDEN');
  }
}

/**
 * Who may change or delete a note (D135): one's own, its author (nobody else even sees it); a
 * playlist's, whoever may edit that playlist (shared work, as its songs are), so a reader who
 * sees it gets FORBIDDEN; a report, its author (D143): the editors who see it resolve it
 * (`notes.resolve`), they don't rewrite it; one for everyone (D161), its author or whoever may
 * change the song; a question (D166), its asker: the other editors answer it.
 */
export async function assertCanChangeNote(db: Knex, id: number, viewer: SessionUser) {
  const note = await loadNote(db, id, viewer);
  if (note.kind === 'song' && note.authorId !== viewer.id) {
    await assertCanChangeSong(db, note.songId, viewer);
  }
  if (note.kind === 'playlist' && note.playlistId !== null) {
    await assertCanEdit(db, note.playlistId, viewer);
  }
  if (
    (note.kind === 'report' || note.kind === 'question') &&
    note.authorId !== viewer.id
  ) {
    fail('FORBIDDEN', 'FORBIDDEN');
  }
  return note;
}

/**
 * A question still open, that the viewer answers or reads (D166): an editor's, as only they see
 * one. NOT_FOUND for any other note, as one hidden; QUESTION_CLOSED once talked through.
 */
export async function loadOpenQuestion(db: Knex, id: number, viewer: SessionUser) {
  const note = await loadNote(db, id, viewer);
  if (note.kind !== 'question' || !isEditor(viewer)) {
    fail('NOT_FOUND', 'NOT_FOUND');
  }
  if (note.resolvedAt !== null) {
    fail('BAD_REQUEST', 'QUESTION_CLOSED');
  }
  return note;
}

/** The viewer has seen the question as it stands: nothing in it is new to them any more. */
export async function markQuestionSeen(db: Knex, noteId: number, viewer: SessionUser) {
  await db.raw(
    /* sql */ `
      INSERT INTO song_note_reads (note_id, user_id, seen_at) VALUES (:noteId, :userId, now())
      ON CONFLICT (note_id, user_id) DO UPDATE SET seen_at = now()
    `,
    { noteId, userId: viewer.id },
  );
}
