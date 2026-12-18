/**
 * ChordPro parser: https://www.chordpro.org/chordpro/
 *
 * Covers what the songbook actually uses. Layout and PDF settings (`{+pdf...}`, fonts,
 * `{columns}`) and other apps' settings are accepted and ignored: they describe a printed page or
 * another app, and the app lays out for the screen it is on. A save takes them out of the text
 * (`tidySource`, D150). Anything else not understood is kept out of the song and reported as a
 * warning, so an editor sees it rather than the text silently disappearing.
 */
import { parseChord, pitchOf, type NoteSystem, type ParsedChord } from './chord.ts';
import type {
  Block,
  ChordDefinition,
  ParseWarning,
  SectionKind,
  Segment,
  Song,
  SongMeta,
} from './types.ts';

type SectionBlock = Extract<Block, { type: 'section' }>;

const ENV_ALIASES: Record<string, string> = {
  soc: 'start_of_chorus',
  eoc: 'end_of_chorus',
  sov: 'start_of_verse',
  eov: 'end_of_verse',
  sob: 'start_of_bridge',
  eob: 'end_of_bridge',
  sot: 'start_of_tab',
  eot: 'end_of_tab',
  sog: 'start_of_grid',
  eog: 'end_of_grid',
};

const DIRECTIVE_ALIASES: Record<string, string> = {
  t: 'title',
  st: 'subtitle',
  k: 'key',
  c: 'comment',
  ci: 'comment_italic',
  cb: 'comment_box',
  highlight: 'comment',
  colb: 'column_break',
  col: 'columns',
  np: 'new_page',
  npp: 'new_physical_page',
};

const KNOWN_KINDS: Record<string, SectionKind> = {
  verse: 'verse',
  chorus: 'chorus',
  bridge: 'bridge',
  tab: 'tab',
  grid: 'grid',
};

/** Metadata the app doesn't use yet. Accepted silently: it is valid and harmless. */
const QUIET_METADATA = new Set([
  'album',
  'year',
  'composer',
  'lyricist',
  'arranger',
  'copyright',
  'duration',
]);

/** Print-only directives. The screen layout replaces them. */
const PRINT_ONLY = new Set([
  // How many columns is the reader's screen's business, not the song's (D108), and where
  // they break is the text's (D129): a section never splits.
  'columns',
  'column_break',
  'new_page',
  'new_physical_page',
  'pagetype',
  'titles',
  'diagrams',
  'grid',
  'no_grid',
  // For a printed index: the app sorts by the reader's language.
  'sorttitle',
  'sortartist',
]);

/** Other apps' own settings: SongBook's zoom. (`x_…` is ChordPro's room for the rest.) */
const OTHER_APPS = new Set(['zoom-iphone']);

const FORMATTING_RE = /(font|size|colou?r)$/;

/** Rendered as images in ChordPro (music notation, drawings): nothing a screen of text shows. */
const DELEGATES = new Set(['abc', 'ly', 'svg', 'textblock']);

/**
 * Why a directive is no part of the song, or null if it is: `layout` describes a printed page,
 * `otherApp` another app's setting. The parser passes over these quietly, and a save takes them
 * out of the text (D150).
 */
export function droppedDirective(name: string): 'layout' | 'otherApp' | null {
  if (name.startsWith('x_') || OTHER_APPS.has(name)) {
    return 'otherApp';
  }
  if (name.startsWith('+')) {
    // The one setting that changes how the song is read: which B its chords mean.
    return name === '+notes.system' ? null : 'layout';
  }
  return PRINT_ONLY.has(name) || FORMATTING_RE.test(name) ? 'layout' : null;
}

export type Directive = { name: string; value: string };

const DIRECTIVE_RE = /^\{\s*([^\s:}]+)\s*(?::\s*|\s+)?(.*?)\s*\}\s*$/;

/** A directive line's name (aliases resolved: `{t:}` is `title`) and value, or null. */
export function readDirective(line: string): Directive | null {
  const match = DIRECTIVE_RE.exec(line);
  if (!match) {
    return null;
  }
  const raw = (match[1] as string).toLowerCase();
  const name = ENV_ALIASES[raw] ?? DIRECTIVE_ALIASES[raw] ?? raw;
  return { name, value: match[2] ?? '' };
}

/**
 * The tag a source line states, `{tag: Vánoční}` or `{meta: tag Vánoční}`, or null for any
 * other line. The parser reads tags this way, and so does whatever edits them in the text.
 */
