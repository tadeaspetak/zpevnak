import { z } from 'zod';

/**
 * Who a playlist is for (D156). `private`: its owner and its people. `unlisted`: anyone with
 * its link or QR code, no account needed, but in nobody else's lists or search: a band's set
 * for a gig. `public`: that, and listed among the public playlists for everyone.
 */
const PLAYLIST_VISIBILITIES = ['private', 'unlisted', 'public'] as const;
export type PlaylistVisibility = (typeof PLAYLIST_VISIBILITIES)[number];
export const playlistVisibilitySchema = z.enum(PLAYLIST_VISIBILITIES);

/** Opened by anyone who has the link, signed in or not. */
export function opensToAnyone(visibility: PlaylistVisibility): boolean {
  return visibility !== 'private';
}

/** What switching a private playlist to "Veřejný" makes it: the gig's case, unlisted (D156). */
export const PUBLIC_BY_DEFAULT: PlaylistVisibility = 'unlisted';

/**
 * Whether a playlist is in the viewer's lists and search: one they belong to, or a listed one.
 * The server's `playlists.all` sends just these, and an unlisted one of someone else's comes
 * by its link while it's played (D156).
 */
export function inViewersLists(playlist: {
  visibility: PlaylistVisibility;
  role: string | null;
}): boolean {
  return playlist.role !== null || playlist.visibility === 'public';
}
