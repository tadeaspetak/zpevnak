import { Group, Stack, Text, Title } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { useI18n } from '../i18n/index.tsx';
import { IconButton } from './IconButton.tsx';
import { PickCard } from './PickCard.tsx';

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
    <PickCard>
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
    </PickCard>
  );
}
