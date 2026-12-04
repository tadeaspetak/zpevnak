import { opensToAnyone, type PlaylistVisibility } from '#shared/playlistVisibility.ts';
import {
  Button,
  Checkbox,
  Group,
  Modal,
  SegmentedControl,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconPencil } from '@tabler/icons-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { url } from '#shared/urls.ts';
import type { NotePlace } from '#shared/notes.ts';
import { NOTE_TEXT_MAX } from '#shared/validators/index.ts';
import { putNote, settleNote, useCatalog, waitNote } from '../data/catalog.ts';
import { useMe } from '../hooks/useMe.ts';
import { notifyIfQueued } from '../data/offline.ts';
import type { NoteRecord, SongRecord } from '../data/store.ts';
import { showUndoToast } from '../components/UndoToast.tsx';
import { useI18n } from '../i18n/index.tsx';
import { trpc } from '../trpc.ts';
import { QuestionThread } from './QuestionThread.tsx';

/**
 * What the dialog is about: a new note of a kind chosen in the line's menu (D149), at a line
 * (null: the whole song); one to change; a report for whoever may fix the song to read and
 * resolve (D143); or a question for the editors, to read, answer and close (D166).
 */
export type NoteTarget =
  | { kind: 'new'; songId: number; place: NotePlace | null; as: NewNote }
  | { kind: 'edit'; note: NoteRecord }
  | { kind: 'review'; note: NoteRecord }
  | { kind: 'thread'; note: NoteRecord };

/**
 * What a new note is, chosen in the line's menu (D149, D161): a note (whom it's for chosen in
 * its dialog: one's own, the playlist's, or everyone's), a TODO of one's own, a report of a
 * mistake (D143), or a question for the editors (D166).
 */
export type NewNote = 'note' | 'todo' | 'report' | 'question';

/**
 * Whom a note is for, and so what it is: one's own, a TODO, the playlist's, a report, everyone's,
 * the editors' question.
 */
type Audience = 'own' | 'todo' | 'playlist' | 'report' | 'song' | 'question';

type Props = {
  target: NoteTarget | null;
  /** The playlist being played from, where the reader may write its notes (D135). */
  playlist: { id: number; name: string; visibility: PlaylistVisibility } | null;
  /**
   * The song, as loaded, for whoever may change it: they resolve reports, their own here too
   * (D143), and write notes for everyone (D161). Null for anyone else.
   */
  fixing: SongRecord | null;
  onClose: () => void;
  /** After a note is saved. */
  onSaved?: () => void;
};

/**
 * Writing, changing and deleting notes (D135), wherever it's done: the dialog, or right in
 * Moje poznámky (D139). What the server returns goes into the catalog. Offline, a change shows at once,
 * marked as waiting (`waitNote`), until its request ends; online it shows when the server has
 * it, a moment later, rather than flash "waiting". Kept by a component that stays mounted, so
 * a request waiting for the connection still lands.
 */
