import {
  ActionIcon,
  Anchor,
  Badge,
  Button,
  Container,
  Group,
  Indicator,
  Loader,
  Stack,
  Text,
  TextInput,
  Title,
  Tooltip,
} from '@mantine/core';
import {
  IconChecklist,
  IconPlaylist,
  IconPlus,
  IconSearch,
  IconTag,
  IconUserCircle,
  IconWifiOff,
  IconX,
} from '@tabler/icons-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Footer } from '../components/Footer.tsx';
import { PlaylistPill } from '../components/PlaylistPill.tsx';
import { HintCard } from '../components/HintCard.tsx';
import { InstallHint } from '../components/InstallApp.tsx';
import { ListSection } from '../components/ListSection.tsx';
import { PlaylistRow } from '../components/PlaylistRow.tsx';
import { SearchResults, useSearchResults } from '../components/SearchResults.tsx';
import { SettingsButton } from '../components/SettingsButton.tsx';
import { SongRow } from '../components/SongRow.tsx';
import { inSearch } from '#shared/songs.ts';
import { useCatalog } from '../data/catalog.ts';
import { readLocal, writeLocal } from '../data/local.ts';
import { groupPlaylists } from '../data/playlistFacts.ts';
import { openQuestions, openReports } from '../data/notes.ts';
import { sortByTitle } from '../data/search.ts';
import { usePlayer } from '../data/session.ts';
import { useTags } from '../data/tags.ts';
import { useKeys } from '../hooks/useKeys.ts';
import { useMe } from '../hooks/useMe.ts';
import { useOnline } from '../hooks/useOnline.ts';
import { useI18n } from '../i18n/index.tsx';
import { url } from '#shared/urls.ts';
import classes from './HomePage.module.css';
import { IconButton } from '../components/IconButton.tsx';

const RECENT_PLAYLISTS = 3;
const RECENT_SONGS = 3;

// Typing right away is the point of this page, but on a phone focusing would throw the
// keyboard over the playlists the player may have come for (D35). Fine pointers only.
const focusOnOpen = window.matchMedia('(pointer: fine)').matches;

