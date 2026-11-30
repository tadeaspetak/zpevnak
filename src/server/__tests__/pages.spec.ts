import { readFileSync } from 'node:fs';
import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { url } from '#shared/urls.ts';
import { pages, withLinkPreview } from '../pages.ts';
import {
  callerFor,
  createUser,
  db,
  SONG,
  useCleanDatabase,
} from '#tests/server/helpers.ts';

useCleanDatabase();

// The real shell: the tags a preview replaces must be in it.
const shell = readFileSync(new URL('../../../index.html', import.meta.url), 'utf8');
const app = express().use(pages(db, async () => shell));

const ogTag = (html: string, property: string) =>
  new RegExp(`<meta\\s+property="${property}"\\s+content="([^"]*)"`).exec(html)?.[1];

async function invite(name: string) {
  const owner = await createUser();
  await db.raw(/* sql */ `UPDATE users SET display_name = 'Bára' WHERE id = :id`, {
    id: owner.id,
  });
  const playlist = await callerFor(owner).playlists.create({
    name,
    visibility: 'private',
    songIds: [],
  });
  return (
    await callerFor(owner).sharing.invite({
      kind: 'playlist',
      id: playlist.id,
      role: 'collaborator',
    })
  ).token;
}

describe('the pages', () => {
  it("names an invite's playlist and owner where its link is shared", async () => {
    const token = await invite('Vánoce');
    const res = await request(app).get(url.join(token)).expect(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(ogTag(res.text, 'og:title')).toBe('Pozvánka do playlistu „Vánoce“');
    expect(ogTag(res.text, 'og:description')).toBe(
      'Bára tě zve, ať se přidáš k playlistu „Vánoce“ na Zpěvňáku.',
    );
    // The tab keeps the app's name, as on every other page.
    expect(res.text).toContain('<title>Zpěvňák</title>');
  });

  it('names a song by its title and artist, by any link to it', async () => {
    const owner = await createUser();
    const song = await callerFor(owner).songs.create({ source: SONG('Lalala', 'Bára') });
    for (const path of [
      url.song(song),
      `/song/${song.id}`,
      `/song/${song.id}-old-slug`,
    ]) {
      const res = await request(app).get(path).expect(200);
      expect(ogTag(res.text, 'og:title')).toBe('Lalala · Bára');
      expect(ogTag(res.text, 'og:description')).toBe('Text a akordy na Zpěvňáku.');
    }
  });

  it('names a public playlist, its owner and its songs, and a song in it', async () => {
    const owner = await createUser();
    await db.raw(/* sql */ `UPDATE users SET display_name = 'Bára' WHERE id = :id`, {
      id: owner.id,
    });
    const a = await callerFor(owner).songs.create({ source: SONG('Lalala', 'Bára') });
    const b = await callerFor(owner).songs.create({ source: SONG('Tralala', 'Bára') });
    const playlist = await callerFor(owner).playlists.create({
      name: 'Vánoce',
      visibility: 'public',
      songIds: [a.id, b.id],
    });

    const list = await request(app).get(url.playlist(playlist)).expect(200);
    expect(ogTag(list.text, 'og:title')).toBe('Vánoce');
    expect(ogTag(list.text, 'og:description')).toBe(
      'Bára · playlist na Zpěvňáku · 2\u00a0písničky',
    );

    const second = await request(app).get(url.playlistSong(playlist, 2)).expect(200);
    expect(ogTag(second.text, 'og:title')).toBe('Tralala · Bára');
    expect(ogTag(second.text, 'og:description')).toBe(
      '2. písnička z playlistu „Vánoce“ na Zpěvňáku.',
    );

    // A place with no song: the playlist's own preview.
    for (const position of [3, 0]) {
      const res = await request(app)
        .get(url.playlistSong(playlist, position))
        .expect(200);
      expect(ogTag(res.text, 'og:title')).toBe('Vánoce');
    }
  });

  it('previews a QR code’s page as what it opens, and a private playlist’s as nothing (D155)', async () => {
    const owner = await createUser();
    const song = await callerFor(owner).songs.create({ source: SONG('Lalala', 'Bára') });
    const open = await callerFor(owner).playlists.create({
      name: 'Vánoce',
      visibility: 'public',
      songIds: [song.id],
    });
    const closed = await callerFor(owner).playlists.create({
      name: 'Tajné',
      visibility: 'private',
      songIds: [song.id],
    });

    const songQr = await request(app).get(url.songQr(song)).expect(200);
    expect(ogTag(songQr.text, 'og:title')).toBe('Lalala · Bára');
    // "qr" is no place in the playlist: the playlist's own preview, not a song's.
    const listQr = await request(app).get(url.playlistQr(open)).expect(200);
    expect(ogTag(listQr.text, 'og:title')).toBe('Vánoce');
    // Unlisted, its link is meant to be passed on: it previews as a public one (D156).
    const unlisted = await callerFor(owner).playlists.create({
      name: 'Trh',
      visibility: 'unlisted',
      songIds: [song.id],
    });
    const unlistedQr = await request(app).get(url.playlistQr(unlisted)).expect(200);
    expect(ogTag(unlistedQr.text, 'og:title')).toBe('Trh');
    const privateQr = await request(app).get(url.playlistQr(closed)).expect(200);
    expect(privateQr.text).toBe(shell);
  });

  it('counts the songs in Czech', async () => {
    const owner = await createUser();
    const song = await callerFor(owner).songs.create({ source: SONG() });
    for (const [count, words] of [
      [0, '0\u00a0písniček'],
      [1, '1\u00a0písnička'],
      [5, '5\u00a0písniček'],
    ] as const) {
      const playlist = await callerFor(owner).playlists.create({
        name: `P${count}`,
        visibility: 'public',
        songIds: Array.from({ length: count }, () => song.id),
      });
      const res = await request(app).get(url.playlist(playlist)).expect(200);
      expect(ogTag(res.text, 'og:description')).toMatch(new RegExp(`· ${words}$`));
    }
  });

  it("gives away nothing of a private playlist, or a song in it, to a link's previewer", async () => {
    const owner = await createUser();
    const song = await callerFor(owner).songs.create({ source: SONG('Lalala', 'Bára') });
    const playlist = await callerFor(owner).playlists.create({
      name: 'Tajné',
      visibility: 'private',
      songIds: [song.id],
    });
    for (const path of [url.playlist(playlist), url.playlistSong(playlist, 1)]) {
      const res = await request(app).get(path).expect(200);
      expect(res.text).toBe(shell);
    }
  });

  it('gives away nothing of a private song, and names it in its own invite', async () => {
    const owner = await createUser();
    await db.raw(/* sql */ `UPDATE users SET display_name = 'Bára' WHERE id = :id`, {
      id: owner.id,
    });
    const song = await callerFor(owner).songs.create({
      source: SONG('Naše', 'Kapela'),
      isPrivate: true,
    });
    const page = await request(app).get(url.song(song)).expect(200);
    expect(page.text).toBe(shell);

    const { token } = await callerFor(owner).sharing.invite({
      kind: 'song',
      id: song.id,
      role: 'viewer',
    });
    const res = await request(app).get(url.join(token)).expect(200);
    expect(ogTag(res.text, 'og:title')).toBe('Pozvánka k písničce „Naše“');
    expect(ogTag(res.text, 'og:description')).toBe(
      'Bára s tebou sdílí písničku „Naše“ na Zpěvňáku.',
    );
  });

  it('opens the page without a preview when the preview fails', async () => {
    // The database away for the preview's query: the shell still goes out.
    const spy = vi.spyOn(db, 'raw').mockRejectedValueOnce(new Error('connection lost'));
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const res = await request(app).get('/song/5').expect(200);
      expect(res.text).toBe(shell);
    } finally {
      spy.mockRestore();
      quiet.mockRestore();
    }
  });

  it("keeps the app's own preview for a link that leads nowhere, and for other pages", async () => {
    for (const path of [
      url.join('x'.repeat(22)),
      url.join('short'),
      '/song/999',
      '/song/nonsense',
      '/song/99999999999999999999',
      '/playlist/999-nic',
      '/',
      '/playlists',
      url.editSong(1),
    ]) {
      const res = await request(app).get(path).expect(200);
      expect(res.text).toBe(shell);
      expect(ogTag(res.text, 'og:title')).toBe('Zpěvňák');
    }
  });

  it('escapes what a person named, so it stays inside its attribute', async () => {
    const token = await invite('"><script>la</script> & co');
    const res = await request(app).get(url.join(token)).expect(200);
    expect(res.text).not.toContain('<script>la');
    expect(ogTag(res.text, 'og:title')).toBe(
      'Pozvánka do playlistu „&quot;&gt;&lt;script&gt;la&lt;/script&gt; &amp; co“',
    );
  });

  it('keeps a name with dollar signs as it is', async () => {
    const token = await invite('Hity za $1 a $2');
    const res = await request(app).get(url.join(token)).expect(200);
    expect(ogTag(res.text, 'og:title')).toBe('Pozvánka do playlistu „Hity za $1 a $2“');
  });

  it('refuses a shell without the tags, rather than share the wrong preview', () => {
    expect(() =>
      withLinkPreview('<html></html>', { title: 'a', description: 'b' }),
    ).toThrow('og:title');
  });
});
