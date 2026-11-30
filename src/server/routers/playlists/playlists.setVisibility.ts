import { z } from 'zod';
import { playlistVisibilitySchema } from '#shared/playlistVisibility.ts';
import { idSchema } from '#shared/validators/index.ts';
import { assertOwner, loadVisiblePlaylist } from '../../playlists/load.ts';
import { verifiedProcedure } from '../../trpc/trpc.ts';

/** Who the playlist is for: private, unlisted or public (D156). Its owner's to say. */
export const setVisibility = verifiedProcedure
  .input(z.object({ id: idSchema, visibility: playlistVisibilitySchema }))
  .mutation(async ({ ctx, input }) => {
    await assertOwner(ctx.db, input.id, ctx.user);
    await ctx.db.raw(
      /* sql */ `UPDATE playlists SET visibility = :visibility, updated_at = now() WHERE id = :id`,
      input,
    );
    return loadVisiblePlaylist(ctx.db, input.id, ctx.user);
  });
