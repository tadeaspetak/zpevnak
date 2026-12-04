import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.raw(/* sql */ `
    -- A question for the songbook's editors (D166): asked at a line or on the whole song, by an
    -- editor, for the editors; answered, and closed ("Probráno") in resolved_at, as a report is
    -- resolved. No playlist, never a TODO: the constraints on those hold as they are.
    ALTER TABLE song_notes
      DROP CONSTRAINT song_notes_kind,
      ADD CONSTRAINT song_notes_kind
        CHECK (kind IN ('own', 'playlist', 'report', 'song', 'question')),
      DROP CONSTRAINT song_notes_resolved_is_a_report,
      ADD CONSTRAINT song_notes_resolved_kind
        CHECK (resolved_at IS NULL OR kind IN ('report', 'question'));

    -- The answers to a question, in order. Text, who and when: an answer is not a note.
    CREATE TABLE song_note_answers (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      note_id bigint NOT NULL REFERENCES song_notes (id) ON DELETE CASCADE,
      author_id bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      text text NOT NULL CHECK (length(text) BETWEEN 1 AND 2000),
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX song_note_answers_note_idx ON song_note_answers (note_id, created_at);

    -- When an editor last saw a question: what's new to them since, on every device of theirs.
    CREATE TABLE song_note_reads (
      note_id bigint NOT NULL REFERENCES song_notes (id) ON DELETE CASCADE,
      user_id bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
      seen_at timestamptz NOT NULL,
      PRIMARY KEY (note_id, user_id)
    );
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(/* sql */ `
    -- Without the kind, a question has nowhere to be: it goes, with its answers and reads.
    DROP TABLE song_note_reads;
    DROP TABLE song_note_answers;
    DELETE FROM song_notes WHERE kind = 'question';
    ALTER TABLE song_notes
      DROP CONSTRAINT song_notes_resolved_kind,
      ADD CONSTRAINT song_notes_resolved_is_a_report
        CHECK (resolved_at IS NULL OR kind = 'report'),
      DROP CONSTRAINT song_notes_kind,
      ADD CONSTRAINT song_notes_kind CHECK (kind IN ('own', 'playlist', 'report', 'song'));
  `);
}
