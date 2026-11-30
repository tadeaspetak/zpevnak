import { Button, Container, Stack, Text, Title } from '@mantine/core';
import { IconPrinter } from '@tabler/icons-react';
import { useParams } from 'react-router';
import { idFromRef, url } from '#shared/urls.ts';
import { PageHeader } from '../components/PageHeader.tsx';
import { PageLoader } from '../components/PageLoader.tsx';
import { QrCode } from '../components/QrCode.tsx';
import { useCatalog } from '../data/catalog.ts';
import { useFreshPlaylist } from '../data/freshPlaylist.ts';
import { useSong } from '../data/song.ts';
import { useCanonicalPath } from '../hooks/useCanonicalPath.ts';
import { useWakeLock } from '../hooks/useWakeLock.ts';
import { useI18n } from '../i18n/index.tsx';
import classes from './QrPage.module.css';
import { NotFoundPage } from './NotFoundPage.tsx';

/** /song/:songRef/qr: the song's view link as a QR code, to show or print (D155). */
export function SongQrPage() {
  const { song, pending } = useSong(idFromRef(useParams().songRef));
  useCanonicalPath(song ? url.songQr(song) : null);
  if (pending) {
    return <PageLoader full />;
  }
  if (!song) {
    return <NotFoundPage />;
  }
  return (
    <QrSheet
      title={song.title}
      byline={song.artist}
      path={url.song(song)}
      backTo={url.song(song)}
    />
  );
}

/** /playlist/:playlistRef/qr: the playlist's view link as a QR code (D155). */
export function PlaylistQrPage() {
  const id = idFromRef(useParams().playlistRef);
  const { playlists, loaded } = useCatalog();
  const fresh = useFreshPlaylist(id);
  const playlist = id === null ? undefined : playlists.get(id);
  useCanonicalPath(playlist ? url.playlistQr(playlist) : null);
  // Not on the device yet (a link opened on a new phone): the fresh load may still bring it.
  if (!loaded || (!playlist && fresh.pending)) {
    return <PageLoader full />;
  }
  if (!playlist) {
    return <NotFoundPage />;
  }
  return (
    <QrSheet
      title={playlist.name}
      byline={null}
      path={url.playlist(playlist)}
      backTo={url.playlist(playlist)}
    />
  );
}

/**
 * The code large enough to scan from across a room, what it opens above it and its address
 * below, for anyone without a camera. Kept on screen while shown, as a song is (D26).
 */
function QrSheet({
  title,
  byline,
  path,
  backTo,
}: {
  title: string;
  byline: string | null;
  path: string;
  backTo: string;
}) {
  const { t } = useI18n();
  useWakeLock();
  const link = `${window.location.origin}${path}`;
  return (
    <>
      <div className={classes.screenOnly}>
        <PageHeader
          title={t('qr.title')}
          backTo={backTo}
          backLabel={t('nav.backTo', { name: title })}
        />
      </div>
      <Container size="48rem" px="md" py="xl">
        <Stack align="center" gap="md">
          <Stack align="center" gap={2}>
            <Title order={2} ta="center">
              {title}
            </Title>
            {byline && (
              <Text c="dimmed" ta="center">
                {byline}
              </Text>
            )}
          </Stack>
          <div className={classes.code}>
            <QrCode value={link} label={t('qr.label', { name: title })} />
          </div>
          <Text size="sm" ta="center" className={classes.link}>
            {link}
          </Text>
          <Button
            className={classes.screenOnly}
            variant="default"
            leftSection={<IconPrinter size={18} />}
            onClick={() => window.print()}
          >
            {t('qr.print')}
          </Button>
        </Stack>
      </Container>
    </>
  );
}
