import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.raw(/* sql */ `
    -- Who a playlist is for, of three (D156): a public playlist may now be left out of the
    -- lists. Every public one so far stays listed, as it was.
    ALTER TABLE playlists ADD COLUMN visibility text;
    UPDATE playlists SET visibility = CASE WHEN is_public THEN 'public' ELSE 'private' END;
    ALTER TABLE playlists
      ALTER COLUMN visibility SET NOT NULL,
      ALTER COLUMN visibility SET DEFAULT 'private',
      ADD CONSTRAINT playlists_visibility CHECK (visibility IN ('private', 'unlisted', 'public')),
      DROP COLUMN is_public;
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(/* sql */ `
    -- An unlisted playlist opened to anyone: back, it is public, and listed.
    ALTER TABLE playlists ADD COLUMN is_public boolean NOT NULL DEFAULT false;
    UPDATE playlists SET is_public = visibility <> 'private';
    ALTER TABLE playlists DROP CONSTRAINT playlists_visibility, DROP COLUMN visibility;
  `);
}
