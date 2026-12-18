import { showUndoToast } from '../components/UndoToast.tsx';
import type { useDraft } from '../hooks/useDraft.ts';
import type { useI18n } from '../i18n/index.tsx';

type Draft = ReturnType<typeof useDraft>;
type T = ReturnType<typeof useI18n>['t'];

/** Throws a draft away, „Beru zpátky“ in the toast (D87, D139): typing is too dear to lose. */
function discardWithUndo(draft: Draft, t: T) {
  const undo = draft.discard();
  showUndoToast({
    id: 'draft-discarded',
    message: t('editor.draftDiscarded'),
    onUndo: async () => undo(),
  });
}

/**
 * What the editor offers about a draft left from before (D95, D183), the same on every page
 * that edits a song: throw it away (with an undo), or, started from an older version than the
 * one saved now, take that version or keep the draft over it.
 */
export function draftNotices(draft: Draft, t: T) {
  return {
    onDiscardDraft: draft.restored ? () => discardWithUndo(draft, t) : undefined,
    staleDraft: draft.stale
      ? { onTakeCurrent: () => discardWithUndo(draft, t), onKeep: draft.keep }
      : undefined,
  };
}
