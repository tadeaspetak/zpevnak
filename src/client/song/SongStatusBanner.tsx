import { Alert, Anchor, Button, Group, Text } from '@mantine/core';
import { IconAlertTriangle, IconChecklist, IconPencil } from '@tabler/icons-react';
import { Link, useLocation } from 'react-router';
import { url } from '#shared/urls.ts';
import { PickInfoIcon } from '../components/PickInfoIcon.tsx';
import type { SongLinkState } from '../components/SongRow.tsx';
import type { SongRecord } from '../data/store.ts';
import { useI18n } from '../i18n/index.tsx';
import classes from './SongStatusBanner.module.css';

/**
 * A song's state, at the top of the song, in two strengths (D82): nobody has checked it yet is a
 * quiet line; rejected is a red banner, with the reason for its author and editors, and "waiting
 * to be fixed" for everyone else. A verified song shows nothing. An editor gets from an unchecked
 * song straight to its review (D121).
 */
export function SongStatusBanner({
  song,
  fixTo,
  reviewTo,
  inForm = false,
}: {
  song: SongRecord;
  /** Where the viewer can fix a rejected song, if they may. */
  fixTo?: string;
  /** Where the viewer can review a pending song, if they may. */
  reviewTo?: string;
  /** Inside a form's column, rather than above a song. */
  inForm?: boolean;
}) {
  const { t } = useI18n();
  const location = useLocation();
  // The review comes back here when done, and its back arrow says so (D123).
  const reviewState: SongLinkState = {
    backTo: location.pathname + location.search,
    backName: song.title,
  };
  const rejection = song.rejection;
  // "Other" says nothing by itself: the editor's note is the reason.
  const noteIsReason = rejection?.reason === 'other' && Boolean(rejection.note);
  if (song.status === 'pending') {
    return (
      <Alert className={classes.quiet}>
        {/* The icon level with the words' first line, on one line or wrapped; the button
            beside the words or under them, never under the icon. Alert's own icon sits at the
            top, off the line once the button is beside it. The pick says it's about Zpěvňák,
            as the footer's link does (D175). */}
        <Group
          gap={10}
          wrap="nowrap"
          align="flex-start"
          className={classes.quietRow}
          data-with-action={reviewTo ? true : undefined}
        >
          <span className={classes.quietIcon} aria-hidden>
            <PickInfoIcon size={18} />
          </span>
          <Group justify="space-between" gap="xs" flex={1} align="flex-start">
            <Text size="sm" className={classes.quietText}>
              {t('song.unverifiedNote')}{' '}
              <Anchor
                component={Link}
                to={url.about('approval')}
                inherit
                underline="always"
              >
                {t('about.more')}
              </Anchor>
            </Text>
            {reviewTo && (
              <Button
                component={Link}
                to={reviewTo}
                state={reviewState}
                size="xs"
                variant="default"
                leftSection={<IconChecklist size={14} />}
              >
                {t('song.review')}
              </Button>
            )}
          </Group>
        </Group>
      </Alert>
    );
  }
  if (song.status === 'rejected') {
    return (
      <Alert
        color="red"
        icon={<IconAlertTriangle size={20} />}
        className={inForm ? undefined : classes.banner}
        title={
          rejection
            ? noteIsReason
              ? t('common.rejected')
              : t('song.rejectedNote', { reason: t(`reason.${rejection.reason}`) })
            : undefined
        }
      >
        {rejection ? (
          <>
            {rejection.note && <Text size="sm">{rejection.note}</Text>}
            <Text size="sm">{t('song.rejectedFix')}</Text>
            {fixTo && (
              <Button
                component={Link}
                to={fixTo}
                size="sm"
                mt="xs"
                leftSection={<IconPencil size={16} />}
              >
                {t('song.fix')}
              </Button>
            )}
          </>
        ) : (
          <Text size="sm">{t('song.rejectedWaiting')}</Text>
        )}
      </Alert>
    );
  }
  return null;
}
