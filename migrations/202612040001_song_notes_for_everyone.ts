import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.raw(/* sql */ `
    -- A note for everyone who reads the song (D161): at a line, by whoever may change the song.
    -- No playlist, never a TODO, never resolved: the constraints on those hold as they are.
    ALTER TABLE song_notes
      DROP CONSTRAINT song_notes_kind,
      ADD CONSTRAINT song_notes_kind CHECK (kind IN ('own', 'playlist', 'report', 'song'));
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(/* sql */ `
    -- Without the kind, a note for everyone has nowhere to be: they go.
    DELETE FROM song_notes WHERE kind = 'song';
    ALTER TABLE song_notes
      DROP CONSTRAINT song_notes_kind,
      ADD CONSTRAINT song_notes_kind CHECK (kind IN ('own', 'playlist', 'report'));
  `);
}
