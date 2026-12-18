import {
  Autocomplete,
  Button,
  Collapse,
  Group,
  Radio,
  SegmentedControl,
  Stack,
  TagsInput,
  Text,
  TextInput,
  Textarea,
  UnstyledButton,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconAlertTriangle,
  IconChevronDown,
  IconClipboardText,
  IconHistory,
  IconSparkles,
  IconWand,
} from '@tabler/icons-react';
import {
  type ReactNode,
  type Ref,
  useDeferredValue,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  fromChordsOverLyrics,
  looksLikeChordsOverLyrics,
} from '#shared/chordpro/fromChordsOverLyrics.ts';
import { parseSong } from '#shared/chordpro/parse.ts';
import { setTags, spellAsKnown, tagKey, tagsIn } from '#shared/chordpro/tags.ts';
import { arrangeSong } from '#shared/chordpro/arrange.ts';
import { artistIn, setArtist } from '#shared/chordpro/artist.ts';
import { headerLineIn, setHeaderLine } from '#shared/chordpro/headerLine.ts';
import type { NoteSystem } from '#shared/chordpro/chord.ts';
import { setNotation } from '#shared/chordpro/notation.ts';
import { tidySource } from '#shared/chordpro/tidy.ts';
import { usePrefs } from '../data/prefs.ts';
import { useArtists } from '../data/artists.ts';
import { useTags } from '../data/tags.ts';
import { useWide } from '../hooks/useBreakpoints.ts';
import { useI18n } from '../i18n/index.tsx';
import classes from './ChordProEditor.module.css';
import { SongSheet } from './SongSheet.tsx';

export type ChordProEditorHandle = {
  /** False, with the caret put in the title, when the song has none to be saved under. */
  checkTitle: () => boolean;
  /** Selects source line `line` (1-based) and brings it into view: a report's line (D148). */
  goToLine: (line: number) => void;
};

type Props = {
  value: string;
  onChange: (value: string) => void;
  /**
   * The page's buttons, in a bar that stays on screen however long the song is. As a function
   * it hears whether the bar's next step is offering something (D185): its button is then the
   * one filled, so the page's own step back.
   */
  actions: ReactNode | ((state: { offerOpen: boolean }) => ReactNode);
  /** Set when the text is a draft left from an earlier visit: offers to throw it away. */
  onDiscardDraft?: () => void;
  /**
   * Set when that draft was started from an older version of the song than the one saved now
   * (D183): taking the current version throws the draft away, keeping it saves over the newer.
   */
  staleDraft?: { onTakeCurrent: () => void; onKeep: () => void };
  /**
   * A new song: the text it starts with (empty, or a search's title line, D186). While it's
   * untouched, the box shows the example as its placeholder and the bar says a song can just be
   * pasted.
   */
  template?: string;
  ref?: Ref<ChordProEditorHandle>;
};

const CHEAT_SHEET = ['header', 'chord', 'chorus', 'repeat'] as const;

/**
 * ChordPro source beside its live preview: side by side on a wide screen, one at a time on
 * a phone. Parser warnings are listed with their line numbers, and lead to the line.
 */