export function readTagLine(line: string): string | null {
  const trimmed = line.trim();
  const directive = trimmed.startsWith('{') ? readDirective(trimmed) : null;
  if (directive?.name === 'tag') {
    return directive.value || null;
  }
  if (directive?.name === 'meta') {
    const [metaName, ...rest] = directive.value.split(/\s+/);
    return metaName === 'tag' ? rest.join(' ') || null : null;
  }
  return null;
}

const HEADER_DIRECTIVES = new Set([
  'title',
  'subtitle',
  'artist',
  'key',
  'capo',
  'tempo',
  'time',
  'tag',
  'meta',
  ...QUIET_METADATA,
]);

/** A line of the song's header: `{title: …}`, `{key: …}`, `{tag: …}` and the like. */
export function isHeaderLine(line: string): boolean {
  const trimmed = line.trim();
  const directive = trimmed.startsWith('{') ? readDirective(trimmed) : null;
  return directive !== null && HEADER_DIRECTIVES.has(directive.name);
}

/** `label="Verse 1"` or a bare `Verse 1`. */
export function readLabel(value: string): string | null {
  const attr = /label\s*=\s*"([^"]*)"/.exec(value);
  const label = attr ? attr[1] : value;
  return label?.trim() || null;
}

export function parseLyricsLine(text: string): Segment[] {
  const segments: Segment[] = [];
  const re = /\[([^\]]*)\]/g;
  let last = 0;
  let chord: string | null = null;
  for (const match of text.matchAll(re)) {
    const before = text.slice(last, match.index);
    if (before || chord !== null) {
      segments.push({ chord, text: before });
    }
    chord = match[1] as string;
    last = match.index + match[0].length;
  }
  const rest = text.slice(last);
  if (rest || chord !== null) {
    segments.push({ chord, text: rest });
  }
  return segments;
}

function parseFret(token: string): number | null {
  if (/^[xn-]$/i.test(token) || token === '-1') {
    return null;
  }
  const n = Number(token);
  return Number.isInteger(n) ? n : null;
}

type DefinitionProblem =
  { code: 'chordNoName' } | { code: 'chordNoFrets' | 'chordBadFrets'; chord: string };

/** Frets a diagram shows, counted from its base fret. */
export const DIAGRAM_FRETS = 5;

function readDefinition(value: string): ChordDefinition | DefinitionProblem {
  const tokens = value.split(/\s+/).filter(Boolean);
  const name = tokens.shift();
  if (!name) {
    return { code: 'chordNoName' };
  }
  let baseFret = 1;
  const frets: (number | null)[] = [];
  let fingers: (number | null)[] | null = null;
  let mode: 'frets' | 'fingers' | null = null;
  for (const token of tokens) {
    const keyword = token.toLowerCase();
    if (keyword === 'base-fret') {
      mode = null;
      continue;
    }
    if (keyword === 'frets' || keyword === 'fingers') {
      mode = keyword;
      if (keyword === 'fingers') {
        fingers = [];
      }
      continue;
    }
    if (mode === 'frets') {
      frets.push(parseFret(token));
    } else if (mode === 'fingers') {
      fingers?.push(parseFret(token));
    } else if (/^\d+$/.test(token)) {
      baseFret = Number(token);
    }
  }
  if (frets.length === 0) {
    return { code: 'chordNoFrets', chord: name };
  }
  // A diagram needs two strings at least, and its dots on the frets it draws.
  if (frets.length < 2 || frets.some((f) => f !== null && (f < 0 || f > DIAGRAM_FRETS))) {
    return { code: 'chordBadFrets', chord: name };
  }
  return { name, baseFret, frets, fingers };
}

/** A length, `3:05`, rather than a time signature, `3/4`. */
export function isDuration(value: string): boolean {
  return /^\d{1,2}:\d{2}$/.test(value.trim());
}

function readNoteSystem(value: string): NoteSystem | null {
  const v = value.trim().toLowerCase();
  if (v === 'german' || v === 'scandinavian') {
    return 'german';
  }
  if (v === 'common' || v === 'dutch') {
    return 'common';
  }
  return null;
}

function emptyMeta(): SongMeta {
  return {
    title: null,
    subtitle: null,
    artists: [],
    key: null,
    capo: null,
    tempo: null,
    time: null,
    tags: [],
  };
}

