import { Checkbox, Stack } from '@mantine/core';
import {
  opensToAnyone,
  PUBLIC_BY_DEFAULT,
  type PlaylistVisibility,
} from '#shared/playlistVisibility.ts';
import { useI18n } from '../i18n/index.tsx';
import { VisibilitySwitch } from './SharePeople.tsx';

/**
 * Who a playlist is for (D156), the same wherever it's chosen: making one and sharing it.
 * Soukromý | Veřejný; made Veřejný it is unlisted, a gig's set, and "Ukázat mezi veřejnými
 * playlisty" under it lists it for everyone.
 */
export function PlaylistVisibilityField({
  value,
  onChange,
  readOnly = false,
}: {
  value: PlaylistVisibility;
  onChange: (visibility: PlaylistVisibility) => void;
  readOnly?: boolean;
}) {
  const { t } = useI18n();
  return (
    <Stack gap="sm">
      <VisibilitySwitch
        label={t('playlists.whoSees')}
        readOnly={readOnly}
        value={opensToAnyone(value) ? 'public' : 'private'}
        onChange={(v) => onChange(v === 'public' ? PUBLIC_BY_DEFAULT : 'private')}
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
      {opensToAnyone(value) && (
        <Checkbox
          label={t('playlists.listed')}
          description={t('playlists.listedWhat')}
          checked={value === 'public'}
          disabled={readOnly}
          onChange={(e) => onChange(e.currentTarget.checked ? 'public' : 'unlisted')}
        />
      )}
    </Stack>
  );
}
