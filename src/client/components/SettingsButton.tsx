import {
  ActionIcon,
  Button,
  Group,
  Indicator,
  type MantineColorScheme,
  Popover,
  SegmentedControl,
  Stack,
  Switch,
  Text,
  Title,
  Tooltip,
  useMantineColorScheme,
} from '@mantine/core';
import { IconAdjustmentsHorizontal, IconMinus, IconPlus } from '@tabler/icons-react';
import { useState, type ReactNode } from 'react';
import { useMatch } from 'react-router';
import { idFromRef, routes } from '#shared/urls.ts';
import type { Locale } from '#shared/validators/index.ts';
import { FONT_SCALES, usePrefs } from '../data/prefs.ts';
import { useFullscreen } from '../hooks/useFullscreen.ts';
import { useHeaderLabels } from '../hooks/useBreakpoints.ts';
import { usePlayer } from '../data/session.ts';
import { INSTRUMENTS, type Instrument } from '#shared/chordpro/shapes.ts';
import { holdPlace } from '../song/keepPlace.ts';
import { useI18n } from '../i18n/index.tsx';
import { InstallButton } from './InstallApp.tsx';
import { RefreshAction } from './RefreshAction.tsx';
import { NAMED_ICON } from './IconButton.tsx';

/** On a song, the line at the top of the screen stays there as the size changes (D130). */
const keepTopLine = () => holdPlace(window.innerWidth / 4, 72);

type Props = {
  size?: 'lg' | 'xl';
  /** On home, beside the search box it could be taken to filter: named from 768 px up (D168). */
  labelled?: boolean;
};

/**
 * Every setting, on this device, from every page (D113): how songs are shown, and the app's
 * language, look and full screen (a switch, so it says whether it's on). At the bottom, getting
 * what's new, with the playlist on the page and the one being played (D116, D117). Next to
 * search, at the top right everywhere.
 */
