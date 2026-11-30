import { useCatalog } from './catalog.ts';
import type { SongRecord } from './store.ts';
import { useOnline } from '../hooks/useOnline.ts';
import { trpc } from '../trpc.ts';

/**
 * Finds the song in the catalog; failing that (a song the device hasn't synced yet), asks the
 * server. Offline there is no one to ask: `offline` says why it isn't here.
 */
export function useSong(songId: number | null) {
  const { songs, loaded, synced } = useCatalog();
  const online = useOnline();
  const fromCatalog = songId === null ? undefined : songs.get(songId);
  const fallback = trpc.songs.byId.useQuery(
    { id: songId ?? 0 },
    { enabled: songId !== null && loaded && synced && !fromCatalog, retry: false },
  );
  const song: SongRecord | undefined = fromCatalog ?? fallback.data;
  const pending = !loaded || (!fromCatalog && online && (!synced || fallback.isLoading));
  return { song, pending, offline: !online && !song };
}
