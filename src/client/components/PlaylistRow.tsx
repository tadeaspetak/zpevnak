import { Box, Group, Text, Tooltip, UnstyledButton } from '@mantine/core';
import type { PlaylistVisibility } from '#shared/playlistVisibility.ts';
import { IconLink, IconPlaylist, IconWorld } from '@tabler/icons-react';
import { Link } from 'react-router';
import { url } from '#shared/urls.ts';
import { playlistFacts } from '../data/playlistFacts.ts';
import type { PlaylistRecord } from '../data/store.ts';
import { useI18n } from '../i18n/index.tsx';
import classes from './SongRow.module.css';

/**
 * A playlist in a list: the same row shape as a song, with a playlist icon in front and its
 * facts under the name (`playlistFacts`, D112).
 */
export function PlaylistRow({
  playlist,
  active,
}: {
  playlist: PlaylistRecord;
  active?: boolean;
}) {
  const { t, tn } = useI18n();
  const { line, visibility } = playlistFacts(playlist, { t, tn });
  return (
    <UnstyledButton
      component={Link}
      to={url.playlist(playlist)}
      className={classes.row}
      data-active={active || undefined}
    >
      <Group gap="sm" wrap="nowrap" align="flex-start">
        <IconPlaylist size={20} className={classes.playlistIcon} />
        <Box flex={1} miw={0}>
          <Group gap={6} wrap="nowrap">
            <Text truncate className={classes.name}>
              {playlist.name}
            </Text>
            <VisibilityMark visibility={visibility} />
          </Group>
          <Text size="sm" c="dimmed" truncate>
            {line}
          </Text>
        </Box>
      </Group>
    </UnstyledButton>
  );
}

/**
 * A playlist anyone may open, marked: a globe for a listed one, a link for one opened by its
 * link only (D156). Private is the normal case and unmarked.
 */
export function VisibilityMark({ visibility }: { visibility: PlaylistVisibility }) {
  const { t } = useI18n();
  if (visibility === 'private') {
    return null;
  }
  const label = t(
    visibility === 'public' ? 'playlists.publicMark' : 'playlists.unlistedMark',
  );
  const Icon = visibility === 'public' ? IconWorld : IconLink;
  return (
    <Tooltip label={label}>
      <Icon
        size={16}
        aria-label={label}
        role="img"
        style={{ flexShrink: 0, color: 'var(--mantine-color-dimmed)' }}
      />
    </Tooltip>
  );
}
