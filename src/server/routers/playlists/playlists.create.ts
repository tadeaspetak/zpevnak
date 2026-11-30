import { z } from 'zod';
import { playlistVisibilitySchema } from '#shared/playlistVisibility.ts';
import {
  idSchema,
  playlistNameSchema,
  PLAYLIST_MAX_SONGS,
} from '#shared/validators/index.ts';
import { loadVisiblePlaylist } from '../../playlists/load.ts';
import { assertSongsUsable, writeSongs } from '../../playlists/writeSongs.ts';
import { verifiedProcedure } from '../../trpc/trpc.ts';

export const create = verifiedProcedure
  .input(
    z.object({
      name: playlistNameSchema,
      visibility: playlistVisibilitySchema,
      songIds: z.array(idSchema).max(PLAYLIST_MAX_SONGS).default([]),
    }),
  )
  .mutation(async ({ ctx, input }) => {
    const id = await ctx.db.transaction(async (trx) => {
      await assertSongsUsable(trx, input.songIds, ctx.user, null);
      const { rows } = await trx.raw(
        /* sql */ `
          INSERT INTO playlists (owner_id, name, visibility)
          VALUES (:ownerId, :name, :visibility)
          RETURNING id
        `,
        { ownerId: ctx.user.id, name: input.name, visibility: input.visibility },
      );
      const playlistId: number = rows[0].id;
      await writeSongs(trx, playlistId, input.songIds);
      return playlistId;
    });
    return loadVisiblePlaylist(ctx.db, id, ctx.user);
  });