export function useNoteRequests() {
  const { t, tError } = useI18n();
  const { me } = useMe();
  const { notes } = useCatalog();
  const onError = (error: unknown) =>
    notifications.show({ color: 'red', message: tError(error) });
  const remove = trpc.notes.delete.useMutation({
    onMutate: (input) => {
      if (!navigator.onLine) {
        waitNote(input.id, null);
      }
    },
    onSuccess: (_, { id }) => putNote(id, null),
    onError: (error) => onError(error),
    onSettled: (_result, _error, input) => settleNote(input.id),
  });
  const resolve = trpc.notes.resolve.useMutation({
    onSuccess: ({ note }, { id }) => putNote(id, note),
    onError: (error, { id }) => {
      const code = (error as { message?: string }).message;
      const kind = notes.get(id)?.kind;
      if (
        code === 'NOT_FOUND' ||
        code === 'NOTE_RESOLVED' ||
        code === 'QUESTION_CLOSED'
      ) {
        putNote(id, null);
        notifications.show({
          message:
            kind === 'question'
              ? t('notes.alreadyTalkedThrough')
              : t('notes.alreadyResolved'),
        });
      } else {
        onError(error);
      }
    },
    onSettled: (_result, _error, { id }) => settleNote(id),
  });
  // A question's answers come back in the question: the device keeps it whole (D166).
  const putQuestion = ({ note }: { note: NoteRecord }) => putNote(note.id, note);
  const answer = trpc.notes.answer.useMutation({
    onMutate: (input) => {
      const was = notes.get(input.noteId);
      if (navigator.onLine || !was || !me) {
        return;
      }
      const now = new Date().toISOString();
      // Shown at once, below the rest, marked waiting with the question (D138).
      waitNote(input.noteId, {
        ...was,
        answers: [
          ...was.answers,
          {
            id: -Date.now(),
            authorId: me.id,
            authorName: me.displayName,
            text: input.text,
            createdAt: now,
            updatedAt: now,
          },
        ],
      });
    },
    onSuccess: putQuestion,
    onError: (error) => onError(error),
    onSettled: (_result, _error, input) => settleNote(input.noteId),
  });
  const removeAnswer = trpc.notes.deleteAnswer.useMutation({
    onSuccess: putQuestion,
    onError: (error) => onError(error),
  });
  return {
    answer,
    updateAnswer: trpc.notes.updateAnswer.useMutation({
      onSuccess: putQuestion,
      onError: (error) => onError(error),
    }),
    /** Nothing in the question is new to the viewer any more (D166); quietly, no toast. */
    seen: trpc.notes.seen.useMutation({ onSuccess: putQuestion }),
    /**
     * An answer deleted at once, taken back by one tap (D139): `hide` keeps it from sight in the
     * thread while the toast says so, `show` brings it back on an undo.
     */
    deleteAnswerWithUndo: (
      answerId: number,
      { hide, show }: { hide: () => void; show: () => void },
    ) => {
      hide();
      showUndoToast({
        id: `answer-deleted-${answerId}`,
        message: t('notes.answerDeleted'),
        onUndo: async () => show(),
        onKept: () => {
          removeAnswer.mutate({ id: answerId });
          notifyIfQueued(t('common.savesWhenOnline'));
        },
      });
    },
    create: trpc.notes.create.useMutation({
      onMutate: (input) => {
        if (navigator.onLine || !me) {
          return {};
        }
        const now = new Date().toISOString();
        // Below every real id, and apart from any other note waiting.
        const id = -Date.now();
        waitNote(id, {
          id,
          songId: input.songId,
          kind: input.kind,
          playlistId: input.playlistId,
          authorId: me.id,
          authorName: me.displayName,
          text: input.text,
          todo: input.todo,
          doneAt: null,
          line: input.line,
          resolvedAt: null,
          createdAt: now,
          updatedAt: now,
          answers: [],
          unseen: false,
        });
        return { waitingId: id };
      },
      onSuccess: (note) => putNote(note.id, note),
      onError: (error) => onError(error),
      onSettled: (_note, _error, _input, context) => {
        if (context?.waitingId !== undefined) {
          settleNote(context.waitingId);
        }
      },
    }),
    update: trpc.notes.update.useMutation({
      onMutate: (input) => {
        const was = notes.get(input.id);
        if (navigator.onLine || !was) {
          return;
        }
        waitNote(input.id, {
          ...was,
          text: input.text,
          todo: input.todo,
          doneAt:
            input.todo && input.done ? (was.doneAt ?? new Date().toISOString()) : null,
        });
      },
      onSuccess: (note) => putNote(note.id, note),
      onError: (error) => onError(error),
      onSettled: (_note, _error, input) => settleNote(input.id),
    }),
    /**
     * A report fixed (D143), at once and taken back by one tap (D139), as a note is deleted:
     * it goes from sight while the toast says so, and is sent when the toast closes. Its
     * reporter keeps it, resolved (the server returns it to them); for anyone else it's gone.
     * Resolved meanwhile by another editor, it just goes.
     */
    resolveWithUndo: (note: NoteRecord) => {
      waitNote(note.id, null);
      showUndoToast({
        id: `note-resolved-${note.id}`,
        message:
          note.kind === 'question'
            ? t('notes.talkedThroughDone')
            : t('notes.resolvedDone'),
        onUndo: async () => settleNote(note.id),
        onKept: () => {
          resolve.mutate({ id: note.id });
          notifyIfQueued(t('common.savesWhenOnline'));
        },
      });
    },
    /**
     * Deleted at once, taken back by one tap (D139): the note goes from sight while the toast
     * says so, and the request is sent only when the toast closes without an undo. Closed with
     * the app before then, the note is still there.
     */
    deleteWithUndo: (note: NoteRecord) => {
      waitNote(note.id, null);
      showUndoToast({
        id: `note-deleted-${note.id}`,
        message: t('notes.deleted'),
        onUndo: async () => settleNote(note.id),
        onKept: () => {
          remove.mutate({ id: note.id });
          notifyIfQueued(t('common.savesWhenOnline'));
        },
      });
    },
  };
}

