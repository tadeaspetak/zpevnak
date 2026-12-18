import { opensToAnyone } from '#shared/playlistVisibility.ts';
import {
  Button,
  Center,
  Group,
  Modal,
  Paper,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconCheck,
  IconCopyPlus,
  IconPencil,
  IconPlayerPlayFilled,
  IconPlus,
  IconTrash,
  IconShare,
} from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ConfirmModal } from '../components/ConfirmModal.tsx';
import { ErrorText } from '../components/ErrorText.tsx';
import { VerifyEmailAlert } from '../components/VerifyEmailAlert.tsx';
import { toggleOp, type PlaylistOp } from '#shared/playlistOps.ts';
import { editsAsMember } from '#shared/roles.ts';
import { showUndoToast } from '../components/UndoToast.tsx';
import { Page } from '../components/Page.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { PageLoader } from '../components/PageLoader.tsx';
import { ShareModal } from '../components/ShareModal.tsx';
import { SongPicker } from '../components/SongPicker.tsx';
import { VisibilityMark } from '../components/PlaylistRow.tsx';
import { SongRow } from '../components/SongRow.tsx';
import { Position, SortableSongs } from '../components/SortableSongs.tsx';
import { putPlaylist, useCatalog } from '../data/catalog.ts';
import { useFreshPlaylist } from '../data/freshPlaylist.ts';
import { usePlaylistEdits } from '../data/playlistEdits.ts';
import { playlistFacts } from '../data/playlistFacts.ts';
import { leavePlaylist, touchPlaylist, usePlayer } from '../data/session.ts';
import type { PlaylistRecord, SongRecord } from '../data/store.ts';
import { keyUnder, shiftUnder } from '../data/songText.ts';
import { useMe } from '../hooks/useMe.ts';
import { useI18n } from '../i18n/index.tsx';
import { trpc, trpcClient } from '../trpc.ts';
import { idFromRef, url } from '#shared/urls.ts';
import { PLAYLIST_NAME_MAX } from '#shared/validators/index.ts';
import { useCanonicalPath } from '../hooks/useCanonicalPath.ts';
import { useNotation } from '../hooks/useNotation.ts';
import { useOnline } from '../hooks/useOnline.ts';
import classes from './PlaylistPage.module.css';
import { IconButton } from '../components/IconButton.tsx';

