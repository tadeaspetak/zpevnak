import { Anchor, Group, Stack, Text, Title } from '@mantine/core';
import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { url } from '#shared/urls.ts';
import { InstallButton } from '../components/InstallApp.tsx';
import { OwlIcon } from '../components/OwlIcon.tsx';
import { Page } from '../components/Page.tsx';
import { PageHeader } from '../components/PageHeader.tsx';
import { mailtoAuthor } from '../contact.ts';
import { useInstall } from '../data/install.ts';
import { useI18n } from '../i18n/index.tsx';

/** Where "Co to znamená?" under an unapproved song leads (`url.about('approval')`). */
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
        <Stack gap="lg">
          <Text>{t('about.intro')}</Text>
          <Part id={APPROVAL} title={t('about.onceTitle')}>
            {t('about.once', {
              badge: t('common.unverified'),
              report: t('song.reportMistake'),
            })}
          </Part>
          <Part title={t('about.addTitle')}>{t('about.add')}</Part>
          <Part title={t('about.playlistsTitle')}>{t('about.playlists')}</Part>
          <Part title={t('about.offlineTitle')}>
            {t('about.offline')}
            {/* Only where this device can (D141): a laptop has nothing to add. */}
            {way !== null && ` ${t('about.install')}`}
          </Part>
          {way !== null && (
            <Group>
              <InstallButton variant="default" />
            </Group>
          )}
          <Part title={t('about.editorTitle')}>{t('about.editor')}</Part>
          <Anchor href={mailtoAuthor(t('app.name'))} w="fit-content">
            <Group gap={6} wrap="nowrap">
              <OwlIcon size={16} />
              {t('about.contact')}
            </Group>
          </Anchor>
        </Stack>
      </Page>
    </>
  );
}

function Part({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Stack gap={4}>
      {/* Scrolled to, it stays clear of the sticky header. */}
      <Title order={2} size="h4" id={id} style={{ scrollMarginTop: '5rem' }}>
        {title}
      </Title>
      <Text>{children}</Text>
    </Stack>
  );
}
