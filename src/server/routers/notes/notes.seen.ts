import { z } from 'zod';
import { idSchema } from '#shared/validators/index.ts';
import { loadNote, loadOpenQuestion, markQuestionSeen } from '../../notes/record.ts';
import { verifiedProcedure } from '../../trpc/trpc.ts';

/**
 * An editor has opened a question (D166): nothing in it is new to them any more, on any of their
 * devices. Returns the question as it now stands.
 */
export const seen = verifiedProcedure
  .input(z.object({ id: idSchema }))
  .mutation(async ({ ctx, input }) => {
    await loadOpenQuestion(ctx.db, input.id, ctx.user);
    await markQuestionSeen(ctx.db, input.id, ctx.user);
    return { note: await loadNote(ctx.db, input.id, ctx.user) };
  });
