import { useState } from 'react';
import { readLocal, writeLocal } from '../data/local.ts';

/** On the device: the text, and the song's version (`updatedAt`) it was started from. */
type Stored = { text: string; base: string | null };
type State = { edited: Stored | null; restored: boolean };

/** A draft as stored; one from before drafts kept their base is just its text. */
function readStored(raw: string | null): Stored | null {
  if (raw === null) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof (parsed as Stored).text === 'string'
    ) {
      const { text, base } = parsed as Stored;
      return { text, base: typeof base === 'string' ? base : null };
    }
  } catch {
    // Plain text: an older draft.
  }
  return { text: raw, base: null };
}

/**
 * ChordPro being written, kept on the device as it is typed, so the back arrow, search, a reload
 * or a dead battery don't throw it away. Opening the page again carries on where it was left.
 * `original` is what the page starts from (the template, or the song as saved); the draft is
 * forgotten once it is saved, discarded, or typed back to the original. A page for another song
 * is another component (keyed by the song), so `key` stays the same for the hook's life.
 *
 * `base` is the song's version as the page has it (`updatedAt`; none for a new song). A draft
 * remembers the version it was started from and is saved against that one (D106, D183), so a
 * draft from before someone else's save is refused rather than written over it: `stale` says so,
 * and `keep` takes the newer song as the draft's base, knowingly.
 */
export function useDraft(key: string, original: string | undefined, base?: string) {
  const [state, setState] = useState<State>(() => {
    const saved = readStored(readLocal(`draft:${key}`));
    return { edited: saved, restored: saved !== null };
  });
  const edited =
    state.edited !== null && state.edited.text !== original ? state.edited : null;

  const write = (next: Stored | null, restored: boolean) => {
    const keep = next !== null && next.text !== original;
    writeLocal(`draft:${key}`, keep ? JSON.stringify(next) : null);
    setState({ edited: keep ? next : null, restored: keep && restored });
  };

  return {
    source: edited?.text ?? original,
    dirty: edited !== null,
    /** Opened on a draft left from before: say so, and offer to start over. */
    restored: state.restored && edited !== null,
    /** The version a save is checked against: the draft's own, or the page's. */
    base: edited?.base ?? base,
    /** The draft was started from an older version of the song than the page has now. */
    stale: Boolean(edited?.base) && base !== undefined && edited?.base !== base,
    setSource: (text: string) =>
      write({ text, base: edited?.base ?? base ?? null }, state.restored),
    /** Keeps the draft over the newer song: from now on it is saved against that one. */
    keep: () => {
      if (edited) {
        write({ text: edited.text, base: base ?? null }, state.restored);
      }
    },
    /** Saved: there is nothing left to keep. */
    clear: () => write(null, false),
    /**
     * Thrown away, with a way back (D87): the returned function puts the same draft back, on
     * the device too, so it works after the page has gone.
     */
    discard: () => {
      const thrown = edited;
      write(null, false);
      return () => {
        if (thrown) {
          write(thrown, true);
        }
      };
    },
  };
}
