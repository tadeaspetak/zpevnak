/**
 * The title and key lines, written from the editor's fields (D187), as the artist's are
 * (`setArtist`, D152): the text stays the only truth about a song, a field only edits its line.
 */
import { isHeaderLine, readDirective } from './parse.ts';

type Field = 'title' | 'key';

/** Lines a field's line goes after when the song has none: the title first, the key after who. */
const AFTER: Record<Field, ReadonlySet<string>> = {
  title: new Set(),
  key: new Set(['title', 'subtitle', 'artist']),
};

function directiveOf(line: string) {
  const trimmed = line.trim();
  return trimmed.startsWith('{') ? readDirective(trimmed) : null;
}

/** What the song's text states for `field`: the first such line's value, or empty. */
export function headerLineIn(source: string, field: Field): string {
  for (const line of source.split(/\r\n|\r|\n/)) {
    const directive = directiveOf(line);
    if (directive?.name === field) {
      return directive.value.trim();
    }
  }
  return '';
}

/**
 * The source with `value` as its `field`, changed as little as possible: the first such line
 * says it and any others go; without one, the title goes first, the key after the title and
 * the artist. Left empty, the line stays as `{key: }`, to be filled in.
 */
export function setHeaderLine(source: string, field: Field, value: string): string {
  const newline = /\r\n/.test(source) ? '\r\n' : '\n';
  const wanted = `{${field}: ${value.trim()}}`;
  const lines: string[] = [];
  let written = false;
  let after = 0;
  let inHeader = true;
  for (const line of source.split(/\r\n|\r|\n/)) {
    const directive = directiveOf(line);
    if (directive?.name === field) {
      if (!written) {
        lines.push(wanted);
        written = true;
      }
      continue;
    }
    lines.push(line);
    if (inHeader) {
      if (directive && AFTER[field].has(directive.name)) {
        after = lines.length;
      } else if (
        !isHeaderLine(line) &&
        line.trim() !== '' &&
        !line.trim().startsWith('#')
      ) {
        inHeader = false;
      }
    }
  }
  if (!written) {
    lines.splice(after, 0, wanted);
  }
  // An empty song gets just its line, not a line and an empty one after it.
  return source === '' ? wanted : lines.join(newline);
}
