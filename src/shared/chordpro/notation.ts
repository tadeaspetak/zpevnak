/**
 * Which way a song names its chords (D169): `{+notes.system: german}` (H is B natural, B is
 * B♭) or `{+notes.system: common}` (B and Bb). Every song states it, so a B means one thing
 * until someone changes it on purpose; a save writes it (`tidySource`), the editor's field
 * changes it here.
 */
import type { NoteSystem } from './chord.ts';
import { isHeaderLine, readDirective } from './parse.ts';

export const NOTATION_DIRECTIVE = '+notes.system';

export function isNotationLine(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith('{') && readDirective(trimmed)?.name === NOTATION_DIRECTIVE;
}

function notationLine(system: NoteSystem): string {
  return `{${NOTATION_DIRECTIVE}: ${system}}`;
}

/**
 * The source with `system` as its notation, changed as little as possible: the first notation
 * line says it and any others go; without one, it goes at the end of the header.
 */
export function setNotation(source: string, system: NoteSystem): string {
  const newline = /\r\n/.test(source) ? '\r\n' : '\n';
  const lines: string[] = [];
  let written = false;
  let headerEnd = 0;
  let inHeader = true;
  for (const line of source.split(/\r\n|\r|\n/)) {
    if (isNotationLine(line)) {
      if (!written) {
        lines.push(notationLine(system));
        written = true;
      }
      continue;
    }
    lines.push(line);
    if (inHeader) {
      if (isHeaderLine(line)) {
        headerEnd = lines.length;
      } else if (
        line.trim() !== '' &&
        !line.trim().startsWith('#') &&
        !line.trim().startsWith('{')
      ) {
        inHeader = false;
      }
    }
  }
  if (!written) {
    lines.splice(headerEnd, 0, notationLine(system));
  }
  return lines.join(newline);
}
