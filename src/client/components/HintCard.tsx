import { Group, Paper, Stack, Text, Title } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { useI18n } from '../i18n/index.tsx';
import classes from './HintCard.module.css';
import { IconButton } from './IconButton.tsx';

/**
 * A card on the overview that offers or explains one thing, and goes away for good with its ✕:
 * the home screen (D141), what Zpěvňák is. Home shows one at a time.
 */
export function HintCard({
  title,
  text,
  action,
  onHide,
}: {
  title: string;
  text: ReactNode;
  action: ReactNode;
  onHide: () => void;
}) {
  const { t } = useI18n();
  return (
    <Paper withBorder p="md" radius="md" className={classes.card}>
      {/* The icon's pick, faint behind the card (D173): home's way of saying it's this app. */}
      <svg viewBox="104 86 304 346" aria-hidden="true" className={classes.pick}>
        <path d="M256 92c-88 0-146 38-146 98 0 84 86 196 146 236 60-40 146-152 146-236 0-60-58-98-146-98z" />
      </svg>
      <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
        <Stack gap={4}>
          <Title order={2} size="h5">
            {title}
          </Title>
          <Text size="sm" c="dimmed">
            {text}
          </Text>
        </Stack>
        <IconButton label={t('install.hide')} size="md" onClick={onHide}>
          <IconX size={16} />
        </IconButton>
      </Group>
      <Group mt="sm">{action}</Group>
    </Paper>
  );
}
