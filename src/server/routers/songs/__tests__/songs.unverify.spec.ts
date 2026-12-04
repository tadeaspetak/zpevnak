import { describe, expect, it } from 'vitest';
import {
  callerFor,
  createUser,
  db,
  SONG,
  seenAt,
  useCleanDatabase,
} from '#tests/server/helpers.ts';

useCleanDatabase();

async function approved() {
  const author = await createUser();
  const editor = await createUser({ role: 'editor' });
  const song = await callerFor(author).songs.create({ source: SONG('Kočky', 'Nerez') });
  const verified = await callerFor(editor).songs.verify({
    id: song.id,
    seenAt: await seenAt(song.id),
  });
  return { author, editor, song: verified };
}

describe('songs.unverify', () => {
  it('sends an approved song back to the queue, as the song view sends it', async () => {
    const { editor, song } = await approved();
    // The song view sends the record's own updatedAt, as the catalog has it.
    const back = await callerFor(editor).songs.unverify({
      id: song.id,
      seenAt: song.updatedAt,
    });
    expect(back.status).toBe('pending');
    expect(back.source).toBe(song.source);
    const queue = await callerFor(editor).songs.queue({ status: 'pending' });
    expect(queue.map((s) => s.id)).toContain(song.id);
  });

  it('records which text lost its approval, and who took it', async () => {
    const { editor, song } = await approved();
    await callerFor(editor).songs.unverify({ id: song.id, seenAt: song.updatedAt });
    const { rows } = await db.raw(
      /* sql */ `SELECT kind, saved_by, source FROM song_versions WHERE song_id = :id ORDER BY id`,
      { id: song.id },
    );
    expect(rows.map((r: { kind: string }) => r.kind)).toEqual([
      'create',
      'approve',
      'unapprove',
    ]);
    expect(rows[2]).toMatchObject({ saved_by: editor.id, source: song.source });
  });

  it('is the editors’ alone: the author can’t take an approval back', async () => {
    const { author, song } = await approved();
    await expect(
      callerFor(author).songs.unverify({ id: song.id, seenAt: song.updatedAt }),
    ).rejects.toThrow('FORBIDDEN');
  });

  it('takes back only an approval: a pending song stays as it is', async () => {
    const { author, editor } = await approved();
    const pending = await callerFor(author).songs.create({ source: SONG('Jiná') });
    await expect(
      callerFor(editor).songs.unverify({
        id: pending.id,
        seenAt: await seenAt(pending.id),
      }),
    ).rejects.toThrow('SONG_NOT_VERIFIED');
  });

  it('refuses a song that changed since the editor saw it', async () => {
    const { editor, song } = await approved();
    await callerFor(editor).songs.update({
      id: song.id,
      source: song.source.replace('la la', 'na na'),
      seenAt: song.updatedAt,
    });
    await expect(
      callerFor(editor).songs.unverify({ id: song.id, seenAt: song.updatedAt }),
    ).rejects.toThrow('SONG_CHANGED');
  });
});
