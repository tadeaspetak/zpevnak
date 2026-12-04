import { z } from 'zod';
import { idSchema, noteTextSchema } from '#shared/validators/index.ts';
import type { Knex } from 'knex';
import type { SessionUser } from '../../auth/sessions.ts';
import { loadNote, loadOpenQuestion, markQuestionSeen } from '../../notes/record.ts';
import { fail, verifiedProcedure } from '../../trpc/trpc.ts';

/**
 * Answers to a question for the editors (D166): any editor answers an open one; an answer is
 * changed or deleted by its author alone, while the question is open. Each returns the question
 * as it now stands, for the device to keep whole. A change touches the question's `updated_at`,
 * so the device's copy and the server's compare as they do for any note.
 */
async function touch(db: Knex, noteId: number) {
  await db.raw(/* sql */ `UPDATE song_notes SET updated_at = now() WHERE id = :noteId`, {
    noteId,
  });
}

/** The answer, its own author's, on a question still open; else as if it weren't there. */
async function loadOwnAnswer(db: Knex, id: number, viewer: SessionUser) {
  const { rows } = await db.raw<{ rows: { note_id: number; author_id: number }[] }>(
    /* sql */ `SELECT note_id, author_id FROM song_note_answers WHERE id = :id`,
    { id },
  );
  const row = rows[0];
  if (!row) {
    fail('NOT_FOUND', 'NOT_FOUND');
  }
  // Seen only by who sees the question: anyone else, as if it weren't there.
  const question = await loadOpenQuestion(db, Number(row.note_id), viewer);
  if (Number(row.author_id) !== viewer.id) {
    fail('FORBIDDEN', 'FORBIDDEN');
  }
  return question;
}

export const answer = verifiedProcedure
  .input(z.object({ noteId: idSchema, text: noteTextSchema }))
  .mutation(async ({ ctx, input }) => {
    await loadOpenQuestion(ctx.db, input.noteId, ctx.user);
    await ctx.db.transaction(async (trx) => {
      await trx.raw(
        /* sql */ `
          INSERT INTO song_note_answers (note_id, author_id, text)
          VALUES (:noteId, :authorId, :text)
        `,
        { noteId: input.noteId, authorId: ctx.user.id, text: input.text },
      );
      await touch(trx, input.noteId);
      // Who answers has read what came before.
      await markQuestionSeen(trx, input.noteId, ctx.user);
    });
    return { note: await loadNote(ctx.db, input.noteId, ctx.user) };
  });

export const updateAnswer = verifiedProcedure
  .input(z.object({ id: idSchema, text: noteTextSchema }))
  .mutation(async ({ ctx, input }) => {
    const question = await loadOwnAnswer(ctx.db, input.id, ctx.user);
    await ctx.db.transaction(async (trx) => {
      await trx.raw(
        /* sql */ `
          UPDATE song_note_answers SET text = :text, updated_at = now() WHERE id = :id
        `,
        input,
      );
      await touch(trx, question.id);
    });
    return { note: await loadNote(ctx.db, question.id, ctx.user) };
  });

export const deleteAnswer = verifiedProcedure
  .input(z.object({ id: idSchema }))
  .mutation(async ({ ctx, input }) => {
    const question = await loadOwnAnswer(ctx.db, input.id, ctx.user);
    await ctx.db.transaction(async (trx) => {
      await trx.raw(/* sql */ `DELETE FROM song_note_answers WHERE id = :id`, input);
      await touch(trx, question.id);
    });
    return { note: await loadNote(ctx.db, question.id, ctx.user) };
  });
