import { router } from '../../trpc/trpc.ts';
import { answer, deleteAnswer, updateAnswer } from './notes.answers.ts';
import { create } from './notes.create.ts';
import { deleteNote } from './notes.delete.ts';
import { resolve } from './notes.resolve.ts';
import { seen } from './notes.seen.ts';
import { update } from './notes.update.ts';
import { visible } from './notes.visible.ts';

/**
 * Notes on songs: an author's own, a playlist's (D135), a report for the editors (D143), one for
 * everyone (D161), or a question for the editors with its answers (D166).
 */
export const notesRouter = router({
  visible,
  create,
  update,
  delete: deleteNote,
  resolve,
  answer,
  updateAnswer,
  deleteAnswer,
  seen,
});
