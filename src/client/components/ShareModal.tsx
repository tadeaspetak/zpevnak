import { Checkbox, Divider, Modal, Stack } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconEye } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { opensToAnyone, PUBLIC_BY_DEFAULT } from '#shared/playlistVisibility.ts';
import { url } from '#shared/urls.ts';
import { putPlaylist } from '../data/catalog.ts';
import { QrButton } from './QrCode.tsx';
import { usePlaylistEdits } from '../data/playlistEdits.ts';
import { leavePlaylist, usePlayer } from '../data/session.ts';
import type { PlaylistRecord } from '../data/store.ts';
import { useI18n } from '../i18n/index.tsx';
import {
  LeaveButton,
  LinkField,
  SharePeople,
  ShareSection,
  VisibilitySwitch,
} from './SharePeople.tsx';

type Props = { playlist: PlaylistRecord; opened: boolean; onClose: () => void };

/**
 * Sharing a playlist, in one place (D111, D114). Who sees it (private or public, and the link
 * just to look), then the listmates, each editing it with the owner or only reading it, and the
 * owner's two invites for more (`SharePeople`, shared with songs). Anyone but the owner can
 * leave.
 */
export function ShareModal({ playlist, opened, onClose }: Props) {
  const { t } = useI18n();
  const isOwner = playlist.role === 'owner';
  const edits = usePlaylistEdits(playlist.id);

  const viewLink = `${window.location.origin}${url.playlist(playlist)}`;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={t('playlists.shareTitle', { name: playlist.name })}
    >
      <Stack gap="xl">
        <ShareSection title={t('playlists.whoSees')}>
          <VisibilitySwitch
            label={t('playlists.whoSees')}
            readOnly={!isOwner}
            value={opensToAnyone(playlist.visibility) ? 'public' : 'private'}
            // Made public, it starts unlisted: a gig's set, not something for everyone (D156).
            onChange={(v) =>
              edits.setVisibility(v === 'public' ? PUBLIC_BY_DEFAULT : 'private')
            }
            choices={{
              private: {
                name: t('playlists.visibilityPrivate'),
                what: t('playlists.privateWhat'),
              },
              public: {
                name: t('playlists.visibilityPublic'),
                what: t('playlists.publicWhat'),
              },
            }}
          />
          {opensToAnyone(playlist.visibility) && (
            <Checkbox
              label={t('playlists.listed')}
              description={t('playlists.listedWhat')}
              checked={playlist.visibility === 'public'}
              disabled={!isOwner}
              onChange={(e) =>
                edits.setVisibility(e.currentTarget.checked ? 'public' : 'unlisted')
              }
            />
          )}
          {/* Always there, so the switch doesn't move things around: private, it still takes
              listmates straight in. */}
          <LinkField
            icon={<IconEye size={16} />}
            label={t('playlists.viewLinkTitle')}
            // Beside the invite to read, what this one does and doesn't.
            description={t(
              opensToAnyone(playlist.visibility)
                ? 'playlists.viewLinkPublic'
                : 'playlists.viewLinkPrivate',
            )}
            link={viewLink}
            extra={<QrButton to={url.playlistQr(playlist)} />}
          />
        </ShareSection>

        {/* Mounted while the dialog is open: closing it hands any undo to a toast. */}
        <SharePeople kind="playlist" id={playlist.id} isOwner={isOwner} />

        {playlist.role !== null && playlist.role !== 'owner' && (
          <>
            <Divider />
            <LeavePlaylist playlist={playlist} />
          </>
        )}
      </Stack>
    </Modal>
  );
}

function LeavePlaylist({ playlist }: { playlist: PlaylistRecord }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { session } = usePlayer();
  return (
    <LeaveButton
      kind="playlist"
      id={playlist.id}
      label={t('playlists.leave')}
      confirm={t('playlists.leaveConfirm', { name: playlist.name })}
      onLeft={() => {
        if (session?.playlistId === playlist.id) {
          leavePlaylist();
        }
        notifications.show({ message: t('playlists.left', { name: playlist.name }) });
        // A public playlist stays visible after leaving, just no longer as yours.
        putPlaylist(
          playlist.id,
          // An unlisted one is in nobody's lists: it goes, as a private one does (D156).
          playlist.visibility === 'public'
            ? { ...playlist, role: null, listmateCount: null }
            : null,
        );
        navigate(url.playlists());
      }}
    />
  );
}
