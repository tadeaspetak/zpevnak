import type { Knex } from 'knex';

// Outside the batch's transaction, so a song can be un-approved right after it runs.
export const config = { transaction: false };

export async function up(knex: Knex): Promise<void> {
  await knex.raw(/* sql */ `
    -- An approval taken back is part of the song's history too: which text, and by whom (D165).
    ALTER TYPE song_version_kind ADD VALUE 'unapprove';
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(/* sql */ `
    DELETE FROM song_versions WHERE kind = 'unapprove';

    ALTER TYPE song_version_kind RENAME TO song_version_kind_old;
    CREATE TYPE song_version_kind AS ENUM ('create', 'edit', 'approve', 'reject');
    ALTER TABLE song_versions
      ALTER COLUMN kind TYPE song_version_kind USING kind::text::song_version_kind;
    DROP TYPE song_version_kind_old;
  `);
}
