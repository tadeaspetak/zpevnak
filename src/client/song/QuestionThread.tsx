import { Button, Group, Stack, Text, Textarea } from '@mantine/core';
import { IconPencil, IconTrash } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { NOTE_TEXT_MAX } from '#shared/validators/index.ts';
import { IconButton } from '../components/IconButton.tsx';
import { useCatalog } from '../data/catalog.ts';
import { notifyIfQueued } from '../data/offline.ts';
import type { NoteRecord } from '../data/store.ts';
import { useMe } from '../hooks/useMe.ts';
import { useI18n } from '../i18n/index.tsx';
import type { NoteRequests } from './NoteModal.tsx';
import classes from './QuestionThread.module.css';

type Answer = NoteRecord['answers'][number];

/**
 * A question for the editors (D166), as an editor reads it: where, what, who asked; the answers
 * in order; a field to answer; "Probráno" once it's talked through. Its asker changes or deletes
 * the question here, an answer's author their answer, in place (D139). Opened, nothing in it is
 * new to the reader any more. Read from the catalog as it changes, so an answer shows as it's sent.
 */
export function QuestionThread({
  note,
  requests,
  onDelete,
  onClose,
}: {
  note: NoteRecord;
  requests: NoteRequests;
  onDelete: (note: NoteRecord) => void;
  onClose: () => void;
}) {
  const { t, formatDate } = useI18n();
  const { me } = useMe();
  const { notes } = useCatalog();
  const live = notes.get(note.id) ?? note;
  const waiting = 'waiting' in live && live.waiting === true;
  const closed = live.resolvedAt !== null;
  const mine = me !== null && live.authorId === me.id;
  const [reply, setReply] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [answerDraft, setAnswerDraft] = useState<{ id: number; text: string } | null>(
    null,
  );
  // Answers deleted while their toast can still take it back.
  const [gone, setGone] = useState<ReadonlySet<number>>(new Set());

  // Opened: read. Once, as it opens; what comes in while it's open is read too, being in sight.
  const { seen } = requests;
  useEffect(() => {
    if (note.unseen && !closed) {
      seen.mutate({ id: note.id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only as it opens
  }, []);

  const send = () => {
    requests.answer.mutate(
      { noteId: live.id, text: reply },
      { onSuccess: () => setReply('') },
    );
    notifyIfQueued(t('common.savesWhenOnline'));
    // Offline it waits, shown below the rest: the field is free for the next one.
    if (!navigator.onLine) {
      setReply('');
    }
  };
  const saveQuestion = (text: string) => {
    requests.update.mutate(
      { id: live.id, text, todo: false, done: false },
      { onSuccess: () => setEditing(null) },
    );
    notifyIfQueued(t('common.savesWhenOnline'));
  };
  const saveAnswer = (draft: { id: number; text: string }) => {
    requests.updateAnswer.mutate(draft, { onSuccess: () => setAnswerDraft(null) });
    notifyIfQueued(t('common.savesWhenOnline'));
  };
  const answers = live.answers.filter((a) => !gone.has(a.id));
  const answering =
    requests.answer.isPending && !requests.answer.isPaused ? true : undefined;

  return (
    <Stack>
      <Text size="sm" c="dimmed" lineClamp={2}>
        {live.line ? t('notes.atLine', { words: live.line.text }) : t('notes.wholeSong')}
      </Text>
      <div>
        {editing !== null ? (
          <Stack gap="xs">
            <Textarea
              aria-label={t('notes.editQuestion')}
              value={editing}
              onChange={(e) => setEditing(e.currentTarget.value)}
              autosize
              minRows={2}
              maxLength={NOTE_TEXT_MAX}
              autoFocus
            />
            <Group justify="flex-end" gap="sm">
              <Button size="sm" variant="default" onClick={() => setEditing(null)}>
                {t('common.cancel')}
              </Button>
              <Button
                disabled={!editing.trim()}
                loading={requests.update.isPending && !requests.update.isPaused}
                onClick={() => saveQuestion(editing)}
              >
                {t('common.save')}
              </Button>
            </Group>
          </Stack>
        ) : (
          <Text style={{ whiteSpace: 'pre-line' }}>{live.text}</Text>
        )}
        <Group gap={0} justify="space-between" wrap="nowrap">
          <Text size="sm" c="dimmed">
            {`${t('notes.askedBy', { name: live.authorName })} · ${formatDate(live.createdAt)}`}
          </Text>
          {mine && !closed && !waiting && editing === null && (
            <Group gap={0} wrap="nowrap">
              <IconButton
                label={t('notes.editQuestion')}
                tooltip={t('common.edit')}
                onClick={() => setEditing(live.text)}
              >
                <IconPencil size={16} />
              </IconButton>
              <IconButton label={t('common.delete')} onClick={() => onDelete(live)}>
                <IconTrash size={16} />
              </IconButton>
            </Group>
          )}
        </Group>
      </div>

      {answers.length === 0 ? (
        <Text size="sm" c="dimmed">
          {t('notes.noAnswers')}
        </Text>
      ) : (
        <Stack gap="sm" className={classes.answers}>
          {answers.map((a) =>
            answerDraft?.id === a.id ? (
              <Stack key={a.id} gap="xs">
                <Textarea
                  aria-label={t('notes.editAnswerOf', { text: a.text })}
                  value={answerDraft.text}
                  onChange={(e) =>
                    setAnswerDraft({ id: a.id, text: e.currentTarget.value })
                  }
                  autosize
                  minRows={1}
                  maxLength={NOTE_TEXT_MAX}
                  autoFocus
                />
                <Group justify="flex-end" gap="sm">
                  <Button
                    size="sm"
                    variant="default"
                    onClick={() => setAnswerDraft(null)}
                  >
                    {t('common.cancel')}
                  </Button>
                  <Button
                    disabled={!answerDraft.text.trim()}
                    loading={
                      requests.updateAnswer.isPending && !requests.updateAnswer.isPaused
                    }
                    onClick={() => saveAnswer(answerDraft)}
                  >
                    {t('common.save')}
                  </Button>
                </Group>
              </Stack>
            ) : (
              <AnswerRow
                key={a.id}
                answer={a}
                own={
                  me !== null && a.authorId === me.id && !closed && !waiting && a.id > 0
                }
                onEdit={() => setAnswerDraft({ id: a.id, text: a.text })}
                onDelete={() =>
                  requests.deleteAnswerWithUndo(a.id, {
                    hide: () => setGone((was) => new Set([...was, a.id])),
                    show: () =>
                      setGone((was) => new Set([...was].filter((id) => id !== a.id))),
                  })
                }
              />
            ),
          )}
        </Stack>
      )}

      {!closed && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <Stack gap="sm">
            <Textarea
              label={t('notes.answerLabel')}
              value={reply}
              onChange={(e) => setReply(e.currentTarget.value)}
              autosize
              minRows={2}
              maxLength={NOTE_TEXT_MAX}
            />
            {/* The × closes: "Probráno" and the answer, as a report's dialog has two. */}
            <Group justify="flex-end" gap="sm">
              <Button
                variant="default"
                disabled={waiting}
                onClick={() => {
                  requests.resolveWithUndo(live);
                  onClose();
                }}
              >
                {t('notes.talkedThrough')}
              </Button>
              <Button type="submit" disabled={!reply.trim()} loading={answering}>
                {t('notes.answerSend')}
              </Button>
            </Group>
          </Stack>
        </form>
      )}
    </Stack>
  );
}

function AnswerRow({
  answer,
  own,
  onEdit,
  onDelete,
}: {
  answer: Answer;
  /** Its author's, to change or delete; not one waiting for the connection. */
  own: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { t, formatDate } = useI18n();
  return (
    <div>
      <Text style={{ whiteSpace: 'pre-line' }}>{answer.text}</Text>
      <Group gap={0} justify="space-between" wrap="nowrap">
        <Text size="sm" c="dimmed">
          {/* Not the server's yet: below the rest, marked so (D138). */}
          {answer.id < 0
            ? `${answer.authorName} · ${t('notes.waiting')}`
            : `${answer.authorName} · ${formatDate(answer.createdAt)}`}
        </Text>
        {own && (
          <Group gap={0} wrap="nowrap">
            <IconButton
              label={t('notes.editAnswerOf', { text: answer.text })}
              tooltip={t('common.edit')}
              onClick={onEdit}
            >
              <IconPencil size={16} />
            </IconButton>
            <IconButton
              label={t('notes.deleteAnswerOf', { text: answer.text })}
              tooltip={t('common.delete')}
              onClick={onDelete}
            >
              <IconTrash size={16} />
            </IconButton>
          </Group>
        )}
      </Group>
    </div>
  );
}
