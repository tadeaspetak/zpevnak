import { Anchor, Group, Paper, Stack, Text, Title } from '@mantine/core';
import {
  IconCircleCheck,
  IconPlaylist,
  IconPlus,
  IconWifiOff,
} from '@tabler/icons-react';
import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { url } from '#shared/urls.ts';
import { InstallButton } from '../components/InstallApp.tsx';
import { OwlIcon } from '../components/OwlIcon.tsx';
import { PickCard } from '../components/PickCard.tsx';
import { Page } from '../components/Page.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { mailtoAuthor } from '../contact.ts';
import { useInstall } from '../data/install.ts';
import { useI18n } from '../i18n/index.tsx';
import classes from './AboutPage.module.css';

/** Where „Více o Zpěvňáku“ under an unapproved song leads (`url.about('approval')`). */
const APPROVAL = 'schvaleni';

/**
 * What Zpěvňák is, for someone new: one screen and a bit on a phone. Reached from the intro card
 * on home, the footer, and the login and sign-up pages; never put in the way of playing.
 */
export function AboutPage() {
  const { t } = useI18n();
  const { way } = useInstall();
  const { hash } = useLocation();

  // The router doesn't scroll to a fragment: the approval part, opened from a song's banner.
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, [hash]);

  return (
    <>
      <PageHeader
        title={t('about.title')}
        backTo={url.home()}
        backLabel={t('nav.backHome')}
      />
      <Page>
        <Stack gap="xl">
          {/* What it is, as a songbook's first page would say it, the pick from home's card behind. */}
          <PickCard bare mt="xs">
            <Stack gap="xs" className={classes.opening}>
              <Text className={classes.lead}>{t('about.intro')}</Text>
            </Stack>
          </PickCard>
          <Stack gap="lg">
            <Part id={APPROVAL} icon={<IconCircleCheck />} title={t('about.onceTitle')}>
              {t('about.once', {
                badge: t('common.unverified'),
                report: t('song.reportMistake'),
              })}
            </Part>
            <Part icon={<IconPlus />} title={t('about.addTitle')}>
              {t('about.add')}
            </Part>
            <Part icon={<IconPlaylist />} title={t('about.playlistsTitle')}>
              {t('about.playlists')}
            </Part>
            <Part icon={<IconWifiOff />} title={t('about.offlineTitle')}>
              {t('about.offline')}
              {/* Only where this device can (D141): a laptop has nothing to add. */}
              {way !== null && ` ${t('about.install')}`}
            </Part>
            {way !== null && (
              <Group pl={ICON_ROOM}>
                <InstallButton variant="default" />
              </Group>
            )}
          </Stack>
          <Paper withBorder radius="md" p="md">
            <Part icon={<OwlIcon size={22} />} title={t('about.editorTitle')}>
              {t('about.editor')}{' '}
              <Anchor href={mailtoAuthor(t('app.name'))} underline="always">
                {t('about.editorContact')}
              </Anchor>
              .
            </Part>
          </Paper>
        </Stack>
      </Page>
    </>
  );
}

/** How far a part's words sit in from its icon, so they line up under its heading. */
const ICON_ROOM = '2.25rem';

function Part({
  id,
  icon,
  title,
  children,
}: {
  id?: string;
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <Group gap={0} wrap="nowrap" align="flex-start">
      <span className={classes.icon} aria-hidden>
        {icon}
      </span>
      <Stack gap={4} flex={1}>
        {/* Scrolled to, it stays clear of the sticky header. */}
        <Title order={2} size="h4" id={id} style={{ scrollMarginTop: '5rem' }}>
          {title}
        </Title>
        <Text>{children}</Text>
      </Stack>
    </Group>
  );
}
