import { useCatalog } from '../data/catalog.ts';
import { useOnline } from './useOnline.ts';

/**
 * The songs are still on their way: the device's copy isn't read yet, or it is empty and the
 * first sync is running (a first visit). Meanwhile a search that finds nothing hasn't really
 * looked, so it says it is loading rather than „Nic jsme nenašli“ (D179). Offline with nothing
 * on the device, nothing is coming: not loading.
 */
export function useCatalogArriving(): boolean {
  const { songs, loaded, synced } = useCatalog();
  const online = useOnline();
  return !loaded || (!synced && songs.size === 0 && online);
}