export function parseSong(source: string): Song {
  const meta = emptyMeta();
  const blocks: Block[] = [];
  const definitions: ChordDefinition[] = [];
  const warnings: ParseWarning[] = [];
  let declaredSystem: NoteSystem | null = null;

  // The section lines are going into: an explicit environment, or an implicit paragraph
  // (lines outside any environment, ended by a blank line).
  let current: SectionBlock | null = null;
  let explicit = false;
  let lastChorus: SectionBlock | null = null;
  // Inside `{start_of_abc}` and the like: their lines are notation, not lyrics.
  let delegate: string | null = null;

  const warn = (warning: ParseWarning) => warnings.push(warning);

  const closeImplicit = () => {
    if (current && !explicit) {
      current = null;
    }
  };

  let lineNo = 0;
  const target = (): SectionBlock => {
    if (!current) {
      current = {
        type: 'section',
        kind: 'other',
        name: null,
        label: null,
        lines: [],
        line: lineNo,
      };
      explicit = false;
      blocks.push(current);
    }
    return current;
  };

  const lines = source.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/);

  lines.forEach((rawLine, index) => {
    lineNo = index + 1;
    const line = rawLine.trimEnd();

    if (line.trimStart().startsWith('#')) {
      return;
    }

    const directive = line.trimStart().startsWith('{')
      ? readDirective(line.trim())
      : null;
    if (delegate !== null) {
      if (directive?.name === `end_of_${delegate}`) {
        delegate = null;
      }
      return;
    }
    if (!directive) {
      if (current?.kind === 'tab' || current?.kind === 'grid') {
        current.lines.push({ type: 'tab', text: line, source: lineNo });
        return;
      }
      if (line.trim() === '') {
        if (explicit && current) {
          current.lines.push({ type: 'lyrics', segments: [], source: lineNo });
        } else {
          closeImplicit();
        }
        return;
      }
      const segments = parseLyricsLine(line);
      for (const { chord } of segments) {
        // ChordPro's annotation, `[*text]`: text above the line, not a chord.
        if (chord?.startsWith('*')) {
          warn({ line: lineNo, code: 'annotation', text: chord.slice(1) });
        }
      }
      target().lines.push({ type: 'lyrics', segments, source: lineNo });
      return;
    }

    const { name, value } = directive;

    if (name === '+notes.system') {
      declaredSystem = readNoteSystem(value);
      return;
    }
    if (droppedDirective(name)) {
      return;
    }

    const env = /^(start|end)_of_([a-z0-9_]+)$/.exec(name);
    if (env) {
      const [, edge, envName = ''] = env;
      if (edge === 'start' && DELEGATES.has(envName)) {
        warn({ line: lineNo, code: 'unsupported', directive: name });
        delegate = envName;
        return;
      }
      if (edge === 'start') {
        if (explicit && current) {
          warn({ line: lineNo, code: 'startInsideSection', directive: name });
        }
        const kind = KNOWN_KINDS[envName] ?? 'other';
        const section: SectionBlock = {
          type: 'section',
          kind,
          name: kind === 'other' ? envName : null,
          label: readLabel(value),
          lines: [],
          line: lineNo,
        };
        blocks.push(section);
        current = section;
        explicit = true;
        if (kind === 'chorus') {
          lastChorus = section;
        }
      } else {
        if (!explicit || !current) {
          warn({ line: lineNo, code: 'endWithoutStart', directive: name });
        } else if (current.kind !== (KNOWN_KINDS[envName] ?? 'other')) {
          warn({ line: lineNo, code: 'endMismatch', directive: name });
        }
        current = null;
        explicit = false;
      }
      return;
    }

    switch (name) {
      case 'title':
        meta.title = value || null;
        return;
      case 'subtitle':
        meta.subtitle = value || null;
        return;
      case 'artist':
        if (value) {
          meta.artists.push(value);
        }
        return;
      case 'key':
        meta.key = value || null;
        return;
      case 'capo': {
        const capo = Number(value);
        if (Number.isInteger(capo) && capo >= 0) {
          meta.capo = capo;
        } else {
          warn({ line: lineNo, code: 'capoNotNumber', value });
        }
        return;
      }
      case 'tempo':
        meta.tempo = value || null;
        return;
      // An older name for it, written by some apps; a save writes `{tempo}` (D150).
      case 'metronome':
        meta.tempo ??= value || null;
        return;
      case 'time':
        // `2:30` is how long the song is, not its metre: a save writes it as `{duration}`.
        if (!isDuration(value)) {
          meta.time = value || null;
        }
        return;
      // Genre is what tags are for here (D118): a save writes it as `{tag}` (D150).
      case 'genre':
      case 'tag':
        if (value) {
          meta.tags.push(value);
        }
        return;
      // One look for every comment: the sheet stays quiet, and a save writes them all as
      // `{comment}` (D150).
      case 'comment':
      case 'comment_italic':
      case 'comment_box':
        if (value) {
          target().lines.push({ type: 'comment', text: value, source: lineNo });
        }
        return;
      case 'chorus':
        closeImplicit();
        blocks.push({
          type: 'chorusRecall',
          label: readLabel(value),
          chorus: lastChorus ? structuredClone(lastChorus) : null,
          line: lineNo,
        });
        if (!lastChorus) {
          warn({ line: lineNo, code: 'chorusBeforeAny' });
        }
        return;
      case 'define':
      case 'chord': {
        const definition = readDefinition(value);
        if ('code' in definition) {
          warn({ ...definition, line: lineNo });
        } else {
          // Defined again: the later one counts, as in ChordPro.
          const same = definitions.findIndex((d) => d.name === definition.name);
          if (same !== -1) {
            definitions.splice(same, 1);
          }
          definitions.push(definition);
        }
        return;
      }
      case 'meta': {
        const [metaName = '', ...rest] = value.split(/\s+/);
        const metaValue = rest.join(' ');
        if (metaName === 'artist' && metaValue) {
          meta.artists.push(metaValue);
        } else if (metaName === 'tag' && metaValue) {
          meta.tags.push(metaValue);
        }
        return;
      }
    }

    if (QUIET_METADATA.has(name)) {
      return;
    }
    warn({ line: lineNo, code: 'unsupported', directive: name });
  });

  if (explicit && current) {
    warn({ line: lines.length, code: 'sectionNeverClosed' });
  }

  const song: Song = {
    meta,
    artist: meta.artists.length > 0 ? meta.artists.join(', ') : meta.subtitle,
    noteSystem: declaredSystem ?? detectNoteSystem(meta, blocks),
    definitions,
    blocks: blocks.filter((b) => b.type !== 'section' || b.lines.length > 0 || b.label),
    warnings,
  };
  return song;
}