export function SettingsButton({ size = 'lg', labelled = false }: Props) {
  const { t, locale, setLocale } = useI18n();
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const prefs = usePrefs();
  const fullscreen = useFullscreen();
  const { session } = usePlayer();
  const playlistIds = useRefreshedPlaylists(session?.playlistId);
  // Held here so the home screen's steps can close it as their dialog opens (D141).
  const [opened, setOpened] = useState(false);
  const label = prefs.showChords
    ? t('settings.open')
    : `${t('settings.open')}: ${t('song.chordsHidden')}`;
  const named = useHeaderLabels() && labelled;
  // Hidden chords are remembered too: a dot says so, from every page.
  const icon = (
    <Indicator size={8} offset={2} disabled={prefs.showChords}>
      <IconAdjustmentsHorizontal size={size === 'xl' ? 22 : 20} />
    </Indicator>
  );
  const toggle = () => setOpened((was) => !was);
  return (
    <Popover
      position="bottom-end"
      shadow="md"
      withArrow
      width={320}
      trapFocus
      opened={opened}
      onChange={setOpened}
    >
      {named ? (
        <Popover.Target>
          <Button
            {...NAMED_ICON}
            leftSection={icon}
            aria-label={label === t('settings.open') ? undefined : label}
            aria-haspopup="dialog"
            onClick={toggle}
          >
            {t('settings.open')}
          </Button>
        </Popover.Target>
      ) : (
        // Named like every other icon; not over its own open settings.
        <Tooltip label={label} disabled={opened}>
          <Popover.Target>
            <ActionIcon
              size={size}
              aria-label={label}
              aria-haspopup="dialog"
              onClick={toggle}
            >
              {icon}
            </ActionIcon>
          </Popover.Target>
        </Tooltip>
      )}
      <Popover.Dropdown>
        <Stack gap="lg">
          <Part title={t('settings.songs')}>
            <Group justify="space-between" wrap="nowrap">
              <Text size="sm" fw={500} style={{ whiteSpace: 'nowrap' }}>
                {t('song.textSize')}
              </Text>
              <Group gap={0} wrap="nowrap" role="group" aria-label={t('song.textSize')}>
                <ActionIcon
                  size="lg"
                  onClick={() => {
                    keepTopLine();
                    prefs.stepFont(-1);
                  }}
                  disabled={prefs.fontScale <= (FONT_SCALES[0] ?? 0)}
                  aria-label={t('song.smaller')}
                >
                  <IconMinus size={16} />
                </ActionIcon>
                <Text size="sm" fw={600} w="3rem" ta="center" aria-live="polite">
                  {t('song.textSizeValue', {
                    percent: Math.round(prefs.fontScale * 100),
                  })}
                </Text>
                <ActionIcon
                  size="lg"
                  onClick={() => {
                    keepTopLine();
                    prefs.stepFont(1);
                  }}
                  disabled={prefs.fontScale >= (FONT_SCALES.at(-1) ?? 0)}
                  aria-label={t('song.larger')}
                >
                  <IconPlus size={16} />
                </ActionIcon>
              </Group>
            </Group>
            <Switch
              label={t('song.chords')}
              checked={prefs.showChords}
              onChange={(e) => prefs.setShowChords(e.currentTarget.checked)}
            />
            <Switch
              label={t('song.diagrams')}
              checked={prefs.showChords && prefs.showDiagrams}
              // Diagrams draw chords: hidden, there's nothing to draw. Transposed, the library
              // has the new ones (D132).
              disabled={!prefs.showChords}
              description={!prefs.showChords ? t('song.diagramsNeedChords') : undefined}
              onChange={(e) => prefs.setShowDiagrams(e.currentTarget.checked)}
            />
            {prefs.showChords && prefs.showDiagrams && (
              <SegmentedControl
                fullWidth
                aria-label={t('settings.instrument')}
                value={prefs.instrument}
                onChange={(v) => prefs.setInstrument(v as Instrument)}
                data={INSTRUMENTS.map((instrument) => ({
                  value: instrument,
                  label: t(`settings.instrument.${instrument}`),
                }))}
              />
            )}
            <Switch
              label={t('notes.show')}
              checked={prefs.showNotes}
              onChange={(e) => prefs.setShowNotes(e.currentTarget.checked)}
            />
          </Part>
          <Part title={t('settings.app')}>
            <SegmentedControl
              fullWidth
              aria-label={t('account.language')}
              value={locale}
              onChange={(v) => setLocale(v as Locale)}
              data={[
                { value: 'cs', label: 'Čeština' },
                { value: 'en', label: 'English' },
              ]}
            />
            <SegmentedControl
              fullWidth
              aria-label={t('account.theme')}
              value={colorScheme}
              onChange={(v) => setColorScheme(v as MantineColorScheme)}
              data={[
                { value: 'auto', label: t('account.themeAuto') },
                { value: 'light', label: t('account.themeLight') },
                { value: 'dark', label: t('account.themeDark') },
              ]}
            />
            {/* The whole app goes full screen, not just the song. An iPhone has no full screen
                for pages: from the home screen it opens without the browser's bars instead. */}
            {fullscreen.supported && (
              <Switch
                label={t('song.fullscreen')}
                checked={fullscreen.active}
                onChange={fullscreen.toggle}
              />
            )}
          </Part>
          {/* The panel's two actions, together under the settings. */}
          <Stack gap="xs">
            <InstallButton fullWidth variant="default" onOpen={() => setOpened(false)} />
            <RefreshAction playlistIds={playlistIds} />
          </Stack>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}

/** The playlist this page shows (itself or one of its songs), and the one being played. */
function useRefreshedPlaylists(playing: number | undefined): number[] {
  const onPage = idFromRef(
    useMatch({ path: routes.playlist, end: false })?.params.playlistRef,
  );
  return [
    ...new Set([onPage, playing].filter((id): id is number => typeof id === 'number')),
  ];
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap="sm">
      <Title order={2} fz="xs" fw={700} tt="uppercase" c="dimmed" lts="0.05em">
        {title}
      </Title>
      {children}
    </Stack>
  );
}