export function PlaylistPage() {
  const { t, tn } = useI18n();
  const navigate = useNavigate();
  const id = idFromRef(useParams().playlistRef) ?? 0;
  const { playlists, songs, loaded } = useCatalog();
  const online = useOnline();
  const { session } = usePlayer();
  const { me } = useMe();
  const playlist = playlists.get(id);
  useCanonicalPath(playlist ? url.playlist(playlist) : null);
  const fresh = useFreshPlaylist(id);
  const edits = usePlaylistEdits(id);
  const [editing, setEditing] = useState(false);
  const [adding, { open: openAdd, close: closeAdd }] = useDisclosure(false);
  const [sharing, { open: openShare, close: closeShare }] = useDisclosure(false);
  const [confirmingDelete, { open: confirmDelete, close: cancelDelete }] =
    useDisclosure(false);
  const remove = trpc.playlists.delete.useMutation({
    onSuccess: () => {
      putPlaylist(id, null);
      if (session?.playlistId === id) {
        leavePlaylist();
      }
      navigate(url.playlists());
    },
  });

  // Back from a song deep in a long playlist: the song one is at in sight (D148), once, and
  // only if the reader hasn't scrolled meanwhile.
  const songList = useRef<HTMLDivElement>(null);
  const showedCurrent = useRef(false);
  useEffect(() => {
    const row = songList.current?.querySelector('[data-active]');
    if (showedCurrent.current || !row) {
      return;
    }
    showedCurrent.current = true;
    if (window.scrollY < 8) {
      row.scrollIntoView({ block: 'center' });
    }
  });

  // Not on the device yet (a link opened on a new phone): the fresh load may still bring it.
  if (!loaded || (!playlist && fresh.pending)) {
    return <PageLoader full />;
  }
  const backLabel = t('nav.backTo', { name: t('playlists.title') });
  if (!playlist) {
    return (
      <>
        <PageHeader
          title={t('playlists.title')}
          backTo={url.playlists()}
          backLabel={backLabel}
        />
        <Page>
          <Text>{online ? t('playlists.notFound') : t('playlists.notOnDevice')}</Text>
        </Page>
      </>
    );
  }

  // Owner and collaborators change the songs and the name, once their email is confirmed.
  // A reader is in it too: sees who else is, and may leave.
  const isMember = playlist.role !== null;
  const mayEdit = editsAsMember(playlist.role);
  const canEdit = mayEdit && Boolean(me?.emailVerified);
  // Only while they may: someone taken out of the playlist meanwhile leaves the editor.
  const isEditing = editing && canEdit;
  const facts = playlistFacts(playlist, { t, tn });
  const toggle = (songId: number) => edits.edit(toggleOp(playlist.songIds, songId));
  const currentPosition = session?.playlistId === id ? session.position : null;
  // A guest has none: no divider then, with nothing beside it.
  const canDuplicate = Boolean(me?.emailVerified);
  const hasActions = canEdit || isMember || canDuplicate;
  // Taking a song out is one tap, so putting it back is one tap too, in its place (D87).
  const editWithUndo = (op: PlaylistOp) => {
    edits.edit(op);
    const song = op.type === 'remove' ? songs.get(op.songId) : undefined;
    if (op.type === 'remove' && song) {
      showUndoToast({
        id: `song-removed-${id}-${op.songId}-${op.index}`,
        message: t('playlists.songRemoved', { title: song.title }),
        // The toast may outlive this page: straight to the server, then into the catalog.
        onUndo: async () => {
          const back = await trpcClient.playlists.edit.mutate({
            id,
            op: { type: 'add', songId: op.songId, at: op.index },
          });
          putPlaylist(back.id, back);
        },
      });
    }
  };

  return (
    <>
      <PageHeader
        title={playlist.name}
        titleOnPhone="page"
        backTo={url.playlists()}
        backLabel={backLabel}
        actions={
          hasActions && (
            <>
              {canEdit && (
                <IconButton
                  label={isEditing ? t('playlists.done') : t('playlists.edit')}
                  labelled={isEditing ? true : t('common.edit')}
                  variant={isEditing ? 'filled' : undefined}
                  color={isEditing ? 'orange' : undefined}
                  onClick={() => setEditing((e) => !e)}
                  aria-pressed={isEditing}
                >
                  {isEditing ? <IconCheck size={20} /> : <IconPencil size={20} />}
                </IconButton>
              )}
              {/* Who's in, and the way out: any member, a confirmed email or not (D68). */}
              {isMember && (
                <IconButton
                  label={t('playlists.share')}
                  labelled
                  onClick={openShare}
                  aria-haspopup="dialog"
                >
                  <IconShare size={20} />
                </IconButton>
              )}
              {/* Anyone signed in who can open it makes a copy of their own (D159). */}
              {canDuplicate && <DuplicateButton playlist={playlist} />}
              {canEdit && playlist.role === 'owner' && (
                <IconButton label={t('common.delete')} onClick={confirmDelete}>
                  <IconTrash size={20} />
                </IconButton>
              )}
            </>
          )
        }
      />
      {/* Playing another playlist: the way back to it (D32). */}
      <Page pill={session !== null && session.playlistId !== id}>
        <Stack gap="md">
          {/* On a phone the header has no room for the name beside its icons: here, whole. */}
          <Title order={1} size="h3" hiddenFrom="sm">
            {playlist.name}
          </Title>
          <Group justify="space-between" wrap="nowrap">
            <Group gap={6} wrap="nowrap">
              <Text size="sm" c="dimmed">
                {facts.line}
              </Text>
              <VisibilityMark visibility={facts.visibility} />
            </Group>
            {!isEditing && playlist.songIds.length > 0 && (
              <Button
                component={Link}
                to={url.playlistSong(playlist, currentPosition ?? 1)}
                leftSection={<IconPlayerPlayFilled size={16} />}
                // The details beside it wrap; the button never shrinks.
                style={{ flexShrink: 0 }}
              >
                {/* Mid-playlist it carries on where the player is; say so. */}
                {currentPosition !== null && currentPosition > 1
                  ? t('playlists.continue')
                  : t('playlists.play')}
              </Button>
            )}
          </Group>

          {mayEdit && !canEdit && (
            <VerifyEmailAlert message={t('playlists.confirmToEdit')} />
          )}
          {isEditing && <PlaylistSettings playlist={playlist} onRename={edits.rename} />}

          {playlist.songIds.length === 0 && (
            <Center py="xl">
              <Stack align="center" gap="sm">
                <Text c="dimmed">{t('playlists.empty')}</Text>
              </Stack>
            </Center>
          )}

          {isEditing ? (
            <SortableSongs
              songIds={playlist.songIds}
              songs={songs}
              onEdit={editWithUndo}
            />
          ) : (
            // One card, like a set list on paper (D173).
            <Paper withBorder radius="lg" py={4}>
              <Stack gap={0} ref={songList}>
                {playlist.songIds.map((songId, index) => {
                  const song = songs.get(songId);
                  const position = index + 1;
                  return song ? (
                    <SongRow
                      key={`${songId}-${index}`}
                      song={song}
                      to={url.playlistSong(playlist, position)}
                      active={currentPosition === position}
                      shift={playlist.songKeys[songId]}
                      detail={
                        <SongInPlaylist
                          song={song}
                          shift={playlist.songKeys[songId]}
                          forVisitors={opensToAnyone(playlist.visibility)}
                        />
                      }
                      leading={
                        <Position n={position} active={currentPosition === position} />
                      }
                    />
                  ) : null;
                })}
              </Stack>
            </Paper>
          )}

          {/* In reach whenever they may add, not only in the editor (with the empty list's
              message above it). */}
          {canEdit && (
            <Button
              variant="default"
              leftSection={<IconPlus size={16} />}
              onClick={openAdd}
              style={playlist.songIds.length === 0 ? { alignSelf: 'center' } : undefined}
            >
              {t('playlists.addSongs')}
            </Button>
          )}
        </Stack>
      </Page>

      <SongPicker
        opened={adding}
        onClose={closeAdd}
        playlistId={playlist.id}
        songIds={playlist.songIds}
        listmates={playlist.listmateCount}
        onToggle={toggle}
      />
      <ShareModal playlist={playlist} opened={sharing} onClose={closeShare} />
      <ConfirmModal
        opened={confirmingDelete}
        onClose={cancelDelete}
        title={t('playlists.deleteTitle')}
        confirmLabel={t('common.delete')}
        onConfirm={() => remove.mutate({ id })}
        loading={remove.isPending}
        error={remove.error}
      >
        <Text>
          {t('playlists.deleteConfirm', {
            name: playlist.name,
            // Listmates lose it too: said only when there are some.
            listmates: playlist.listmateCount
              ? t('playlists.deleteListmates', { count: playlist.listmateCount })
              : '',
          })}
        </Text>
      </ConfirmModal>
    </>
  );
}

