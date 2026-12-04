import { router } from '../../trpc/trpc.ts';
import { all } from './playlists.all.ts';
import { byId } from './playlists.byId.ts';
import { create } from './playlists.create.ts';
import { deletePlaylist } from './playlists.delete.ts';
import { duplicate } from './playlists.duplicate.ts';
import { edit } from './playlists.edit.ts';
import { rename } from './playlists.rename.ts';
import { setVisibility } from './playlists.setVisibility.ts';
import { setSongKey } from './playlists.setSongKey.ts';

// Sharing (invites, people, roles) is the sharing router's, for songs too.
export const playlistsRouter = router({
  all,
  byId,
  create,
  duplicate,
  edit,
  rename,
  setVisibility,
  setSongKey,
  delete: deletePlaylist,
});
