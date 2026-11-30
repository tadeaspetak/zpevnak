import { loadListedPlaylists } from '../../playlists/load.ts';
import { publicProcedure } from '../../trpc/trpc.ts';

/**
 * All playlists in the viewer's lists. Small enough to keep whole on every device. An unlisted
 * playlist of someone else's comes by its link (`byId`), not here (D156).
 */
export const all = publicProcedure.query(({ ctx }) =>
  loadListedPlaylists(ctx.db, ctx.user),
);