function PlaylistSettings({
  playlist,
  onRename,
}: {
  playlist: PlaylistRecord;
  onRename: (name: string) => void;
}) {
  const { t } = useI18n();
  const [name, setName] = useState(playlist.name);
  // On Enter or on leaving the field. Emptied, it goes back to the name it had.
  const commit = () => {
    if (!name.trim()) {
      setName(playlist.name);
    } else if (name !== playlist.name) {
      onRename(name);
    }
  };
  return (
    <Stack gap="sm" className={classes.settings}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          commit();
        }}
      >
        <TextInput
          label={t('playlists.name')}
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
          onBlur={commit}
        />
      </form>
    </Stack>
  );
}

/**
 * What a song is in this playlist apart from itself: the key the playlist plays it in (D131),
 * and, private in a public playlist, that its visitors don't see it (D128).
 */
function SongInPlaylist({
  song,
  shift,
  forVisitors,
}: {
  song: SongRecord;
  shift: PlaylistRecord['songKeys'][number] | undefined;
  /** Opened by visitors too, who don't see a private song in it (D128, D156). */
  forVisitors: boolean;
}) {
  const { t, tn } = useI18n();
  const notation = useNotation();
  // Saved in that key for everyone since, it plays in its own: nothing to say.
  const semitones = shiftUnder(song, shift);
  const key = semitones !== 0 ? keyUnder(song, shift, notation) : null;
  // A song that names no key says how far: "o 2 půltóny výš".
  const lines = [
    key
      ? t('playlists.songKey', { key })
      : semitones > 0
        ? tn('playlists.songUp', semitones)
        : semitones < 0
          ? tn('playlists.songDown', -semitones)
          : null,
    forVisitors && song.status === 'private' ? t('songs.notForVisitors') : null,
  ].filter(Boolean);
  return lines.length > 0 ? (
    <Text size="xs" c="dimmed">
      {lines.join(' · ')}
    </Text>
  ) : null;
}

