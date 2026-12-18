import { Alert, Button, Container, Stack, Switch, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { type ReactNode, useRef, useState } from 'react';
import {
  Navigate,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router';
import { canChangeSong } from '#shared/songs.ts';
import { ErrorText } from '../components/ErrorText.tsx';
import { Page } from '../components/Page.tsx';
import { VerifyEmailAlert } from '../components/VerifyEmailAlert.tsx';
import { PageLoader } from '../components/PageLoader.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { putPlaylist, putSong, useCatalog } from '../data/catalog.ts';
import { reportLine } from '../data/notes.ts';
import { useDraft } from '../hooks/useDraft.ts';
import { useMe } from '../hooks/useMe.ts';
import { useI18n } from '../i18n/index.tsx';
import { ChordProEditor, type ChordProEditorHandle } from '../song/ChordProEditor.tsx';
import { draftNotices } from '../song/draftNotices.ts';
import { SongReports } from '../components/SongReports.tsx';
import { SongStatusBanner } from '../song/SongStatusBanner.tsx';
import { trpc } from '../trpc.ts';
import { url } from '#shared/urls.ts';

/**
 * /new: a new song, which goes to the review queue, or stays the author's own, private (D127).
 * From a search that found nothing it starts with that title, and from a playlist's song picker
 * it goes into the playlist too.
 */
export function NewSongPage() {
  const { t, tError } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const { me, known } = useMe();
  const [params] = useSearchParams();
  const { playlists } = useCatalog();
  const playlist = playlists.get(Number(params.get('playlist')));
  // Empty, the example only the box's placeholder (D186); from a search, its title.
  const searched = params.get('title')?.trim();
  const template = searched ? `{title: ${searched}}\n\n` : '';
  const draft = useDraft('new', template);
  const source = draft.source ?? template;
  const editor = useRef<ChordProEditorHandle>(null);
  const [isPrivate, setPrivate] = useState(false);
  const addToPlaylist = trpc.playlists.edit.useMutation();
  const create = trpc.songs.create.useMutation({
    onSuccess: async (song) => {
      putSong(song);
      draft.clear();
      if (playlist) {
        try {
          const updated = await addToPlaylist.mutateAsync({
            id: playlist.id,
            op: { type: 'add', songId: song.id },
          });
          putPlaylist(updated.id, updated);
          notifications.show({
            message: t('editor.submittedTo', { name: playlist.name }),
          });
          navigate(url.playlist(playlist));
          return;
        } catch (error) {
          // The song is saved all the same: say why it isn't in the playlist, and show it.
          notifications.show({ color: 'red', message: tError(error) });
        }
      } else {
        notifications.show({
          message:
            song.status === 'private' ? t('editor.savedPrivate') : t('editor.submitted'),
        });
      }
      navigate(url.song(song));
    },
  });
  if (!me) {
    // Who's signed in may not be known yet on a cold load: wait rather than send them away.
    return known ? (
      <Navigate to={url.logIn(location.pathname + location.search)} replace />
    ) : (
      <PageLoader full />
    );
  }
  if (!me.emailVerified) {
    // The server would refuse the song; say why before anything is typed, and the way out.
    return (
      <Blocked title={t('editor.newTitle')}>
        <VerifyEmailAlert message={t('editor.confirmFirst')} />
      </Blocked>
    );
  }
  return (
    <>
      <PageHeader
        width="80rem"
        title={t('editor.newTitle')}
        backTo={playlist ? url.playlist(playlist) : url.home()}
        backLabel={
          playlist ? t('nav.backTo', { name: playlist.name }) : t('nav.backHome')
        }
      />
      <Container size="80rem" px="md" pt="md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (editor.current?.checkTitle() !== false) {
              create.mutate({ source, isPrivate });
            }
          }}
        >
          <Stack gap="sm">
            <ErrorText error={create.error} />
            <ChordProEditor
              ref={editor}
              value={source}
              onChange={draft.setSource}
              {...draftNotices(draft, t)}
              template={template}
              actions={({ offerOpen }) => (
                <>
                  {/* Beside the button it changes: private, nothing goes for review. */}
                  <Switch
                    label={t('editor.private')}
                    checked={isPrivate}
                    onChange={(e) => setPrivate(e.currentTarget.checked)}
                  />
                  <Button
                    type="submit"
                    size="md"
                    variant={offerOpen ? 'default' : 'filled'}
                    loading={create.isPending || addToPlaylist.isPending}
                  >
                    {isPrivate ? t('common.save') : t('editor.submit')}
                  </Button>
                </>
              )}
            />
          </Stack>
        </form>
      </Container>
    </>
  );
}

