import { Anchor, Group } from '@mantine/core';
import { IconBrandGithub } from '@tabler/icons-react';
import { Link } from 'react-router';
import { url } from '#shared/urls.ts';
import { mailtoAuthor, REPOSITORY } from '../contact.ts';
import { useI18n } from '../i18n/index.tsx';
import classes from './Footer.module.css';
import { OwlIcon } from './OwlIcon.tsx';
import { PickInfoIcon } from './PickInfoIcon.tsx';

/** What the app is, where it comes from and how to reach its author. Every page but a song's. */
export function Footer() {
  const { t } = useI18n();
  return (
    <footer className={classes.footer}>
      <Group gap="lg" justify="center">
        <Anchor component={Link} to={url.about()} size="sm" c="dimmed">
          <Group gap={6} wrap="nowrap">
            <PickInfoIcon size={16} />
            {t('about.link')}
          </Group>
        </Anchor>
        <Anchor href={REPOSITORY} target="_blank" rel="noreferrer" size="sm" c="dimmed">
          <Group gap={6} wrap="nowrap">
            <IconBrandGithub size={16} aria-hidden />
            {t('about.source')}
          </Group>
        </Anchor>
        <Anchor href={mailtoAuthor(t('app.name'))} size="sm" c="dimmed">
          <Group gap={6} wrap="nowrap">
            <OwlIcon size={16} />
            {t('about.contact')}
          </Group>
        </Anchor>
      </Group>
    </footer>
  );
}