/**
 * A copy of the playlist, the viewer's own and private (D159). The icon asks first, in a dialog
 * with the copy's name filled in, to change or cancel: a stray tap makes nothing. The name says
 * it is a copy, in the reader's language, the original's shortened if the two would be too long.
 * Made, the copy opens. A song that can't go into a new playlist (someone else's rejected one,
 * D77) stays behind, and the toast says how many.
 */
function DuplicateButton({ playlist }: { playlist: PlaylistRecord }) {
  const { t, tn } = useI18n();
  const navigate = useNavigate();
  const online = useOnline();
  const [asking, { open, close }] = useDisclosure(false);
  const [name, setName] = useState('');
  const duplicate = trpc.playlists.duplicate.useMutation({
    onSuccess: (copy) => {
      putPlaylist(copy.id, copy);
      touchPlaylist(copy.id);
      close();
      const left = playlist.songIds.length - copy.songIds.length;
      notifications.show({
        message:
          left > 0
            ? `${t('playlists.duplicated')} ${tn('playlists.songsLeftOut', left)}`
            : t('playlists.duplicated'),
      });
      navigate(url.playlist(copy));
    },
  });
  const copyName = () => {
    const full = t('playlists.copyName', { name: playlist.name });
    const over = full.length - PLAYLIST_NAME_MAX;
    return over > 0
      ? t('playlists.copyName', { name: playlist.name.slice(0, -over).trimEnd() })
      : full;
  };
  return (
    <>
      <IconButton
        label={t('playlists.duplicate')}
        labelled
        // A new playlist needs the server's id: online only.
        disabled={!online}
        aria-haspopup="dialog"
        onClick={() => {
          setName(copyName());
          duplicate.reset();
          open();
        }}
      >
        <IconCopyPlus size={20} />
      </IconButton>
      <Modal opened={asking} onClose={close} title={t('playlists.duplicateTitle')}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            duplicate.mutate({ id: playlist.id, name });
          }}
        >
          <Stack>
            <ErrorText error={duplicate.error} />
            <TextInput
              label={t('playlists.name')}
              value={name}
              onChange={(e) => setName(e.currentTarget.value)}
              maxLength={PLAYLIST_NAME_MAX}
              required
              data-autofocus
            />
            <Group justify="flex-end" gap="xs">
              <Button variant="default" onClick={close}>
                {t('common.cancel')}
              </Button>
              {/* The server trims the name: a name of spaces is no name. */}
              <Button
                type="submit"
                loading={duplicate.isPending}
                disabled={!name.trim() || !online}
              >
                {t('playlists.duplicate')}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </>
  );
}