/** /s/:id/edit: the author fixing their pending or rejected song, or an editor any song. */
export function EditSongPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const id = Number(useParams().id);
  const { me, known } = useMe();
  const { songs, loaded } = useCatalog();
  const fromCatalog = songs.get(id);
  const fallback = trpc.songs.byId.useQuery({ id }, { enabled: loaded && !fromCatalog });
  const song = fromCatalog ?? fallback.data;
  const draft = useDraft(`edit:${id}`, song?.source, song?.updatedAt);
  const editor = useRef<ChordProEditorHandle>(null);
  // Saving a rejected song sends it back to the queue (D81): the button says so.
  const resubmits = song?.status === 'rejected';
  const update = trpc.songs.update.useMutation({
    onSuccess: (saved) => {
      putSong(saved);
      draft.clear();
      notifications.show({
        message: resubmits ? t('editor.resubmitted') : t('common.saved'),
      });
      navigate(url.song(saved));
    },
  });
  if (!song) {
    return fallback.error ? (
      <Blocked title={t('editor.editTitle')} error={fallback.error} />
    ) : (
      <PageLoader full />
    );
  }
  if (known && !canChangeSong(me, song)) {
    return <Blocked title={t('editor.editTitle')} message={t('editor.notEditable')} />;
  }
  const source = draft.source ?? song.source;
  return (
    <>
      <PageHeader
        width="80rem"
        title={t('editor.editTitle')}
        backTo={url.song(song)}
        backLabel={t('nav.backTo', { name: song.title })}
      />
      <Container size="80rem" px="md" pt="md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (editor.current?.checkTitle() !== false) {
              // The song as the draft started from it: a save over someone else's is refused
              // (D106), a draft from before it too (D183).
              update.mutate({ id, source, seenAt: draft.base ?? song.updatedAt });
            }
          }}
        >
          <Stack gap="sm">
            {resubmits && <SongStatusBanner song={song} inForm />}
            {/* What was reported, where it's fixed (D146). */}
            <SongReports
              songId={song.id}
              lineOf={(report) => reportLine(source, report)}
              onShow={(line) => editor.current?.goToLine(line)}
            />
            <ErrorText error={update.error} />
            <ChordProEditor
              ref={editor}
              value={source}
              onChange={draft.setSource}
              {...draftNotices(draft, t)}
              actions={({ offerOpen }) => (
                <>
                  {/* What the save does beyond saving (D184): an approved song changes for
                      everyone at once; a pending one still waits. */}
                  {(song.status === 'verified' || song.status === 'pending') && (
                    <Text size="sm" c="dimmed">
                      {song.status === 'verified'
                        ? t('editor.liveAtOnce')
                        : t('editor.staysPending')}
                    </Text>
                  )}
                  <Button
                    type="submit"
                    size="md"
                    variant={offerOpen ? 'default' : 'filled'}
                    loading={update.isPending}
                    disabled={!draft.dirty}
                  >
                    {resubmits ? t('editor.saveAndResubmit') : t('common.save')}
                  </Button>
                </>
              )}
            />
          </Stack>
        </form>
      </Container>
    </>
  );
}

/** An editor page that can't be used: why, and the way home. */
function Blocked({
  title,
  message,
  error,
  children,
}: {
  title: string;
  message?: string;
  error?: unknown;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={title} backTo={url.home()} backLabel={t('nav.backHome')} />
      <Page>
        {message && <Alert color="yellow">{message}</Alert>}
        {children}
        <ErrorText error={error} />
      </Page>
    </>
  );
}
