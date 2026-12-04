import { describe, expect, it } from 'vitest';
import type { SessionUser } from '../../../auth/sessions.ts';
import {
  callerFor,
  createUser,
  db,
  seenAt,
  SONG,
  useCleanDatabase,
} from '#tests/server/helpers.ts';

useCleanDatabase();

/** Two editors, a player who added the song, and a song waiting for review. */
async function editors() {
  const asker = await createUser({ role: 'editor' });
  const other = await createUser({ role: 'editor' });
  const author = await createUser();
  const player = await createUser();
  const song = await callerFor(author).songs.create({ source: SONG('Kočky') });
  return { asker, other, author, player, song };
}

/** As the song view asks it, at a line. */
const question = (songId: number, text = 'Je tu opravdu Hm, nebo D?') => ({
  songId,
  kind: 'question' as const,
  playlistId: null,
  text,
  todo: false,
  line: { index: 2, text: 'la la la' },
});

const visible = async (user: SessionUser | null) =>
  (await callerFor(user).notes.visible()).filter((n) => n.kind === 'question');

describe('questions for the editors (D166)', () => {
  it('is asked by an editor on a pending, an approved and a rejected song alike', async () => {
    const { asker, other, author } = await editors();
    const pending = await callerFor(author).songs.create({ source: SONG('Čeká') });
    const approved = await callerFor(author).songs.create({ source: SONG('Schválená') });
    await callerFor(other).songs.verify({
      id: approved.id,
      seenAt: await seenAt(approved.id),
    });
    const rejected = await callerFor(author).songs.create({ source: SONG('Zamítnutá') });
    await callerFor(other).songs.reject({
      id: rejected.id,
      seenAt: await seenAt(rejected.id),
      reason: 'duplicate',
    });
    for (const song of [pending, approved, rejected]) {
      const asked = await callerFor(asker).notes.create(question(song.id));
      expect(asked).toMatchObject({ kind: 'question', answers: [], unseen: false });
    }
  });

  it('is seen by the editors and its asker only: not the song’s author, a player, nobody signed out', async () => {
    const { asker, other, author, player, song } = await editors();
    const asked = await callerFor(asker).notes.create(question(song.id));
    expect((await visible(other)).map((n) => n.id)).toEqual([asked.id]);
    expect((await visible(asker)).map((n) => n.id)).toEqual([asked.id]);
    expect(await visible(author)).toEqual([]);
    expect(await visible(player)).toEqual([]);
    expect(await visible(null)).toEqual([]);
    await expect(
      callerFor(author).notes.answer({ noteId: asked.id, text: 'Hm' }),
    ).rejects.toThrow('NOT_FOUND');
  });

  it('is not for whoever isn’t an editor to ask', async () => {
    const { author, song } = await editors();
    await expect(callerFor(author).notes.create(question(song.id))).rejects.toThrow(
      'FORBIDDEN',
    );
  });

  it('is never asked on a private song, which no editor reviews', async () => {
    const { asker } = await editors();
    const own = await callerFor(asker).songs.create({
      source: SONG('Moje'),
      isPrivate: true,
    });
    await expect(callerFor(asker).notes.create(question(own.id))).rejects.toThrow(
      'NOTE_QUESTION_PRIVATE',
    );
  });

  it('is answered by another editor, the answers in order, with who and when', async () => {
    const { asker, other, song } = await editors();
    const asked = await callerFor(asker).notes.create(question(song.id));
    await callerFor(other).notes.answer({ noteId: asked.id, text: 'Spíš D.' });
    const { note } = await callerFor(asker).notes.answer({
      noteId: asked.id,
      text: 'Díky, opravím.',
    });
    expect(note?.answers.map((a) => [a.authorId, a.text])).toEqual([
      [other.id, 'Spíš D.'],
      [asker.id, 'Díky, opravím.'],
    ]);
    expect(note?.answers[0]?.authorName).toBeTruthy();
  });

  it('tells each editor what is new to them, until they open it', async () => {
    const { asker, other, song } = await editors();
    const asked = await callerFor(asker).notes.create(question(song.id));
    // Asked by someone else and never opened: new. One's own question isn't.
    expect((await visible(other))[0]?.unseen).toBe(true);
    expect((await visible(asker))[0]?.unseen).toBe(false);
    await callerFor(other).notes.seen({ id: asked.id });
    expect((await visible(other))[0]?.unseen).toBe(false);
    // Answered by someone else: new to the asker; one's own answer is never new.
    await callerFor(other).notes.answer({ noteId: asked.id, text: 'Spíš D.' });
    expect((await visible(asker))[0]?.unseen).toBe(true);
    expect((await visible(other))[0]?.unseen).toBe(false);
    // Answering marks it seen: what came before was read.
    await callerFor(asker).notes.answer({ noteId: asked.id, text: 'Dobře.' });
    expect((await visible(asker))[0]?.unseen).toBe(false);
    expect((await visible(other))[0]?.unseen).toBe(true);
  });

  it('lets an answer be changed or deleted by its author alone', async () => {
    const { asker, other, song } = await editors();
    const asked = await callerFor(asker).notes.create(question(song.id));
    const { note } = await callerFor(other).notes.answer({ noteId: asked.id, text: 'D' });
    const id = note?.answers[0]?.id ?? 0;
    await expect(callerFor(asker).notes.updateAnswer({ id, text: 'Hm' })).rejects.toThrow(
      'FORBIDDEN',
    );
    await expect(callerFor(asker).notes.deleteAnswer({ id })).rejects.toThrow(
      'FORBIDDEN',
    );
    const changed = await callerFor(other).notes.updateAnswer({ id, text: 'Spíš D7' });
    expect(changed.note?.answers.map((a) => a.text)).toEqual(['Spíš D7']);
    const deleted = await callerFor(other).notes.deleteAnswer({ id });
    expect(deleted.note?.answers).toEqual([]);
  });

  it('is changed and deleted by its asker alone, its answers going with it', async () => {
    const { asker, other, song } = await editors();
    const asked = await callerFor(asker).notes.create(question(song.id));
    await callerFor(other).notes.answer({ noteId: asked.id, text: 'D' });
    const edit = { id: asked.id, text: 'A co Hm7?', todo: false, done: false };
    await expect(callerFor(other).notes.update(edit)).rejects.toThrow('FORBIDDEN');
    await expect(callerFor(other).notes.delete({ id: asked.id })).rejects.toThrow(
      'FORBIDDEN',
    );
    expect((await callerFor(asker).notes.update(edit)).text).toBe('A co Hm7?');
    await callerFor(asker).notes.delete({ id: asked.id });
    const { rows } = await db.raw(
      /* sql */ `SELECT count(*)::int AS n FROM song_note_answers WHERE note_id = :id`,
      { id: asked.id },
    );
    expect(rows[0].n).toBe(0);
  });

  it('is closed by any editor; then only its asker keeps it, with its answers, unanswerable', async () => {
    const { asker, other, song } = await editors();
    const asked = await callerFor(asker).notes.create(question(song.id));
    await callerFor(other).notes.answer({ noteId: asked.id, text: 'D' });
    const { note } = await callerFor(other).notes.resolve({ id: asked.id });
    // Closed by another editor: gone from their sight.
    expect(note).toBeNull();
    expect(await visible(other)).toEqual([]);
    const kept = await visible(asker);
    expect(kept[0]?.resolvedAt).not.toBeNull();
    expect(kept[0]?.answers.map((a) => a.text)).toEqual(['D']);
    expect(kept[0]?.unseen).toBe(false);
    await expect(
      callerFor(asker).notes.answer({ noteId: asked.id, text: 'Ještě…' }),
    ).rejects.toThrow('QUESTION_CLOSED');
    await expect(
      callerFor(asker).notes.update({
        id: asked.id,
        text: 'x',
        todo: false,
        done: false,
      }),
    ).rejects.toThrow('QUESTION_CLOSED');
  });

  it('is closed by its asker too', async () => {
    const { asker, song } = await editors();
    const asked = await callerFor(asker).notes.create(question(song.id));
    const { note } = await callerFor(asker).notes.resolve({ id: asked.id });
    expect(note?.resolvedAt).not.toBeNull();
  });

  it('keeps an editor’s own song public while another editor’s question is open', async () => {
    const { asker, other } = await editors();
    const own = await callerFor(other).songs.create({ source: SONG('Moje') });
    const asked = await callerFor(asker).notes.create(question(own.id));
    await expect(
      callerFor(other).songs.setVisibility({ id: own.id, isPrivate: true }),
    ).rejects.toThrow('SONG_ASKED_BY_OTHERS');
    expect(
      (await callerFor(other).songs.privateBlockers({ id: own.id })).askedByOthers,
    ).toBe(true);
    // Talked through, it no longer holds the song back.
    await callerFor(other).notes.resolve({ id: asked.id });
    const back = await callerFor(other).songs.setVisibility({
      id: own.id,
      isPrivate: true,
    });
    expect(back.status).toBe('private');
  });
});
