import { z } from 'zod';
import { idSchema, seenAtSchema } from '#shared/validators/index.ts';
import { assertUnchanged, loadSongRow, loadSong } from '../../songs/load.ts';
import { recordVersion } from '../../songs/versions.ts';
import { editorProcedure, fail } from '../../trpc/trpc.ts';

/**
 * An editor takes an approval back (D165): the song waits in the queue again, marked unverified
 * everywhere, as a new song does. Nothing else changes: its text, author and playlists stay. The
 * version records which text lost its approval, and who took it.
 */
export const unverify = editorProcedure
  .input(z.object({ id: idSchema, seenAt: seenAtSchema }))
  .mutation(async ({ ctx, input }) => {
    await ctx.db.transaction(async (trx) => {
      const row = await loadSongRow(trx, input.id, ctx.user, { forUpdate: true });
      if (row.status !== 'verified') {
        fail('BAD_REQUEST', 'SONG_NOT_VERIFIED');
      }
      assertUnchanged(row, input.seenAt);
      await trx.raw(
        /* sql */ `
          UPDATE songs SET status = 'pending', updated_at = now() WHERE id = :id
        `,
        { id: input.id },
      );
      await recordVersion(trx, input.id, 'unapprove', ctx.user.id);
    });
    return loadSong(ctx.db, input.id, ctx.user);
  });