/** Steps of a major key that carry a major, a minor and a diminished chord. */
const DEGREES = { major: [0, 5, 7], minor: [2, 4, 9], diminished: [11] } as const;

function chordKind(suffix: string): keyof typeof DEGREES {
  if (/^(?:dim|°|o|m7b5|ø)/.test(suffix)) {
    return 'diminished';
  }
  return /^m(?!aj)/.test(suffix) ? 'minor' : 'major';
}

/**
 * Without `{+notes.system}`, a first guess (D169), which the editor shows and the save then
 * writes: an H anywhere means german, a `Bb` means common; otherwise a bare B is read both ways
 * and the reading whose chords sit better in one major key, each where its kind belongs (a
 * major chord on I, IV or V, a minor one on ii, iii or vi), wins. A tie, or no B at all, is
 * german: the songbook is Czech first.
 */
function detectNoteSystem(meta: SongMeta, blocks: Block[]): NoteSystem {
  const chords: ParsedChord[] = [];
  const add = (chord: string | null) => {
    const parsed = chord ? parseChord(chord) : null;
    if (parsed) {
      chords.push(parsed);
    }
  };
  add(meta.key);
  for (const block of blocks) {
    if (block.type !== 'section') {
      continue;
    }
    for (const line of block.lines) {
      if (line.type === 'lyrics') {
        line.segments.forEach((s) => add(s.chord));
      }
    }
  }
  const notes = chords.flatMap((c) => (c.bass ? [c.root, c.bass] : [c.root]));
  if (notes.some((note) => note.startsWith('H'))) {
    return 'german';
  }
  if (notes.includes('Bb')) {
    return 'common';
  }
  if (!notes.includes('B')) {
    return 'german';
  }
  const fit = (system: NoteSystem) => {
    const placed = chords.map((c) => ({
      pitch: pitchOf(c.root, system),
      kind: chordKind(c.suffix),
    }));
    let best = 0;
    for (let tonic = 0; tonic < 12; tonic++) {
      const fitting = placed.filter(
        ({ pitch, kind }) =>
          pitch !== null &&
          (DEGREES[kind] as readonly number[]).includes((pitch - tonic + 12) % 12),
      ).length;
      best = Math.max(best, fitting);
    }
    return best;
  };
  return fit('german') >= fit('common') ? 'german' : 'common';
}

/** The song's words without chords, one line per lyrics line. For search. */
export function lyricsText(song: Song): string {
  return song.blocks
    .flatMap((block) => (block.type === 'section' ? block.lines : []))
    .flatMap((line) =>
      line.type === 'lyrics'
        ? [
            line.segments
              .map((s) => s.text)
              .join('')
              .trim(),
          ]
        : [],
    )
    .filter(Boolean)
    .join('\n');
}