export function HomePage() {
  const { t, tn, compare } = useI18n();
  const { me, isEditor } = useMe();
  const online = useOnline();
  const { songs, playlists, notes } = useCatalog();
  const { recentPlaylists, recentSongs, session } = usePlayer();
  const tags = useTags();
  const inputRef = useRef<HTMLInputElement>(null);

  // The query lives in the address, so coming back from a song finds the same results.
  const [params, setParams] = useSearchParams();
  // What's typed shows at once; the address and the results follow once typing pauses (D179).
  const [typed, setTyped] = useState(() => params.get('q') ?? '');
  const { query, items, selected, onKeyDown, arriving } = useSearchResults(typed);
  // Written only when the results change, so coming back finds them; nothing else here
  // writes `q`.
  const written = useRef(query);
  useEffect(() => {
    if (written.current !== query) {
      written.current = query;
      setParams(query ? { q: query } : {}, { replace: true });
    }
  }, [query, setParams]);

  useKeys(useMemo(() => ({ '/': () => inputRef.current?.focus() }), []));

  // Every pending song is in every catalog, and every open report and question in an editor's
  // (D143, D166), so the device counts them itself: no request, and right offline too. A
  // question counts while something in it is new to the reader.
  const waiting = useMemo(
    () =>
      [...songs.values()].filter((s) => s.status === 'pending').length +
      openReports(notes, songs).length +
      openQuestions(notes, songs).filter((n) => n.unseen).length,
    [songs, notes],
  );
  // Song lists show what can be found: a rejected song only to its author (D77).
  const findable = useMemo(
    () => [...songs.values()].filter((s) => inSearch(s, me?.id ?? null)),
    [songs, me],
  );
  const allSongs = useMemo(() => sortByTitle(findable, compare), [findable, compare]);
  const recentPlaylistList = useMemo(
    () =>
      Object.entries(recentPlaylists)
        .sort(([, a], [, b]) => b - a)
        .flatMap(([id]) => playlists.get(Number(id)) ?? [])
        .slice(0, RECENT_PLAYLISTS),
    [recentPlaylists, playlists],
  );
  // Nothing played here yet: the public ones, so home names playlists in words, not only by
  // the header's icon. The same as "Veřejné" on the playlists page.
  const playlistSection =
    recentPlaylistList.length > 0
      ? { title: t('home.recentPlaylists'), list: recentPlaylistList }
      : {
          title: t('home.publicPlaylists'),
          list: groupPlaylists(playlists.values(), recentPlaylists).others.slice(
            0,
            RECENT_PLAYLISTS,
          ),
        };
  const [introHidden, setIntroHidden] = useState(
    () => readLocal('introHintHidden') === '1',
  );
  const recentSongList = recentSongs
    .flatMap((id) => songs.get(id) ?? [])
    .filter((s) => inSearch(s, me?.id ?? null))
    .slice(0, RECENT_SONGS);

  return (
    <div className={classes.page} data-has-pill={session ? true : undefined}>
      <header className={classes.header}>
        <Container size="48rem" px="md">
          <Group justify="space-between" wrap="nowrap" mb="xs">
            <Group gap="xs" wrap="nowrap">
              <Title order={1} size="h3" className={classes.brand}>
                {/* The pick from the icon (D171): the app's name, not a picture of it. */}
                <img src="/favicon.svg" alt="" className={classes.logo} />
                {t('app.name')}
              </Title>
              {!online && (
                <Tooltip label={t('common.offlineHint')} multiline w={240}>
                  <Badge leftSection={<IconWifiOff size={12} />}>
                    {t('common.offline')}
                  </Badge>
                </Tooltip>
              )}
            </Group>
            <Group gap={4} wrap="nowrap">
              <IconButton to={url.playlists()} label={t('nav.playlists')} labelled>
                <IconPlaylist />
              </IconButton>
              {me?.emailVerified && (
                <IconButton to={url.newSong()} label={t('nav.newSong')} labelled>
                  <IconPlus />
                </IconButton>
              )}
              {isEditor && (
                <IconButton
                  to={url.queue()}
                  labelled={t('nav.queue')}
                  label={
                    waiting > 0
                      ? t('nav.queueWaiting', { count: waiting })
                      : t('nav.queue')
                  }
                >
                  {/* On the icon, named or not: on the button's corner it sat between this
                      button and the next. The count is in the button's name too, read as it
                      shows, "6 ke kontrole": the space after it (gone at a line's end) keeps
                      the two words apart in the text a screen reader is checked against. */}
                  <Indicator
                    label={`${waiting} `}
                    size={18}
                    offset={3}
                    // Its left corner: on the right it would touch the name, 4 px away.
                    position="top-start"
                    disabled={waiting === 0}
                  >
                    <IconChecklist />
                  </Indicator>
                </IconButton>
              )}
              <SettingsButton labelled />
              {me ? (
                <IconButton to={url.account()} label={t('nav.account')}>
                  <IconUserCircle />
                </IconButton>
              ) : (
                <Button component={Link} to={url.logIn()} variant="default" size="sm">
                  {t('nav.logIn')}
                </Button>
              )}
            </Group>
          </Group>
          <TextInput
            ref={inputRef}
            type="search"
            size="lg"
            radius="xl"
            autoFocus={focusOnOpen}
            aria-label={t('home.searchLabel')}
            placeholder={t('home.searchPlaceholder')}
            leftSection={<IconSearch size={20} />}
            rightSection={
              arriving && typed.trim() ? (
                <Loader size="xs" />
              ) : typed ? (
                <ActionIcon
                  onClick={() => {
                    setTyped('');
                    inputRef.current?.focus();
                  }}
                  aria-label={t('common.close')}
                >
                  <IconX size={18} />
                </ActionIcon>
              ) : null
            }
            value={typed}
            onChange={(e) => setTyped(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setTyped('');
              } else {
                onKeyDown(e);
              }
            }}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
          />
        </Container>
      </header>

      <Container size="48rem" px="md" component="main">
        {query ? (
          <SearchResults
            query={query}
            items={items}
            selected={focusOnOpen ? selected : null}
          />
        ) : arriving ? (
          <Group justify="center" py="xl" gap="sm">
            <Loader size="sm" />
            <Text c="dimmed">{t('home.loadingCatalog')}</Text>
          </Group>
        ) : (
          <Stack gap="xl" pt="sm">
            {/* One card at a time: what this is, to a stranger, before offering the home
                screen. Never on a playlist or a song, where a link or a QR code leads. */}
            {!me && !introHidden ? (
              <HintCard
                title={t('intro.title')}
                text={t('intro.text')}
                action={
                  <Button component={Link} to={url.about()} size="sm" variant="default">
                    {t('about.more')}
                  </Button>
                }
                onHide={() => {
                  writeLocal('introHintHidden', '1');
                  setIntroHidden(true);
                }}
              />
            ) : (
              <InstallHint />
            )}
            {playlistSection.list.length > 0 && (
              <ListSection
                title={playlistSection.title}
                aside={
                  <Anchor component={Link} to={url.playlists()} size="sm">
                    {t('home.allPlaylists')}
                  </Anchor>
                }
              >
                {playlistSection.list.map((p) => (
                  <PlaylistRow key={p.id} playlist={p} />
                ))}
              </ListSection>
            )}

            {recentSongList.length > 0 && (
              <ListSection title={t('home.recentSongs')}>
                {recentSongList.map((song) => (
                  <SongRow key={song.id} song={song} to={url.song(song)} />
                ))}
              </ListSection>
            )}

            {tags.length > 0 && (
              <ListSection title={t('home.tags')}>
                {/* Chips, not rows: the rows' column is kept, the chips wrap inside it. */}
                <Group gap="xs" px="md" pt={4}>
                  {tags.map((tag) => (
                    <Button
                      key={tag.key}
                      component={Link}
                      to={url.tag(tag.name)}
                      variant="default"
                      size="xs"
                      radius="xl"
                      leftSection={<IconTag size={14} />}
                    >
                      {tag.name}
                    </Button>
                  ))}
                </Group>
              </ListSection>
            )}

            <ListSection
              title={t('home.allSongs')}
              aside={
                <Text size="sm" c="dimmed">
                  {tn('common.songs', allSongs.length)}
                </Text>
              }
            >
              {allSongs.length === 0 ? (
                <Text c="dimmed" py="md" px="md">
                  {t('home.emptyCatalog')}
                </Text>
              ) : (
                allSongs.map((song) => (
                  <SongRow key={song.id} song={song} to={url.song(song)} />
                ))
              )}
            </ListSection>
          </Stack>
        )}
        <Footer />
      </Container>
      <PlaylistPill />
    </div>
  );
}