export function ChordProEditor({
  value,
  onChange,
  actions,
  onDiscardDraft,
  staleDraft,
  template,
  ref,
}: Props) {
  const { t, tn } = useI18n();
  const prefs = usePrefs();
  const wide = useWide();
  const [view, setView] = useState<'source' | 'preview'>('source');
  const [cheatSheet, { toggle: toggleCheatSheet }] = useDisclosure(false);
  const [keepAsIs, setKeepAsIs] = useState(false);
  const [keepArrangement, setKeepArrangement] = useState(false);
  const [titleAsked, setTitleAsked] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const previewPane = useRef<HTMLDivElement>(null);
  const knownTags = useTags();
  const knownArtists = useArtists();
  const artist = useMemo(() => artistIn(value), [value]);
  // What's typed, while it is: the text keeps no space at a name's end, the field must.
  const [typedArtist, setTypedArtist] = useState<string | null>(null);
  // The title and key fields (D187), the same way: what's typed while it is, else the text's.
  const [typedTitle, setTypedTitle] = useState<string | null>(null);
  const [typedKey, setTypedKey] = useState<string | null>(null);
  const titleInput = useRef<HTMLInputElement>(null);
  // On a phone the song's details fold under the text (D187): the text comes first.
  const [detailsOpen, setDetailsOpen] = useState(false);
  // From the text as typed, not the deferred copy: the input must show a tag the moment it's
  // added.
  const tags = useMemo(() => tagsIn(value), [value]);
  // How B is read (D169), from the text as typed: the field follows a click at once.
  const notation = useMemo(() => parseSong(value).noteSystem, [value]);
  const deferred = useDeferredValue(value);
  const song = useMemo(() => parseSong(deferred), [deferred]);
  const offerConversion = useMemo(
    () => !keepAsIs && looksLikeChordsOverLyrics(deferred),
    [keepAsIs, deferred],
  );
  // What a save will write differently (D150), said before it happens rather than after.
  const tidyChanges = useMemo(() => tidySource(deferred).changes, [deferred]);
  // What the old songbook's way of writing would change (D151): on offer, unlike the tidy.
  const arrangeChanges = useMemo(
    () => (keepArrangement ? [] : arrangeSong(deferred).changes),
    [keepArrangement, deferred],
  );
  // A new song nobody has written into yet: nothing to warn about, an example to show.
  const untouched = template !== undefined && value === template;
  // Not while the paste is still offered for converting: converting finds the title itself.
  const missingTitle =
    !song.meta.title?.trim() &&
    (titleAsked || (!offerConversion && !untouched && deferred.trim() !== ''));

  const goToLine = (line: number) => {
    setView('source');
    const lines = value.split('\n');
    const start = lines.slice(0, line - 1).reduce((sum, l) => sum + l.length + 1, 0);
    const text = lines[line - 1] ?? '';
    // An empty `{title: }` gets the caret where the title goes; anything else, the whole line.
    const emptyTitle = /^\s*\{(?:title|t)\s*:\s*\}$/.test(text);
    const end = start + text.length;
    const [from, to] = emptyTitle ? [end - 1, end - 1] : [start, end];
    // After the source is shown: on a phone it may have been the preview.
    requestAnimationFrame(() => {
      const el = textarea.current;
      if (!el) {
        return;
      }
      el.focus({ preventScroll: true });
      el.setSelectionRange(from, to);
      const style = getComputedStyle(el);
      const lineHeight = parseFloat(style.lineHeight) || 21;
      const offset = parseFloat(style.paddingTop) + (line - 1) * lineHeight;
      if (wide) {
        // The source scrolls in its own pane; bring the pane into view, then the line.
        el.scrollIntoView({ block: 'nearest' });
        el.scrollTo({ top: offset - el.clientHeight / 3, behavior: 'smooth' });
      } else {
        const top = el.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top: top - window.innerHeight / 3, behavior: 'smooth' });
      }
      followCaret();
    });
  };

  /**
   * Side by side, the preview shows the part of the song the caret is in: the last section
   * starting on or before its line. It moves only when that section is out of sight, so typing
   * within it doesn't make it jump.
   */
  const followCaret = () => {
    const el = textarea.current;
    const pane = previewPane.current;
    if (!wide || !el || !pane) {
      return;
    }
    const line = el.value.slice(0, el.selectionStart).split('\n').length;
    const sections = [...pane.querySelectorAll<HTMLElement>('[data-line]')].filter(
      (section) => !section.closest('[inert]') && Number(section.dataset.line) <= line,
    );
    const section = sections.at(-1);
    if (!section) {
      // Above the first section: the heading, at the top.
      pane.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const top =
      section.getBoundingClientRect().top -
      pane.getBoundingClientRect().top +
      pane.scrollTop;
    const bottom = top + section.offsetHeight;
    const inSight = top >= pane.scrollTop && bottom <= pane.scrollTop + pane.clientHeight;
    if (!inSight) {
      pane.scrollTo({ top: top - 12, behavior: 'smooth' });
    }
  };

  /** The Název field, unfolded on a phone: where a missing title is written (D187). */
  const focusTitle = () => {
    setDetailsOpen(true);
    requestAnimationFrame(() => titleInput.current?.focus());
  };

  useImperativeHandle(ref, () => ({
    goToLine,
    checkTitle: () => {
      if (parseSong(value).meta.title?.trim()) {
        return true;
      }
      setTitleAsked(true);
      focusTitle();
      return false;
    },
  }));

  /** Typed in as if pasted, so the browser's undo brings the original back. */
  const replaceAll = (text: string) => {
    const el = textarea.current;
    setView('source');
    if (el && typeof document.execCommand === 'function') {
      el.focus();
      el.select();
      if (
        text === ''
          ? document.execCommand('delete')
          : document.execCommand('insertText', false, text)
      ) {
        return;
      }
    }
    onChange(text);
    el?.focus();
  };
  // Tidied in the same step, as the old songbook's offer is (D150): one change to look over,
  // one undo, and no English labels („Verse 1“) a save would take out again.
  const convert = () => replaceAll(tidySource(fromChordsOverLyrics(value)).source);

  // As typed, so the text follows the field; the catalog's spelling once the field is left.
  const changeArtist = (next: string) => {
    setTypedArtist(next);
    onChange(setArtist(value, next));
  };
  const spellArtistAsKnown = () => {
    setTypedArtist(null);
    const [known = artist] = spellAsKnown([artist], knownArtists);
    if (known !== artist) {
      onChange(setArtist(value, known));
    }
  };

  const changeTags = (next: string[]) =>
    onChange(setTags(value, spellAsKnown(next, knownTags)));

  const source = (
    <Textarea
      ref={textarea}
      // The example, faint, until something is written: nothing to clear before a paste (D186).
      placeholder={
        template !== undefined ? t('editor.template', { songTitle: '' }) : undefined
      }
      aria-label={t('editor.source')}
      value={value}
      onChange={(e) => onChange(e.currentTarget.value)}
      onPaste={() => {
        setKeepAsIs(false);
        setKeepArrangement(false);
      }}
      onSelect={followCaret}
      // Side by side, each pane is as tall as the window and scrolls on its own; on a phone,
      // the source grows with the song and the page scrolls.
      autosize={!wide}
      minRows={18}
      classNames={
        wide
          ? {
              root: classes.paneRoot,
              wrapper: classes.paneRoot,
              input: `${classes.source} ${classes.sourcePane}`,
            }
          : { input: classes.source }
      }
      spellCheck={false}
      autoCapitalize="off"
      autoCorrect="off"
    />
  );
  const preview = (
    <div
      ref={previewPane}
      className={wide ? classes.previewPane : classes.preview}
      // A named region: a bare div may not carry a name.
      role="region"
      aria-label={t('editor.preview')}
      // Its own scrolling pane, side by side: reachable from the keyboard to scroll it.
      tabIndex={wide ? 0 : undefined}
    >
      {/* Not yet a song while it waits to be converted: its labels would read as chords. */}
      {offerConversion && (
        <p className={classes.previewWaits}>{t('editor.previewWaits')}</p>
      )}
      <div className={offerConversion ? classes.previewDimmed : undefined}>
        {/* Diagrams always, to check the song's own shapes; on the instrument the song view
            would draw them for (D132). */}
        <SongSheet
          song={song}
          fontScale={0.9}
          showDiagrams
          instrument={prefs.instrument}
        />
      </div>
    </div>
  );

  // The next step, in the bar at the bottom (D185): where the person is after a paste, one
  // thing at a time, most pressing first. While it offers something to do, its button is the
  // one filled; the page's own buttons step back (`actions` is told).
  const warningCount = (missingTitle ? 1 : 0) + song.warnings.length;
  const step: Step | null = staleDraft
    ? 'stale'
    : offerConversion
      ? 'convert'
      : arrangeChanges.length > 0
        ? 'arrange'
        : warningCount > 0
          ? 'warnings'
          : onDiscardDraft
            ? 'restored'
            : tidyChanges.length > 0
              ? 'tidy'
              : untouched
                ? 'paste'
                : null;
  const offerOpen = step === 'stale' || step === 'convert' || step === 'arrange';
  const nextStep = (() => {
    switch (step) {
      case 'stale':
        return (
          <NextStep icon={<IconHistory size={18} />} text={t('editor.draftStale')}>
            <Button size="sm" variant="default" onClick={staleDraft?.onKeep}>
              {t('editor.keepDraft')}
            </Button>
            <Button size="sm" onClick={staleDraft?.onTakeCurrent}>
              {t('editor.takeCurrent')}
            </Button>
          </NextStep>
        );
      case 'convert':
        return (
          <NextStep icon={<IconWand size={18} />} text={t('editor.convertOffer')}>
            <Button size="sm" variant="default" onClick={() => setKeepAsIs(true)}>
              {t('editor.keepAsIs')}
            </Button>
            <Button size="sm" onClick={convert}>
              {t('editor.convert')}
            </Button>
          </NextStep>
        );
      case 'arrange':
        return (
          <NextStep
            icon={<IconWand size={18} />}
            text={t('editor.arrangeOffer', {
              changes: [
                ...arrangeChanges.map((kind) => t(`arrange.${kind}`)),
                ...(tidyChanges.length > 0 ? [t('arrange.tidy')] : []),
              ].join(', '),
            })}
          >
            <Button size="sm" variant="default" onClick={() => setKeepArrangement(true)}>
              {t('editor.keepAsIs')}
            </Button>
            <Button
              size="sm"
              // Tidied in the same step: one change to look over, and one undo.
              onClick={() => replaceAll(tidySource(arrangeSong(value).source).source)}
            >
              {t('editor.arrange')}
            </Button>
          </NextStep>
        );
      case 'warnings':
        return (
          <NextStep
            tone="warning"
            icon={<IconAlertTriangle size={18} className={classes.warningIcon} />}
            text={tn('editor.toFix', warningCount)}
          >
            <ul className={classes.warnings}>
              {missingTitle && (
                <li>
                  <UnstyledButton onClick={focusTitle} className={classes.warning}>
                    <Text size="sm" span>
                      {t('editor.noTitle')}
                    </Text>
                  </UnstyledButton>
                </li>
              )}
              {song.warnings.map((w, i) => (
                <li key={i}>
                  <UnstyledButton
                    onClick={() => goToLine(w.line)}
                    className={classes.warning}
                  >
                    <Text size="sm" span fw={500}>
                      {t('editor.line', { line: w.line })}:
                    </Text>{' '}
                    <Text size="sm" span>
                      {t(`parse.${w.code}`, w)}
                    </Text>
                  </UnstyledButton>
                </li>
              ))}
            </ul>
          </NextStep>
        );
      case 'restored':
        return (
          <NextStep icon={<IconHistory size={18} />} text={t('editor.draftRestored')}>
            <Button size="sm" variant="default" onClick={onDiscardDraft}>
              {t('editor.discardDraft')}
            </Button>
          </NextStep>
        );
      case 'tidy':
        return (
          <NextStep
            icon={<IconSparkles size={18} />}
            text={t('editor.tidyOnSave', {
              changes: tidyChanges.map((kind) => t(`tidy.${kind}`)).join(', '),
            })}
          >
            <Button
              size="sm"
              variant="default"
              onClick={() => replaceAll(tidySource(value).source)}
            >
              {t('editor.tidyNow')}
            </Button>
          </NextStep>
        );
      case 'paste':
        return (
          <NextStep icon={<IconClipboardText size={18} />} text={t('editor.pasteHint')} />
        );
      default:
        return null;
    }
  })();

  const titleText = headerLineIn(value, 'title');
  const keyText = headerLineIn(value, 'key');
  const details = (
    <div className={classes.details}>
      <TextInput
        ref={titleInput}
        label={t('editor.title')}
        withAsterisk
        placeholder={t('editor.titlePlaceholder')}
        value={typedTitle ?? titleText}
        onChange={(e) => {
          setTypedTitle(e.currentTarget.value);
          onChange(setHeaderLine(value, 'title', e.currentTarget.value));
        }}
        onBlur={() => setTypedTitle(null)}
        className={classes.wideField}
      />
      <Autocomplete
        label={t('editor.artist')}
        placeholder={t('editor.artistPlaceholder')}
        value={typedArtist ?? artist}
        onChange={changeArtist}
        onBlur={spellArtistAsKnown}
        data={knownArtists.map((a) => a.name).filter((name) => name !== artist)}
        className={classes.wideField}
      />
      <TextInput
        label={t('editor.key')}
        placeholder={t('editor.keyPlaceholder')}
        value={typedKey ?? keyText}
        onChange={(e) => {
          setTypedKey(e.currentTarget.value);
          onChange(setHeaderLine(value, 'key', e.currentTarget.value));
        }}
        onBlur={() => setTypedKey(null)}
      />
      <TagsInput
        label={t('editor.tags')}
        placeholder={tags.length === 0 ? t('editor.tagsPlaceholder') : undefined}
        value={tags}
        onChange={changeTags}
        data={knownTags
          .map((tag) => tag.name)
          .filter((name) => !tags.some((x) => tagKey(x) === tagKey(name)))}
        clearable={false}
        className={classes.wideField}
      />
      <Radio.Group
        label={t('editor.notation')}
        value={notation}
        onChange={(next) => onChange(setNotation(value, next as NoteSystem))}
        className={classes.notationField}
      >
        <Group gap="md" mt={8} wrap="nowrap">
          <Radio value="german" label={t('editor.notationGerman')} />
          <Radio value="common" label={t('editor.notationCommon')} />
        </Group>
      </Radio.Group>
    </div>
  );

  return (
    <Stack gap="sm">
      <div>
        <UnstyledButton
          onClick={toggleCheatSheet}
          aria-expanded={cheatSheet}
          className={classes.cheatSheetToggle}
        >
          <Group gap={4} wrap="nowrap">
            <Text size="sm" fw={500} span>
              {t('editor.cheatSheet')}
            </Text>
            <IconChevronDown size={16} data-open={cheatSheet || undefined} />
          </Group>
        </UnstyledButton>
        <Collapse expanded={cheatSheet}>
          <dl className={classes.cheatSheet}>
            {CHEAT_SHEET.map((row) => (
              <div key={row}>
                <dt>{t(`editor.cheat.${row}.code`)}</dt>
                <dd>{t(`editor.cheat.${row}.what`)}</dd>
              </div>
            ))}
          </dl>
          <Text size="sm" c="dimmed">
            {t('editor.cheat.paste')}
          </Text>
          <Text size="sm" c="dimmed" mt={4}>
            {t('editor.cheat.fields')}
          </Text>
        </Collapse>
      </div>
      {/* Side by side, the details in a row above the text; on a phone the text first and the
          details folded under it, their summary saying what's set (D187). */}
      {wide && details}
      {wide ? (
        <div className={classes.split}>
          {source}
          {preview}
        </div>
      ) : (
        <>
          <SegmentedControl
            fullWidth
            value={view}
            onChange={(v) => setView(v as 'source' | 'preview')}
            data={[
              { value: 'source', label: t('editor.source') },
              { value: 'preview', label: t('editor.preview') },
            ]}
          />
          {view === 'source' ? source : preview}
          <div className={classes.fold}>
            <UnstyledButton
              onClick={() => setDetailsOpen((open) => !open)}
              aria-expanded={detailsOpen}
              className={classes.foldToggle}
            >
              <Group gap="xs" wrap="nowrap" justify="space-between">
                <div>
                  <Text size="sm" fw={600}>
                    {t('editor.details')}
                  </Text>
                  <Text size="sm" c="dimmed" truncate>
                    {[titleText, artist, keyText].filter(Boolean).join(' · ') ||
                      t('editor.detailsEmpty')}
                  </Text>
                </div>
                <IconChevronDown size={18} data-open={detailsOpen || undefined} />
              </Group>
            </UnstyledButton>
            {detailsOpen && <div className={classes.foldBody}>{details}</div>}
          </div>
        </>
      )}
      {/* The bar stays on screen, so a long song never hides the buttons. */}
      <div className={classes.actions}>
        {nextStep}
        <Group justify="flex-end" gap="xs">
          {typeof actions === 'function' ? actions({ offerOpen }) : actions}
        </Group>
      </div>
    </Stack>
  );
}

type Step = 'stale' | 'convert' | 'arrange' | 'warnings' | 'restored' | 'tidy' | 'paste';

/**
 * The editor's next step, in the bar at the bottom (D185): what it says and its buttons, beside
 * it or under it when it wraps; a warning's list under its count.
 */
function NextStep({
  icon,
  text,
  tone,
  children,
}: {
  icon: ReactNode;
  text: string;
  tone?: 'warning';
  children?: ReactNode;
}) {
  return (
    <div className={classes.step} data-tone={tone} role="status">
      <Group gap="xs" wrap="nowrap" align="flex-start">
        <span className={classes.stepIcon} aria-hidden>
          {icon}
        </span>
        <Group gap="xs" justify="space-between" flex={1} align="flex-start">
          <Text size="sm" className={classes.stepText}>
            {text}
          </Text>
          {tone === 'warning' ? null : <Group gap="xs">{children}</Group>}
        </Group>
      </Group>
      {tone === 'warning' && <div className={classes.stepList}>{children}</div>}
    </div>
  );
}
