import { z } from 'zod';
import { inSearch } from '#shared/songs.ts';
import {
  idSchema,
  playlistNameSchema,
  type SongStatus,
} from '#shared/validators/index.ts';
import { loadVisiblePlaylist } from '../../playlists/load.ts';
import { assertSongsUsable, writeSongs } from '../../playlists/writeSongs.ts';
import { verifiedProcedure } from '../../trpc/trpc.ts';

/**
 * A copy of a playlist the viewer can open, theirs and private (D159): its songs in order and
 * the keys it plays them in (D131), as far as the viewer may put each in a playlist of their own;
 * not its people, invites or notes. The name is the client's, worded in the reader's language.
 */
export const duplicate = verifiedProcedure
  .input(z.object({ id: idSchema, name: playlistNameSchema }))
  .mutation(async ({ ctx, input }) => {
    const id = await ctx.db.transaction(async (trx) => {
      // Lists only the songs the viewer may read (D128), and answers NOT_FOUND to anyone who
      // may not open it.
      const original = await loadVisiblePlaylist(trx, input.id, ctx.user);
      // Someone else's rejected song stays where it was (D77), but goes into no new playlist.
      const { rows } = await trx.raw<{
        rows: { id: number; status: SongStatus; created_by: number | null }[];
      }>(/* sql */ `SELECT id, status, created_by FROM songs WHERE id = ANY(:ids)`, {
        ids: original.songIds,
      });
      const usable = new Set(
        rows
          .filter((r) =>
            inSearch({ status: r.status, createdBy: r.created_by }, ctx.user.id),
          )
          .map((r) => Number(r.id)),
      );
      const songIds = original.songIds.filter((songId) => usable.has(songId));
      await assertSongsUsable(trx, songIds, ctx.user, null);

      const { rows: made } = await trx.raw<{ rows: { id: number }[] }>(
        /* sql */ `
          INSERT INTO playlists (owner_id, name, visibility)
          VALUES (:ownerId, :name, 'private')
          RETURNING id
        `,
        { ownerId: ctx.user.id, name: input.name },
      );
      const playlistId = Number(made[0]?.id);
      await writeSongs(trx, playlistId, songIds);
      for (const songId of songIds) {
        const key = original.songKeys[songId];
        if (key) {
          await trx.raw(
            /* sql */ `
              INSERT INTO playlist_song_keys (playlist_id, song_id, semitones, from_pitch)
              VALUES (:playlistId, :songId, :semitones, :from)
            `,
            { playlistId, songId, semitones: key.semitones, from: key.from },
          );
        }
      }
      return playlistId;
    });
    return loadVisiblePlaylist(ctx.db, id, ctx.user);
  });