export type NoteRequests = ReturnType<typeof useNoteRequests>;

/**
 * Writing a note on a song, or changing one (D135): its text, who it's for (one's own, the
 * playlist's, everyone's, D161, or a report for the editors, D143; chosen when it's written),
 * and for one's own, TODO and done. The title, the field and the button follow that choice:
 * the one place a private thought could be published by mistake. A report also opens here for
 * whoever may fix the song, to resolve it. The
 * requests live here, kept mounted, not in the form: one waiting for the connection (D133)
 * outlives the form, closed meanwhile, and still lands in the catalog, or says why it didn't.
 */
export function NoteModal({ target, ...props }: Props) {
  const { t } = useI18n();
  const requests = useNoteRequests();
  const key =
    target === null
      ? 'closed'
      : target.kind === 'new'
        ? `new-${target.place?.place ?? 'song'}-${target.as}`
        : `${target.kind}-${target.note.id}`;
  const title =
    target === null
      ? ''
      : target.kind === 'new'
        ? t(NEW_TITLE[target.as])
        : target.note.kind === 'report'
          ? t('notes.report')
          : target.note.kind === 'question'
            ? t('notes.kindQuestion')
            : target.note.todo
              ? t('notes.kindTodo')
              : t('notes.edit');
  // Deleted at once, as in Moje poznámky, taken back from the toast (D139): the dialog closes.
  const deleteNote = (note: NoteRecord) => {
    requests.deleteWithUndo(note);
    props.onClose();
  };
  const resolveNote = (note: NoteRecord) => {
    requests.resolveWithUndo(note);
    props.onClose();
  };
  return (
    <Modal opened={target !== null} onClose={props.onClose} title={title}>
      {target?.kind === 'thread' && (
        <QuestionThread
          key={key}
          note={target.note}
          requests={requests}
          onDelete={deleteNote}
          onClose={props.onClose}
        />
      )}
      {target?.kind === 'review' && (
        <ReportReview
          key={key}
          note={target.note}
          onResolve={props.fixing ? resolveNote : null}
        />
      )}
      {/* A fresh form for each note: nothing typed for one carries over to the next. */}
      {(target?.kind === 'new' || target?.kind === 'edit') && (
        <NoteForm
          key={key}
          target={target}
          requests={requests}
          onDelete={deleteNote}
          onResolve={resolveNote}
          {...props}
        />
      )}
    </Modal>
  );
}

/** A new note's title, by what was picked in the menu. */
const NEW_TITLE = {
  note: 'notes.new',
  todo: 'notes.newTodo',
  report: 'song.reportMistake',
  question: 'notes.kindQuestion',
} as const;

/** What saves a new note, by whom it's for: saying what will happen. */
const SUBMIT = {
  own: 'common.save',
  todo: 'common.save',
  playlist: 'common.save',
  report: 'notes.sendReport',
  song: 'common.save',
  question: 'notes.ask',
} as const;

function NoteForm({
  target,
  playlist,
  fixing,
  onClose,
  onSaved,
  requests: { create, update },
  onDelete,
  onResolve,
}: Props & {
  target: Extract<NoteTarget, { kind: 'new' | 'edit' }>;
  requests: NoteRequests;
  onDelete: (note: NoteRecord) => void;
  onResolve: (note: NoteRecord) => void;
}) {
  const { t } = useI18n();
  const { playlists } = useCatalog();
  const existing = target.kind === 'edit' ? target.note : null;
  const ownPlaylist =
    existing && existing.playlistId !== null
      ? playlists.get(existing.playlistId)
      : undefined;
  const [text, setText] = useState(existing?.text ?? '');
  const [done, setDone] = useState(existing !== null && existing.doneAt !== null);
  // Whom a new note may be for (D161): oneself always; the playlist being played from, if the
  // reader may edit it; everyone, if they may change the song.
  const choices: Audience[] = [
    'own',
    ...(playlist ? (['playlist'] as const) : []),
    ...(fixing ? (['song'] as const) : []),
  ];
  const [picked, setPicked] = useState<Audience>('own');
  // What the menu picked for a new note; null for one being changed.
  const asNew = target.kind === 'new' ? target.as : null;
  const audience: Audience = existing
    ? existing.kind === 'own' && existing.todo
      ? 'todo'
      : existing.kind
    : asNew === 'note' || asNew === null
      ? picked
      : asNew;

  const words = target.kind === 'edit' ? target.note.line?.text : target.place?.words;
  const isOwn = audience === 'own' || audience === 'todo';

  const saved = (note: NoteRecord) => {
    // Done, it leaves the song: say where it went.
    if (note.doneAt !== null && existing?.doneAt === null) {
      notifications.show({ message: t('notes.doneMoved') });
    }
    // A report sent: say so, and where its fix will show.
    if (!existing && note.kind === 'report') {
      notifications.show({ message: t('notes.reported') });
    }
    if (!existing && note.kind === 'question') {
      notifications.show({ message: t('notes.asked') });
    }
    onSaved?.();
    onClose();
  };

  const save = () => {
    if (existing) {
      update.mutate(
        {
          id: existing.id,
          text,
          // A TODO stays a TODO and a note a note (D163): only a TODO is ticked done.
          todo: existing.todo,
          done: existing.todo && done,
        },
        { onSuccess: saved },
      );
    } else if (target.kind === 'new') {
      create.mutate(
        {
          songId: target.songId,
          kind: isOwn ? 'own' : audience,
          playlistId: audience === 'playlist' && playlist ? playlist.id : null,
          text,
          todo: audience === 'todo',
          line: target.place
            ? { index: target.place.place, text: target.place.words }
            : null,
        },
        { onSuccess: saved },
      );
    }
    // Offline, the change waits for the connection (D133): the dialog doesn't wait with it.
    notifyIfQueued(t('common.savesWhenOnline'));
    if (!navigator.onLine) {
      onClose();
    }
  };

  // One's own report, by whoever may fix the song: closed here once fixed.
  const resolvable = existing?.kind === 'report' && fixing !== null;
  // Only a request going out now: one waiting for the connection (D133) has let the dialog
  // close, and the next note mustn't wait on it.
  const busy =
    (create.isPending && !create.isPaused) || (update.isPending && !update.isPaused);
  const label = {
    own: t('notes.forMe'),
    playlist: t('notes.forPlaylistShort'),
    song: t('notes.forEveryone'),
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <Stack>
        <Text size="sm" c="dimmed" lineClamp={2}>
          {words ? t('notes.atLine', { words }) : t('notes.wholeSong')}
        </Text>
        {/* Whom it's for, when the reader has a choice (D161): only those they have. */}
        {asNew === 'note' && choices.length > 1 && (
          <SegmentedControl
            fullWidth
            aria-label={t('notes.whoFor')}
            value={picked}
            onChange={(v) => setPicked(v as Audience)}
            data={choices.map((value) => ({
              value,
              label: label[value as keyof typeof label],
            }))}
          />
        )}
        {/* Who will see it, said before it's written (D149): the one place a private thought
            could be published by mistake. */}
        {!existing && (
          <Text size="sm" fw={500}>
            {audience === 'own'
              ? t('notes.kindNoteHint')
              : audience === 'todo'
                ? t('notes.kindTodoHint')
                : audience === 'playlist' && playlist
                  ? `${t('notes.forPlaylist', { name: playlist.name })}. ${
                      opensToAnyone(playlist.visibility)
                        ? t('notes.forPublicPlaylistHint')
                        : t('notes.forPlaylistHint')
                    }`
                  : audience === 'report'
                    ? t('notes.kindReportHint')
                    : audience === 'question'
                      ? t('notes.kindQuestionHint')
                      : fixing?.status === 'private'
                        ? t('notes.forEveryonePrivateHint')
                        : t('notes.forEveryoneHint')}
          </Text>
        )}
        <Textarea
          label={
            audience === 'question' ? t('notes.questionLabel') : t('notes.textLabel')
          }
          value={text}
          onChange={(e) => setText(e.currentTarget.value)}
          autosize
          minRows={2}
          maxLength={NOTE_TEXT_MAX}
          data-autofocus
          required
        />
        {existing?.kind === 'report' && (
          <Text size="sm" c="dimmed">
            {t('notes.forEditors')}
          </Text>
        )}
        {existing && (existing.playlistId !== null || existing.kind === 'song') && (
          <Text size="sm" c="dimmed">
            {[
              existing.kind === 'song'
                ? t('notes.forEveryone')
                : ownPlaylist
                  ? t('notes.forPlaylist', { name: ownPlaylist.name })
                  : null,
              t('notes.byAuthor', { name: existing.authorName }),
            ]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        )}
        {/* Changing one's own note: made a TODO or not, and ticked done (D147). */}
        {/* One's own, said whose, as when it was written; a TODO, ticked done here too (D163). */}
        {existing?.kind === 'own' && (
          <Text size="sm" c="dimmed">
            {t(existing.todo ? 'notes.kindTodoHint' : 'notes.kindNoteHint')}
          </Text>
        )}
        {existing?.kind === 'own' && existing.todo && (
          <Checkbox
            label={t('notes.done')}
            checked={done}
            onChange={(e) => setDone(e.currentTarget.checked)}
          />
        )}
        <Group justify="space-between">
          {existing ? (
            <Button variant="default" onClick={() => onDelete(existing)}>
              {t('common.delete')}
            </Button>
          ) : (
            <span />
          )}
          {/* On the right, wrapped below the rest on a phone too. With "Vyřešeno" there,
              no "Zrušit": the × closes, and four buttons won't fit a phone's row. */}
          <Group gap="sm" ml="auto">
            {resolvable ? (
              <Button variant="default" onClick={() => onResolve(existing)}>
                {t('notes.resolve')}
              </Button>
            ) : (
              <Button variant="default" onClick={onClose}>
                {t('common.cancel')}
              </Button>
            )}
            <Button type="submit" disabled={!text.trim()} loading={busy}>
              {existing ? t('common.save') : t(SUBMIT[audience])}
            </Button>
          </Group>
        </Group>
      </Stack>
    </form>
  );
}

/**
 * A report as whoever may fix the song reads it (D143): where, what, who; the way to the song's
 * editor to fix it; resolved once fixed. Not rewritten here: it's its reporter's.
 */
function ReportReview({
  note,
  onResolve,
}: {
  note: NoteRecord;
  /** Null for the song's author who can't fix it (an approved song): they read it (D148). */
  onResolve: ((note: NoteRecord) => void) | null;
}) {
  const { t } = useI18n();
  return (
    <Stack>
      <Text size="sm" c="dimmed" lineClamp={2}>
        {note.line ? t('notes.atLine', { words: note.line.text }) : t('notes.wholeSong')}
      </Text>
      <Text style={{ whiteSpace: 'pre-line' }}>{note.text}</Text>
      <Text size="sm" c="dimmed">
        {t('notes.reportedBy', { name: note.authorName })}
      </Text>
      {onResolve ? (
        // The × closes: two buttons, to fix it and to say it's fixed.
        <Group justify="flex-end" gap="sm">
          <Button
            variant="default"
            component={Link}
            to={url.editSong(note.songId)}
            leftSection={<IconPencil size={16} />}
          >
            {t('notes.editSong')}
          </Button>
          <Button onClick={() => onResolve(note)}>{t('notes.resolve')}</Button>
        </Group>
      ) : (
        <Text size="sm">{t('notes.editorWillFix')}</Text>
      )}
    </Stack>
  );
}
